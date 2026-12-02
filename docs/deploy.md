# Deploying spacelift.online

**`git push origin main` does not update the live site.** It runs the Actions
workflow, the run goes green, and nothing changes: the deploy job is skipped.
Publishing is `pnpm run deploy`, and only that.

## Why

GitHub Pages for this repo is configured as:

    source: gh-pages branch (root)
    build_type: legacy

`.github/workflows/deploy.yml` has three jobs. `verify` and `build` run on
every push and pull request; `build` ends by calling
`actions/upload-pages-artifact`. The third job, `deploy`, calls
`actions/deploy-pages` — which only publishes when `build_type` is `workflow`
— and is gated:

    if: github.ref == 'refs/heads/main' && … && vars.PAGES_DEPLOY_ENABLED == 'true'

While that repository variable is unset — and nothing in the repository
records it ever being set — the deploy job is **skipped**, not green. (An earlier version of this page said it "completes green"; it does
not run at all.) The overall run still shows a green check, because the two
jobs that did run passed, and the uploaded Pages artifact is consumed by
nothing.

So the site serves whatever `tools/deploy.mjs` last pushed to `gh-pages`, and
a green run on `main` means only that the code verified and built.

_Updated 2026-12-01 from the workflow file. Re-read from the GitHub API on
2026-12-02: Pages is `build_type: legacy`, source `gh-pages` at `/`, and the
repository has no Actions variables, so `PAGES_DEPLOY_ENABLED` is unset._

Found 2026-09-13: the workflow run for `72263c7` was green while
`spacelift.online` was still serving a build published on 2026-09-11. The gap
had gone unnoticed because a green check on a workflow named "Deploy" looks
like a deploy.

## How to publish

```bash
pnpm run deploy        # builds, then pushes dist/ to the gh-pages branch
```

Run it from the **main checkout, not a git worktree**. In a worktree `.git` is
a file rather than a directory, and the `gh-pages` package globs `.git/**`,
which fails with `ENOTDIR`.

Confirm afterwards that the live bundle hash matches the one just built:

```bash
ls dist/assets/index-*.js
curl -s https://spacelift.online/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js'
```

Pages can take a couple of minutes. Until those match, the change is not live
regardless of what Actions says.

Once they match, tell the search engines that take IndexNow (Bing, Yandex and
others; not Google) that the page changed:

```bash
pnpm run indexnow      # submits every URL in the live sitemap
```

It reads the sitemap and the key file from the live site, so it fails with a
clear message if the deploy has not landed yet. `sitemap.xml` itself is
written by the build, with the build date as `lastmod`.

## Worth fixing properly

Two coherent options, neither taken here because both change deployment
behaviour and that is not a call to make inside a performance pass:

1. **Switch Pages to `build_type: workflow`** and set
   `PAGES_DEPLOY_ENABLED = true`, together. The workflow already builds,
   lints, typechecks, tests, audits dependencies and checks links, so pushing
   to main would publish exactly what CI verified. `tools/deploy.mjs` then
   becomes dead code — worth deleting rather than leaving as a second path.
2. **Drop the deploy job and the artifact upload from the workflow**, rename
   it to something other than "Deploy", and keep publishing manually, so the
   green check stops implying something it does not do.

Option 1 needs access to the repository's GitHub settings. Leaving both in
place is the one option that should not persist: a deploy mechanism that
silently does nothing is worse than not having one. This is tracked as an open
decision in [`../STATUS.md`](../STATUS.md).
