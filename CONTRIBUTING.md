# Contributing to problemist

Thanks for contributing! `problemist` is a toolkit for chess problem composers. Contributions keep it **dependency-free**, **Node.js and browser compatible** and **fully typed**.

---

## Scope

A contribution is in scope if it serves composers and the tools built for them:

- Fixes a bug in an existing export
- Adds problem chess support: FEN and Fairy FEN, rules, Popeye, PGN, diagrams or LaTeX
- Improves TypeScript types or JSDoc
- Adds or improves tests
- Fixes documentation

A contribution is **out of scope** if it:

- Adds a runtime dependency (`dependencies` in package.json)
- Requires a DOM, `window`, `document`, or browser-only API
- Adds application concerns such as storage, history, file naming or UI components

---

## Setup

```bash
git clone https://github.com/chessviewer-org/problemist.git
cd problemist
npm install
npm run validate   # types, tests with coverage gates, build, smoke test and package check
```

Requirements: **Node.js ≥ 22.18** to develop (tests run TypeScript natively, with no transpiler). The published package runs on Node.js ≥ 20.

---

## Making changes

### Branch naming

```
feat/<short-description>
fix/<short-description>
docs/<short-description>
chore/<short-description>
```

### Before every commit

```bash
npm run validate
```

It runs the type check, the tests with the coverage gates CI enforces, the build, an ESM and CJS smoke test of every entry point and a check of the packed files.

### Commit message format

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): subject
```

| Type | When to use |
|------|-------------|
| `feat` | New export or option |
| `fix` | Bug fix |
| `perf` | Speed or size improvement |
| `refactor` | Restructure with no behavior change |
| `docs` | Documentation only |
| `test` | New or updated tests |
| `chore` | Build, deps, CI |

Examples:

```
feat(svg): add highlightSquares option to generateDiagram
fix(fen): correct parseFEN for FEN strings with extra whitespace
docs: add a squareToIndices example
test(pgn): cover nested variations after a comment
```

Breaking changes add `!` after the type and a `BREAKING CHANGE:` footer:

```
feat(fen)!: rename parseFEN to parseFENString

BREAKING CHANGE: parseFEN is now parseFENString. Update all import sites.
```

---

## Adding a new export

1. Add the function to the module folder it belongs to: `src/core`, `src/fen`, `src/board`, `src/diagram`, `src/image`, `src/rules`, `src/fairy`, `src/popeye`, `src/pgn` or `src/latex`.
2. Export it from that entry's `index.ts` (`src/index.ts` for the root entry).
3. Add tests in the matching `tests/<folder>/` file: the expected result and at least one rejected or edge case, with exact assertions.
4. Document it on the entry's page in `docs/reference/`. A test fails while an export is missing there.
   In a `ts` example, `// →` after a statement states its result, and the test suite checks it.
5. Run `npm run validate`.

### Rules for new exports

- **No DOM** — no `document`, `window`, `HTMLElement` or `localStorage`; state a consumer wants to keep is passed in as a parameter.
- **No runtime deps** — the package has zero runtime dependencies; keep it that way.
- **TypeScript strict** — no `any`, no `@ts-ignore`.
- **Pure functions** — prefer pure functions over stateful modules.

---

## Opening a pull request

1. Fork the repo and create a branch: `feat/<name>`
2. Make your changes and run `npm run validate`
3. Open a PR against `main` with a Conventional Commit title
4. Fill in the PR template
5. CI runs automatically — fix anything that fails

PRs are merged with **squash merge**. Your commits become one clean commit on `main`.

---

## Good first issues

Issues labeled [`good first issue`](../../issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) are a great starting point — they're well-scoped and won't require deep context.

---

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). Be kind and constructive.
