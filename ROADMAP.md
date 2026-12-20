# Roadmap

This roadmap describes the direction of `problemist`. It is a
guide, not a contract — priorities shift with feedback and contributions.
Anything tracked here lives as a GitHub issue with the **`status: roadmap`**
label and is grouped under the matching [milestone](../../milestones).

Have an idea? Open a [discussion](../../discussions) or a
[feature request](../../issues/new?template=feature_request.yml).

---

## Released

### v0.1.0 — Composer toolkit

The first release under the `problemist` name, continuing the library previously
published as `@chessviewer-org/chess-viewer` 1.0.0 to 1.7.0.

- Orthodox FEN, board editing, drag and click move helpers, SVG diagrams with
  annotations, board themes, image size, DPI and export quality presets.
- `problemist/rules`: perft-verified legal moves for orthodox and fairy walks,
  SAN, UCI, position legality and move animation.
- `problemist/fairy`: the fairy walk catalogue, named cells, Joost de Heer
  Fairy FEN and board transforms for twins.
- `problemist/popeye`: Popeye documents, conditions, options and twins,
  English, French and German translation, captions, problem fields, and solver
  input and output.
- `problemist/pgn`: PGN games with comments, annotations and variations,
  replayed through the rules engine.
- `problemist/latex`: `skak`, `chessboard` and `diagram` output, including
  fairy diagrams.

---

## Planned

### v1.0.0 — Stable API

- Review naming across the entry points and freeze the public API.
- From 1.0 on, breaking changes only in a new major version.

---

## Out of scope

`problemist` stays a dependency-free library for composers and their tools.
The following belong in applications or other packages:

- A built-in solver or search engine; solving is delegated to engines such as
  Popeye, and `problemist/popeye` prepares their input and reads their output.
- Raster (PNG/JPEG) rendering — diagrams are SVG; rasterization is left to the
  consumer. `changeDPI` and `readImageDimensions` support those pipelines.
- Storage, history, file naming, piece image sets and UI components.
