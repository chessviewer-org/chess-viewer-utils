# Documentation

Developer documentation for `problemist`.

For installation and a quick-start, see the [project README](../README.md).
For the public API surface, see the [API reference](../README.md#api-reference).

The package has six entry points: `problemist` (FEN, boards, diagrams, images),
`problemist/rules`, `problemist/fairy`, `problemist/popeye`, `problemist/pgn`
and `problemist/latex`. The README documents each of them.

## Contents

### Guides

- [Rendering diagrams](./guides/rendering-diagrams.md) — generate SVG boards,
  theme them, and keep coordinates legible.
- [Editing positions](./guides/editing-positions.md) — parse FEN records and
  manipulate boards immutably.
- [Export pipeline](./guides/export-pipeline.md) — go from SVG to a
  print-ready raster with correct DPI.
- [LaTeX export](./guides/latex-export.md) — single diagrams and whole problem
  collections for `skak`, `chessboard` and `chess-problem-diagrams`.

### Architecture

- [Overview](./architecture/overview.md) — modules, design principles, and the
  build pipeline.

### Reference

- [FEN handling](./reference/fen.md) — what the parser accepts and how records
  are normalized.

> The full per-function API reference lives in the
> [README](../README.md#api-reference) and in the shipped TypeScript types.
