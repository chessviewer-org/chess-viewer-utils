# Changelog

All notable changes to `problemist` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning follows [Semantic Versioning](https://semver.org/).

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
