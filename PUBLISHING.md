# Publishing Guide

This document describes how releases of `problemist` are
produced and published to the npm registry.

## Automated publishing (recommended)

Releases are published automatically by GitHub Actions using
[npm Trusted Publishers (OpenID Connect)](https://docs.npmjs.com/trusted-publishers).
No long-lived `NPM_TOKEN` is required — authentication is brokered by GitHub
Actions OIDC, and packages are published with provenance attestation.

### 1. Configure the Trusted Publisher on npm (one-time)

On [npmjs.com](https://www.npmjs.com/package/problemist/access),
open the package and go to **Settings → Trusted Publisher → Add publisher**:

| Field                | Value                  |
| -------------------- | ---------------------- |
| Publisher            | `GitHub Actions`       |
| Organization or user | `chessviewer-org`      |
| Repository           | `problemist`           |
| Workflow filename    | `release.yml`          |
| Environment name     | *(leave empty)*        |
| Allowed actions      | `publish` (and optionally `stage publish`) |

### 2. Workflow requirements (already configured)

The `release.yml` workflow is set up so that:

- It declares `permissions: id-token: write`, required for the OIDC token.
- It runs on Node.js 26, which semantic-release needs and which includes an npm
  version with OIDC publishing.
- Every action is pinned to a commit SHA. Dependabot keeps the pins up to date.
- `.npmrc` contains **no auth token line** — only the registry and
  `provenance=true`.

### 3. Cut a release

Go to **Actions → Release → Run workflow → Run**.

The workflow then automatically:

1. Runs the test suite.
2. Builds the distributable bundles.
3. Computes the next version from commit messages
   (`feat` → minor, `fix` → patch, `BREAKING CHANGE` → minor until 1.0).
4. Updates `CHANGELOG.md`.
5. Bumps the version in `package.json`.
6. Publishes to npm over OIDC, with provenance.
7. Creates the corresponding GitHub Release.

---

## Release history

`v0.1.0` was published by hand, because npm only accepts a Trusted Publisher
for a package that already exists. Every later version goes through the
Release workflow, which continues from the `v0.1.0` tag.

---

## Manual publishing (fallback)

Manual publishing should only be used if the automated workflow is unavailable.

### 1. Authenticate with npm

```bash
npm login
npm whoami   # verify you are logged in
```

### 2. Publish

```bash
npm publish       # runs npm run validate first
```

> **Note:** The repository's `.npmrc` enables `provenance=true`, which only
> works in a CI/OIDC context. For a local manual publish you may need to pass
> `--provenance=false`.

---

## Versioning (Conventional Commits)

```bash
# Patch (0.1.0 -> 0.1.1)
git commit -m "fix: correct SVG coordinate rendering for flipped boards"
git commit -m "perf: cache piece SVG string parsing"

# Minor (0.1.0 -> 0.2.0)
git commit -m "feat: add highlightSquares option to generateDiagram"

# Breaking change before 1.0 (0.1.0 -> 0.2.0)
git commit -m "feat!: rename generateDiagram to renderDiagram

BREAKING CHANGE: generateDiagram is now renderDiagram"
```

No commit message can release 1.0.0 by accident. To release it, set the
`breaking` rule in `.releaserc.json` to `major` in the pull request that
introduces the 1.0 API.

---

## Pre-publish checklist

The Release workflow runs the same checks. Run them before a manual publish:

```bash
npm run validate   # types, tests, build, smoke test and package contents
npm pack --dry-run # list the files that will be published
```

The package contains `dist/`, `README.md`, `CHANGELOG.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md` and `package.json`.
