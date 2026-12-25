# Changelog

All notable changes to `problemist` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning follows [Semantic Versioning](https://semver.org/).

## [0.1.1](https://github.com/chessviewer-org/problemist/compare/v0.1.0...v0.1.1) (2026-12-25)

* remove copilot instructions ([#58](https://github.com/chessviewer-org/problemist/issues/58)) ([14c5242](https://github.com/chessviewer-org/problemist/commit/14c52422d23b27bac24c9cc9e588b31c9ba2add1))
* update release tooling, labeler trigger and docs ([#56](https://github.com/chessviewer-org/problemist/issues/56)) ([d7b1bdd](https://github.com/chessviewer-org/problemist/commit/d7b1bdddb1e4778222e42b01fe93747a387dec5f))

### Bug Fixes

* **rules:** make moves in browsers without array with ([#57](https://github.com/chessviewer-org/problemist/issues/57)) ([8993b2c](https://github.com/chessviewer-org/problemist/commit/8993b2c3dbfc398c49f1036025099d21ba6bf9e1))

### Documentation

* rewrite the package documentation and clarify licensing ([#59](https://github.com/chessviewer-org/problemist/issues/59)) ([494d1ea](https://github.com/chessviewer-org/problemist/commit/494d1ea122f49925382b840e106a7abdf416da75))

## 0.1.0

First release under the name `problemist`, a toolkit for chess problem composers. The
library was previously published as `@chessviewer-org/chess-viewer` (1.0.0 to 1.7.0).

### Features

- `problemist/rules`: perft-verified legal move generation for orthodox and fairy pieces, SAN and UCI, making moves, position legality and move animation.
- `problemist/fairy`: the fairy walk catalogue, named cells, Joost de Heer FFEN, fairy-aware FEN and position parsing, and board transforms (mirrors, turns, shifts and colour swaps).
- `problemist/popeye`: Popeye documents, conditions, options and twins, the keyword grammar, French and German translation, composition captions, problem fields, and solver input and output.
- `problemist/pgn`: PGN games with headers, comments, annotations and variations, replayed through the rules engine.
- `problemist/latex`: LaTeX for `skak`, `chessboard` and `diagram`, including fairy diagrams with stable stand-in glyphs.

### Breaking changes

- LaTeX functions moved from the root to `problemist/latex`.
- Removed application helpers that do not belong to a composer toolkit: history entries, the DOM board (`createBoard`), piece image set catalogues (`PIECE_SETS`, `PIECE_SET_POPULARITY`, `PIECE_MAP`, `getPieceSet`, `pieceSetsByPopularity`), HSV colour conversion, and `safeJSONParse`, `sanitizeFileName`, `sanitizeInput` and `isRecord`.
- `engines.node` is now `>=20`.
