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

The default `GITHUB_TOKEN` is an installation token for the GitHub Actions app. It is scoped to the repository and expires when the job ends ([GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token)). Events triggered with it follow separate rules from events triggered by a person or a custom token ([Triggering a workflow](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)):

- Pushes and most other events triggered with `GITHUB_TOKEN` do not create workflow runs. A label added with it does not start workflows that listen for `labeled`.
- `pull_request` events with `opened`, `synchronize`, or `reopened` activity are the exception. When a workflow using `GITHUB_TOKEN` creates or updates a pull request, GitHub creates the matching `pull_request` runs in an approval-required state. The `labeled`, `edited`, and `closed` activity types still do not create runs.
- `workflow_dispatch` and `repository_dispatch` events always create runs.

A user with write access to the repository has to approve an approval-required run by selecting **Approve workflows to run** ([Approving workflow runs from forks](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks)). Runs that wait for approval for more than 30 days expire and are marked as failed.

An approval-required run has not reported successful checks. If a branch protection rule requires those checks, the changelog PR stays blocked until a maintainer approves the runs and they pass. Protected branches accept required status checks only when they finish as `successful`, `skipped`, or `neutral` ([About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)). Pending, missing, or failed required checks prevent merging, and a workflow skipped by branch or path filters leaves its checks pending ([Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#onpushpull_requestpull_request_targetpathspaths-ignore)).

### What happened in PR #547

The v1.0.0 changelog PR [#547](https://github.com/necoz-oss/changelog-bot/pull/547) was created by `github-actions[bot]` using `GITHUB_TOKEN`. Build and Test both completed successfully, which can look like approval-free execution. The run history shows an approval step. Both `pull_request` runs first completed with `action_required`, triggered by `github-actions[bot]`. A second attempt for each run started about 40 seconds later with `nyaomaru` as the triggering actor, and those attempts passed. `nyaomaru` approved the pull request review a minute or so after that. The run data shows a maintainer started the successful attempts, so #547 does not show that `GITHUB_TOKEN` pull requests run without approval.

### Tokens that start pull request workflows automatically

GitHub's documentation states that `pull_request` workflows run automatically, without the approval prompt above, when a GitHub App installation token or a PAT creates or updates the pull request ([Triggering a workflow](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)). Repository and organization fork approval settings can still apply to pull requests from forks. The examples below use both token types with the composite Action and the reusable workflow.

The composite Action reads its token from the `GITHUB_TOKEN` environment variable. The reusable workflow reads the caller's secret from `REPO_TOKEN` and passes it to the Action as `GITHUB_TOKEN`. `REPO_TOKEN` is the secret name in `changelog-v1.yaml`; you can store any PAT or installation token there.

#### Composite Action with a PAT

```yaml
name: Update changelog
on:
  release:
    types: [published]
permissions:
  contents: read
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
          GITHUB_TOKEN: ${{ secrets.REPO_TOKEN }}
```

#### Composite Action with a GitHub App installation token

```yaml
name: Update changelog
on:
  release:
    types: [published]
permissions:
  contents: read
jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - id: app-token
        uses: actions/create-github-app-token@v3
        with:
          app-id: ${{ vars.CHANGELOG_BOT_APP_ID }}
          private-key: ${{ secrets.CHANGELOG_BOT_APP_PRIVATE_KEY }}
          permission-contents: write
          permission-pull-requests: write
          # permission-issues: write # add only when the App should apply labels
      - uses: necoz-oss/changelog-bot@v1.0.0
        with:
          release-tag: ${{ github.event.release.tag_name }}
          release-name: ${{ github.event.release.tag_name }}
          npm-version: 1.0.0
        env:
          GITHUB_TOKEN: ${{ steps.app-token.outputs.token }}
```

The Action can also mint the installation token itself from `CHANGELOG_BOT_APP_ID`, `CHANGELOG_BOT_APP_PRIVATE_KEY`, and optionally `CHANGELOG_BOT_APP_INSTALLATION_ID` in `env`, without a token step. Omit `GITHUB_TOKEN` in that case; when both are present, `GITHUB_TOKEN` takes precedence.

#### Reusable workflow with a PAT

```yaml
name: Changelog
on:
  release:
    types: [published]
permissions:
  contents: read
jobs:
  changelog:
    uses: necoz-oss/changelog-bot/.github/workflows/changelog-v1.yaml@v1.0.0
    with:
      release_tag: ${{ github.event.release.tag_name }}
      release_name: ${{ github.event.release.tag_name }}
      npm_version: 1.0.0
    secrets:
      REPO_TOKEN: ${{ secrets.REPO_TOKEN }}
```

#### Reusable workflow with a GitHub App installation token

```yaml
name: Changelog
on:
  release:
    types: [published]
permissions:
  contents: read
jobs:
  token:
    runs-on: ubuntu-latest
    outputs:
      token: ${{ steps.app-token.outputs.token }}
    steps:
      - id: app-token
        uses: actions/create-github-app-token@v3
        with:
          app-id: ${{ vars.CHANGELOG_BOT_APP_ID }}
          private-key: ${{ secrets.CHANGELOG_BOT_APP_PRIVATE_KEY }}
          permission-contents: write
          permission-pull-requests: write
          # permission-issues: write # add only when the App should apply labels
  changelog:
    needs: token
    uses: necoz-oss/changelog-bot/.github/workflows/changelog-v1.yaml@v1.0.0
    with:
      release_tag: ${{ github.event.release.tag_name }}
      release_name: ${{ github.event.release.tag_name }}
      npm_version: 1.0.0
    secrets:
      REPO_TOKEN: ${{ needs.token.outputs.token }}
```

The reusable workflow can instead mint the App token from its own `CHANGELOG_BOT_APP_ID`, `CHANGELOG_BOT_APP_PRIVATE_KEY`, and optional `CHANGELOG_BOT_APP_INSTALLATION_ID` secrets. Omit `REPO_TOKEN` in that case.

### Required permissions and least privilege

The composite Action needs `contents: write` to push the changelog branch and `pull-requests: write` to open the PR. `issues: write` is optional and only needed to apply labels; labeling is best effort, so the PR is still created if the token cannot label it. A dry run or `--check` job does not push a branch or open a PR, so `contents: read` is enough and no write token is needed. Private repositories and some API lookups may still require authentication.

The reusable workflow's `permissions` block asks for the same `contents: write` and `pull-requests: write` access. When a PAT or App token does the writing through `REPO_TOKEN`, the caller workflow's own `GITHUB_TOKEN` only needs `contents: read` for checkout. A called workflow cannot receive more `GITHUB_TOKEN` permission than the caller grants ([Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#permissions)).

For a fine-grained PAT, select only the target repositories and grant `Contents: Read and write` and `Pull requests: Read and write`. Add `Issues: Read and write` only if you want labels. `Metadata: Read` is required and added automatically. For a classic PAT, the `repo` scope covers the same access, or `public_repo` when only public repositories need it. See [Managing your personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

For a GitHub App, install it only on the repositories that should receive changelog PRs and grant `Contents: Read and write` and `Pull requests: Read and write`, plus `Issues: Read and write` only for labels. The installation token inherits the App's permissions and expires after one hour; `actions/create-github-app-token` narrows it further when you list `permission-*` inputs. Prefer the App over a long-lived PAT so access can be revoked per installation and the token is short lived ([Making authenticated API requests with a GitHub App in a GitHub Actions workflow](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/making-authenticated-api-requests-with-a-github-app-in-a-github-actions-workflow)).

When you stay on `GITHUB_TOKEN`, enable `Allow GitHub Actions to create and approve pull requests` in the repository or organization Actions settings; it is off by default for new repositories in a personal account ([Managing GitHub Actions settings for a repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)). Set explicit `permissions:` blocks in workflows because the default token permissions can be read-only, and keep `issues: write` only on the job that applies labels.
