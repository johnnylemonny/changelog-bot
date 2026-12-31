# GitHub Actions

Use the `necoz-oss` owner in `uses:`. GitHub Actions does not follow redirects for Actions or reusable workflows, even though web and Git URLs for the old `nyaomaru` owner redirect. The npm package is still `@nyaomaru/changelog-bot`.

Pin a released version for repeatable workflows. For an Action ref that is a branch or commit SHA, set `npm-version` explicitly; the Action derives its npm major from a versioned `@vN` ref. The v1 examples below use v1.0.0. Existing v0 workflows remain available through the v0 Action and reusable workflow.

## Preview

```yaml
name: Preview changelog
on:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  preview:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: necoz-oss/changelog-bot@v1.0.0
        with:
          release-tag: HEAD
          release-name: 1.0.1-preview
          npm-version: 1.0.0
          no-ai: 'true'
          dry-run: 'true'
```

A dry run prints the proposed changelog and does not write a file, push a branch, or open a PR. It needs no GitHub write permissions. Private repositories and authenticated API lookups may still need a token.

## Create a changelog pull request

Use a release event and grant the job `contents: write` and `pull-requests: write`. `issues: write` is optional and only needed to apply labels. The default destination is `pull-request`.

```yaml
name: Update changelog
on:
  release:
    types: [published]
permissions:
  contents: write
  pull-requests: write
jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: necoz-oss/changelog-bot@v1.0.0
        with:
          release-tag: ${{ github.event.release.tag_name }}
          release-name: ${{ github.event.release.tag_name }}
          npm-version: 1.0.0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          # OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
```

The `GITHUB_TOKEN` needs permission to push the changelog branch and create the PR. A pull request created with it can start `pull_request` workflows in an approval-required state, so branch protection with required status checks can hold the PR until a maintainer approves the runs. Use a PAT or GitHub App installation token when the PR should start those workflows automatically. See [workflow runs, approvals, and required checks](#workflow-runs-approvals-and-required-checks).

## Reusable workflow and outputs

Call the v1 reusable workflow from a release workflow. The explicit `REPO_TOKEN` mapping gives it the caller's `GITHUB_TOKEN` for pushing the changelog branch and opening a PR. The versioned v0 workflow remains at `changelog.yaml` for existing users.

```yaml
name: Changelog
on:
  release:
    types: [published]
jobs:
  changelog:
    uses: necoz-oss/changelog-bot/.github/workflows/changelog-v1.yaml@v1.0.0
    permissions:
      contents: write
      pull-requests: write
    with:
      release_tag: ${{ github.event.release.tag_name }}
      release_name: ${{ github.event.release.tag_name }}
      npm_version: 1.0.0
    secrets:
      REPO_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

`GITHUB_TOKEN` takes precedence over GitHub App credentials. When using an App, pass `CHANGELOG_BOT_APP_ID` and `CHANGELOG_BOT_APP_PRIVATE_KEY` (and optionally `CHANGELOG_BOT_APP_INSTALLATION_ID`) as secrets and omit `REPO_TOKEN`, so the App credentials are used.

The Action exposes the `release-notes` output when `output: stdout` is selected. `pull-request` is the default output destination; `file` writes `CHANGELOG.md` in the runner workspace.

See the complete input and output mapping in [CLI and Action reference](CLI_REFERENCE.md).

## Workflow runs, approvals, and required checks

By default, changelog-bot creates the PR with `GITHUB_TOKEN`. GitHub creates the matching `pull_request` workflows in an approval-required state, so a user with write access has to select **Approve workflows to run** before the jobs start. Until then the required status checks have not passed, and a protected branch keeps the PR blocked. Runs waiting for approval expire after 30 days. See [Triggering a workflow](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow), [Approving workflow runs from forks](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks), and [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

The v1.0.0 changelog PR [#547](https://github.com/necoz-oss/changelog-bot/pull/547) is an example. Build and Test passed, but each run first finished with `action_required`, and the successful second attempt started with `nyaomaru` as the triggering actor. The green checks do not mean the PR ran without approval.

To let `pull_request` workflows start without that approval prompt, use a GitHub App installation token or a PAT. Change only the token lines in the existing examples above:

- Composite Action: change the step `env` to `GITHUB_TOKEN: ${{ secrets.REPO_TOKEN }}`, where `REPO_TOKEN` is a PAT or App installation token. The Action can also mint an installation token from `CHANGELOG_BOT_APP_ID`, `CHANGELOG_BOT_APP_PRIVATE_KEY`, and optionally `CHANGELOG_BOT_APP_INSTALLATION_ID` in `env`; omit `GITHUB_TOKEN` in that case.
- Reusable workflow: change the caller secret from `REPO_TOKEN: ${{ secrets.GITHUB_TOKEN }}` to `REPO_TOKEN: ${{ secrets.REPO_TOKEN }}`. The workflow passes it to the Action as `GITHUB_TOKEN`.
- To mint an installation token in a workflow, use [`actions/create-github-app-token`](https://github.com/actions/create-github-app-token) and pass its output as `REPO_TOKEN` or `GITHUB_TOKEN`.

Store `REPO_TOKEN` and the App private key under `Settings > Secrets and variables > Actions` in the repository or organization; the App ID can be an Actions variable. The token needs `Contents: Read and write` and `Pull requests: Read and write`; add `Issues: Read and write` only if the App or PAT should apply labels. When you stay on `GITHUB_TOKEN`, enable `Allow GitHub Actions to create and approve pull requests` in Actions settings. For the full permission list and token setup, see [Managing your personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) and [Making authenticated API requests with a GitHub App in a GitHub Actions workflow](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/making-authenticated-api-requests-with-a-github-app-in-a-github-actions-workflow).
