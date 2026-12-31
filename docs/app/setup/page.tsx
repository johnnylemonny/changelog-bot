import type { Metadata } from 'next';
import { CodeBlock } from '@/components/code/code-block';
import { CodeTabs } from '@/components/code/code-tabs';
import { CopyButton } from '@/components/code/copy-button';
import { DocsShell } from '@/components/docs-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ACTION_VERSION, CLI_VERSION } from '@/lib/versions';

export const metadata: Metadata = {
  title: 'Setup | changelog-bot docs',
  description:
    'Set up changelog-bot with the CLI, a GitHub Action, or a reusable workflow.',
};

const cliExamples = [
  {
    value: 'pnpm',
    label: 'pnpm',
    language: 'bash',
    code: [
      `pnpm add --save-dev @nyaomaru/changelog-bot@${CLI_VERSION}`,
      'pnpm exec changelog-bot --release-tag HEAD --release-name Unreleased --dry-run',
    ].join('\n'),
    copy: { ariaLabel: 'Copy pnpm CLI example' },
  },
  {
    value: 'npm',
    label: 'npm',
    language: 'bash',
    code: [
      `npm install --save-dev @nyaomaru/changelog-bot@${CLI_VERSION}`,
      'npm exec -- changelog-bot --release-tag HEAD --release-name Unreleased --dry-run',
    ].join('\n'),
    copy: { ariaLabel: 'Copy npm CLI example' },
  },
  {
    value: 'bun',
    label: 'bun',
    language: 'bash',
    code: [
      `bun add --dev @nyaomaru/changelog-bot@${CLI_VERSION}`,
      'bun run changelog-bot --release-tag HEAD --release-name Unreleased --dry-run',
    ].join('\n'),
    copy: { ariaLabel: 'Copy bun CLI example' },
  },
  {
    value: 'yarn',
    label: 'yarn',
    language: 'bash',
    code: [
      `yarn add --dev @nyaomaru/changelog-bot@${CLI_VERSION}`,
      'yarn run changelog-bot --release-tag HEAD --release-name Unreleased --dry-run',
    ].join('\n'),
    copy: { ariaLabel: 'Copy yarn CLI example' },
  },
] as const;

const actionWorkflow = [
  'name: Update changelog',
  'on:',
  '  release:',
  '    types: [published]',
  'permissions:',
  '  contents: write',
  '  pull-requests: write',
  'jobs:',
  '  changelog:',
  '    runs-on: ubuntu-latest',
  '    steps:',
  '      - uses: actions/checkout@v4',
  '        with:',
  '          fetch-depth: 0',
  `      - uses: necoz-oss/changelog-bot@v${ACTION_VERSION}`,
  '        with:',
  '          release-tag: ${{ github.event.release.tag_name }}',
  '          release-name: ${{ github.event.release.tag_name }}',
  `          npm-version: ${CLI_VERSION}`,
  '        env:',
  '          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}',
].join('\n');

const reusableWorkflow = [
  'name: Update changelog',
  'on:',
  '  release:',
  '    types: [published]',
  'jobs:',
  '  changelog:',
  `    uses: necoz-oss/changelog-bot/.github/workflows/changelog-v1.yaml@v${ACTION_VERSION}`,
  '    permissions:',
  '      contents: write',
  '      pull-requests: write',
  '    with:',
  '      release_tag: ${{ github.event.release.tag_name }}',
  '      release_name: ${{ github.event.release.tag_name }}',
  `      npm_version: ${CLI_VERSION}`,
  '    secrets:',
  '      REPO_TOKEN: ${{ secrets.GITHUB_TOKEN }}',
].join('\n');

const actionPatWorkflow = [
  'name: Update changelog',
  'on:',
  '  release:',
  '    types: [published]',
  'permissions:',
  '  contents: read',
  'jobs:',
  '  changelog:',
  '    runs-on: ubuntu-latest',
  '    steps:',
  '      - uses: actions/checkout@v4',
  '        with:',
  '          fetch-depth: 0',
  `      - uses: necoz-oss/changelog-bot@v${ACTION_VERSION}`,
  '        with:',
  '          release-tag: ${{ github.event.release.tag_name }}',
  '          release-name: ${{ github.event.release.tag_name }}',
  `          npm-version: ${CLI_VERSION}`,
  '        env:',
  '          GITHUB_TOKEN: ${{ secrets.REPO_TOKEN }}',
].join('\n');

const actionAppWorkflow = [
  'name: Update changelog',
  'on:',
  '  release:',
  '    types: [published]',
  'permissions:',
  '  contents: read',
  'jobs:',
  '  changelog:',
  '    runs-on: ubuntu-latest',
  '    steps:',
  '      - uses: actions/checkout@v4',
  '        with:',
  '          fetch-depth: 0',
  '      - id: app-token',
  '        uses: actions/create-github-app-token@v3',
  '        with:',
  '          app-id: ${{ vars.CHANGELOG_BOT_APP_ID }}',
  '          private-key: ${{ secrets.CHANGELOG_BOT_APP_PRIVATE_KEY }}',
  '          permission-contents: write',
  '          permission-pull-requests: write',
  '          # permission-issues: write # add only when the App should apply labels',
  `      - uses: necoz-oss/changelog-bot@v${ACTION_VERSION}`,
  '        with:',
  '          release-tag: ${{ github.event.release.tag_name }}',
  '          release-name: ${{ github.event.release.tag_name }}',
  `          npm-version: ${CLI_VERSION}`,
  '        env:',
  '          GITHUB_TOKEN: ${{ steps.app-token.outputs.token }}',
].join('\n');

const reusablePatWorkflow = [
  'name: Changelog',
  'on:',
  '  release:',
  '    types: [published]',
  'permissions:',
  '  contents: read',
  'jobs:',
  '  changelog:',
  `    uses: necoz-oss/changelog-bot/.github/workflows/changelog-v1.yaml@v${ACTION_VERSION}`,
  '    with:',
  '      release_tag: ${{ github.event.release.tag_name }}',
  '      release_name: ${{ github.event.release.tag_name }}',
  `      npm_version: ${CLI_VERSION}`,
  '    secrets:',
  '      REPO_TOKEN: ${{ secrets.REPO_TOKEN }}',
].join('\n');

const reusableAppWorkflow = [
  'name: Changelog',
  'on:',
  '  release:',
  '    types: [published]',
  'permissions:',
  '  contents: read',
  'jobs:',
  '  token:',
  '    runs-on: ubuntu-latest',
  '    outputs:',
  '      token: ${{ steps.app-token.outputs.token }}',
  '    steps:',
  '      - id: app-token',
  '        uses: actions/create-github-app-token@v3',
  '        with:',
  '          app-id: ${{ vars.CHANGELOG_BOT_APP_ID }}',
  '          private-key: ${{ secrets.CHANGELOG_BOT_APP_PRIVATE_KEY }}',
  '          permission-contents: write',
  '          permission-pull-requests: write',
  '          # permission-issues: write # add only when the App should apply labels',
  '  changelog:',
  '    needs: token',
  `    uses: necoz-oss/changelog-bot/.github/workflows/changelog-v1.yaml@v${ACTION_VERSION}`,
  '    with:',
  '      release_tag: ${{ github.event.release.tag_name }}',
  '      release_name: ${{ github.event.release.tag_name }}',
  `      npm_version: ${CLI_VERSION}`,
  '    secrets:',
  '      REPO_TOKEN: ${{ needs.token.outputs.token }}',
].join('\n');

const tokenExamples = [
  {
    value: 'action-pat',
    label: 'Action + PAT',
    language: 'yaml',
    code: actionPatWorkflow,
    copy: { ariaLabel: 'Copy GitHub Action PAT workflow' },
  },
  {
    value: 'action-app',
    label: 'Action + App',
    language: 'yaml',
    code: actionAppWorkflow,
    copy: { ariaLabel: 'Copy GitHub Action App workflow' },
  },
  {
    value: 'reusable-pat',
    label: 'Reusable + PAT',
    language: 'yaml',
    code: reusablePatWorkflow,
    copy: { ariaLabel: 'Copy reusable workflow PAT example' },
  },
  {
    value: 'reusable-app',
    label: 'Reusable + App',
    language: 'yaml',
    code: reusableAppWorkflow,
    copy: { ariaLabel: 'Copy reusable workflow App example' },
  },
] as const;

const setupMethods = [
  {
    title: 'CLI',
    description: 'Run locally or add changelog generation to existing scripts.',
    href: '#cli',
  },
  {
    title: 'GitHub Action',
    description: 'Automate changelog updates in a repository workflow.',
    href: '#github-action',
  },
  {
    title: 'Reusable Workflow',
    description: 'Share one common changelog workflow across repositories.',
    href: '#reusable-workflow',
  },
];

type WorkflowCodeProps = {
  code: string;
  copyLabel: string;
};

function WorkflowCode({ code, copyLabel }: WorkflowCodeProps) {
  return (
    <Card className='workflow-code-card overflow-hidden'>
      <CardHeader className='code-card-header'>
        <CardTitle className='code-card-title'>
          <span className='file-icon' aria-hidden='true'>
            ◫
          </span>
          changelog.yml
        </CardTitle>
      </CardHeader>
      <CardContent className='workflow-code-content'>
        <div className='code-tabs-frame flex w-full overflow-hidden border-t text-sm'>
          <CodeBlock
            code={code}
            language='yaml'
            className='workflow-code-block min-w-0 flex-1 border-0 rounded-none'
          />
          <div className='code-tabs-actions flex w-16 shrink-0 items-start justify-end p-2'>
            <CopyButton text={code} aria-label={copyLabel} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function SetupPage() {
  return (
    <DocsShell currentPage='setup'>
      <header className='setup-page-header'>
        <h2>Setup</h2>
        <p className='section-description'>
          Choose how changelog-bot fits your release process.
        </p>
      </header>

      <nav className='setup-choice-grid' aria-label='Choose your setup'>
        {setupMethods.map((method) => (
          <Card className='setup-method-card' key={method.title}>
            <CardHeader className='setup-method-card-header'>
              <CardTitle className='setup-method-card-title'>
                <a href={method.href}>{method.title}</a>
              </CardTitle>
            </CardHeader>
            <CardContent className='setup-method-card-content'>
              <p>{method.description}</p>
            </CardContent>
          </Card>
        ))}
      </nav>

      <section className='setup-section' id='cli' aria-labelledby='cli-title'>
        <div className='section-heading'>
          <h2 id='cli-title'>CLI</h2>
        </div>
        <p className='section-description'>
          Use the CLI in a local checkout or call it from an existing script. It
          requires a supported Node.js release and Git access to the project
          history.
        </p>
        <p className='setup-supported-node'>
          Supported Node.js: <code>^22.23.4 || ^24.22.1 || ^26.12.1</code>
        </p>
        <CodeTabs
          items={cliExamples}
          ariaLabel='CLI install and dry-run commands by package manager'
        />
        <p className='setup-note'>
          This preview prints the proposed changelog to the terminal. It does
          not write <code>CHANGELOG.md</code> or open a pull request. Add{' '}
          <code>--no-ai</code> when you want to skip provider calls.
        </p>
      </section>

      <section
        className='setup-section'
        id='github-action'
        aria-labelledby='github-action-title'
      >
        <div className='section-heading'>
          <h2 id='github-action-title'>GitHub Action</h2>
        </div>
        <ul className='setup-steps'>
          <li>
            <span>
              Create <code>.github/workflows/changelog.yml</code> in your
              repository.
            </span>
          </li>
          <li>
            <span>
              Check out the full Git history and grant write access to contents
              and pull requests.
            </span>
          </li>
          <li>
            <span>
              Pin changelog-bot to a published version, then pass the release
              tag and name.
            </span>
          </li>
          <li>
            <span>
              Provide GitHub authentication and publish a GitHub release to
              trigger the workflow.
            </span>
          </li>
        </ul>
        <WorkflowCode
          code={actionWorkflow}
          copyLabel='Copy GitHub Action workflow'
        />
        <p className='setup-note'>
          The Action opens a changelog pull request after a release is
          published. Add an AI provider key only if you want AI enrichment;
          deterministic generation works without it.
        </p>
      </section>

      <section
        className='setup-section'
        id='reusable-workflow'
        aria-labelledby='reusable-workflow-title'
      >
        <div className='section-heading'>
          <h2 id='reusable-workflow-title'>Reusable Workflow</h2>
        </div>
        <p className='section-description'>
          Use the reusable workflow when several repositories should share the
          same changelog setup. Add this caller workflow to each repository and
          keep their release triggers and permissions there.
        </p>
        <WorkflowCode
          code={reusableWorkflow}
          copyLabel='Copy reusable workflow example'
        />
        <p className='setup-note'>
          The caller maps its repository token to <code>REPO_TOKEN</code>; the
          called workflow passes it to changelog-bot as{' '}
          <code>GITHUB_TOKEN</code>. Grant <code>contents: write</code> and{' '}
          <code>pull-requests: write</code> so it can create the changelog pull
          request.
        </p>
      </section>

      <section
        className='setup-section'
        id='workflow-approvals'
        aria-labelledby='workflow-approvals-title'
      >
        <div className='section-heading'>
          <h2 id='workflow-approvals-title'>Workflow runs and approvals</h2>
        </div>
        <p className='section-description'>
          A changelog PR created with the default <code>GITHUB_TOKEN</code> can
          start <code>pull_request</code> workflows in an approval-required
          state. Pushes and most other events triggered with that token do not
          create workflow runs, including label changes. The exception is{' '}
          <code>opened</code>, <code>synchronize</code>, and{' '}
          <code>reopened</code>: when a workflow using <code>GITHUB_TOKEN</code>{' '}
          creates or updates a PR, GitHub creates the matching runs and waits
          for approval. A user with write access can select{' '}
          <strong>Approve workflows to run</strong>. Runs waiting for approval
          expire after 30 days and fail.
        </p>
        <p className='setup-note'>
          An approval-required run has not reported successful checks. If branch
          protection requires those checks, the PR stays blocked until a
          maintainer approves the runs and they pass. Pending or missing
          required checks also prevent merging. See{' '}
          <a href='https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow'>
            Triggering a workflow
          </a>
          ,{' '}
          <a href='https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks'>
            Approving workflow runs from forks
          </a>
          , and{' '}
          <a href='https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches'>
            About protected branches
          </a>
          .
        </p>
        <p className='setup-note'>
          The 1.0.0 changelog PR #547 used <code>GITHUB_TOKEN</code>. Build and
          Test both passed, but each run first finished with{' '}
          <code>action_required</code>. A second attempt started about 40
          seconds later with <code>nyaomaru</code> as the triggering actor and
          passed. The PR review approval came later. Green checks and a
          maintainer name in the run do not mean the runs started without
          approval.
        </p>
        <p className='setup-note'>
          A GitHub App installation token or a PAT makes{' '}
          <code>pull_request</code> workflows run automatically without that
          approval prompt. Fork approval settings can still apply. Use{' '}
          <code>GITHUB_TOKEN</code> in <code>env</code> for the composite
          Action, or pass the token as <code>REPO_TOKEN</code> to the reusable
          workflow. The Action can also mint an installation token from{' '}
          <code>CHANGELOG_BOT_APP_ID</code>,{' '}
          <code>CHANGELOG_BOT_APP_PRIVATE_KEY</code>, and optionally{' '}
          <code>CHANGELOG_BOT_APP_INSTALLATION_ID</code>. Omit{' '}
          <code>GITHUB_TOKEN</code> in that case.
        </p>
        <CodeTabs
          items={tokenExamples}
          className='mt-4'
          ariaLabel='Token examples for the composite Action and reusable workflow'
        />
        <p className='setup-note'>
          Use a fine-grained PAT limited to the target repositories with{' '}
          <code>Contents: Read and write</code> and{' '}
          <code>Pull requests: Read and write</code>. For a GitHub App, install
          it only on repositories that need changelog PRs with the same
          permissions. Add <code>Issues: Read and write</code> only when labels
          should be applied; the PR is still created if labeling fails. When
          using <code>GITHUB_TOKEN</code>, enable{' '}
          <strong>
            Allow GitHub Actions to create and approve pull requests
          </strong>{' '}
          in Actions settings. See{' '}
          <a href='https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens'>
            Managing your personal access tokens
          </a>
          ,{' '}
          <a href='https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/making-authenticated-api-requests-with-a-github-app-in-a-github-actions-workflow'>
            Making authenticated API requests with a GitHub App in a GitHub
            Actions workflow
          </a>
          , and{' '}
          <a href='https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository'>
            Managing GitHub Actions settings for a repository
          </a>
          .
        </p>
      </section>

      <section
        className='setup-section setup-authentication'
        id='authentication'
        aria-labelledby='authentication-title'
      >
        <div className='section-heading'>
          <h2 id='authentication-title'>Authentication</h2>
        </div>
        <ul className='setup-auth-list'>
          <li>
            Use a GitHub token or configure a GitHub App for repository access.
          </li>
          <li>AI provider credentials are optional; WHY notes are opt-in.</li>
          <li>
            Private repository metadata may need credentials even during a dry
            run.
          </li>
          <li>
            Keep tokens and private keys in GitHub Secrets or a local secret
            manager; never commit them.
          </li>
        </ul>
      </section>
    </DocsShell>
  );
}
