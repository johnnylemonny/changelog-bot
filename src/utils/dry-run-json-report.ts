/** Header the CLI prints before the machine-readable dry-run report. */
export const DRY_RUN_REPORT_HEADER = '==== DRY RUN (no PR) ====';

/** Parsed JSON report or an explicit indication that parsing failed. */
export type DryRunDiagnosticsParseResult =
  | { status: 'parsed'; report: unknown }
  | { status: 'missing' | 'malformed'; fallbackReason: string };

/**
 * Extract the JSON object emitted after the CLI's dry-run header.
 * WHY: Shared by the evaluator's diagnostic sanitizer and outcome reader so
 * both read the same report from stdout instead of drifting apart.
 * @param stdout Complete CLI stdout.
 * @returns Parsed report or an explicit missing/malformed result.
 */
export function parseDryRunJsonDiagnostics(
  stdout: string,
): DryRunDiagnosticsParseResult {
  const headerIndex = stdout.indexOf(DRY_RUN_REPORT_HEADER);
  if (headerIndex < 0) {
    return {
      status: 'missing',
      fallbackReason: 'Dry-run JSON report header was not found',
    };
  }
  const start =
    stdout.indexOf('\n', headerIndex + DRY_RUN_REPORT_HEADER.length) + 1;
  if (start === 0 || stdout[start] !== '{') {
    return {
      status: 'malformed',
      fallbackReason:
        'JSON diagnostic report did not follow the dry-run header',
    };
  }
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < stdout.length; index += 1) {
    const character = stdout[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    else if (character === '{') depth += 1;
    else if (character === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return {
            status: 'parsed',
            report: JSON.parse(stdout.slice(start, index + 1)) as unknown,
          };
        } catch {
          return {
            status: 'malformed',
            fallbackReason: 'JSON diagnostic report could not be parsed',
          };
        }
      }
    }
  }
  return {
    status: 'malformed',
    fallbackReason: 'JSON diagnostic report ended before its object closed',
  };
}
