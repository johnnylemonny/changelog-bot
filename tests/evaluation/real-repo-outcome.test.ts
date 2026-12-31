import { describe, expect, test } from '@jest/globals';

import { parseDryRunStdout } from '@/evaluation/real-repo-evaluation.js';
import {
  parseDryRunJsonDiagnostics,
  sanitizeRunDiagnostics,
} from '@/evaluation/run-real-repo-evaluation.js';

describe('parseDryRunStdout outcome from JSON reports', () => {
  test('reads the release outcome from the JSON dry-run report', () => {
    const stdout = [
      '==== DRY RUN (no PR) ====',
      JSON.stringify({ outcome: { kind: 'release', version: '1.0.0' } }),
      '',
      '# Changelog',
      '',
      '## [v1.0.0] - 2026-01-01',
      '',
      '### Fixed',
      '',
      '- fix the thing',
    ].join('\n');

    const parsed = parseDryRunStdout(stdout);
    expect(parsed.outcomeKind).toBe('release');
    expect(parsed.versionLabel).toBe('v1.0.0');
    expect(parsed.entries.map((entry) => entry.title)).toEqual([
      'fix the thing',
    ]);
  });

  test('reads a no-changes outcome from the JSON dry-run report', () => {
    const stdout = [
      '==== DRY RUN (no PR) ====',
      JSON.stringify({ outcome: { kind: 'no-changes', version: '1.0.0' } }),
      '',
    ].join('\n');

    const parsed = parseDryRunStdout(stdout);
    expect(parsed.outcomeKind).toBe('no-changes');
    expect(parsed.markdown).toBe('');
  });

  test('falls back to the text outcome when the JSON report is missing', () => {
    const stdout = [
      '==== DRY RUN (no PR) ====',
      'Release outcome: release',
      '',
      '# Changelog',
      '',
      '## [v1.0.0] - 2026-01-01',
    ].join('\n');

    expect(parseDryRunStdout(stdout).outcomeKind).toBe('release');
  });

  test('falls back to the text outcome when the JSON report is malformed', () => {
    const malformedWithText = [
      '==== DRY RUN (no PR) ====',
      '{"outcome":',
      'Release outcome: no-changes',
    ].join('\n');
    expect(parseDryRunStdout(malformedWithText).outcomeKind).toBe('no-changes');

    const malformedWithoutText = [
      '==== DRY RUN (no PR) ====',
      '{"outcome":',
    ].join('\n');
    expect(parseDryRunStdout(malformedWithoutText).outcomeKind).toBe('unknown');
  });

  test('ignores a malformed or missing outcome in a valid JSON report', () => {
    const noOutcome = [
      '==== DRY RUN (no PR) ====',
      JSON.stringify({ provider: 'openai' }),
      'Release outcome: release',
    ].join('\n');
    expect(parseDryRunStdout(noOutcome).outcomeKind).toBe('release');

    const badKind = [
      '==== DRY RUN (no PR) ====',
      JSON.stringify({ outcome: { kind: 'something-else' } }),
      'Release outcome: no-changes',
    ].join('\n');
    expect(parseDryRunStdout(badKind).outcomeKind).toBe('no-changes');
  });

  test('reports an unparseable balanced JSON report as malformed', () => {
    const unparseable = sanitizeRunDiagnostics(
      parseDryRunJsonDiagnostics('==== DRY RUN (no PR) ====\n{not json}\n'),
    );
    expect(unparseable).toMatchObject({
      diagnosticsParseStatus: 'malformed',
      diagnosticsFallback: 'JSON diagnostic report could not be parsed',
    });
  });
});
