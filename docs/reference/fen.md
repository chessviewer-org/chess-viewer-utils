# FEN

The root entry reads and writes orthodox [FEN](https://en.wikipedia.org/wiki/Forsyth%E2%80%93Edwards_Notation). For fairy pieces use [`problemist/fairy`](./fairy.md).

```text
rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
└────────────── placement ────────────────┘ │  │   │ │ └ fullmove number
                                            │  │   │ └── halfmove clock
                                            │  │   └──── en passant square
                                            │  └──────── castling rights
                                            └─────────── side to move
```

## Example

```ts
import { buildFENRecord, getFENValidationError, normalizeFEN, parseFENRecord, toggleActiveColor } from 'problemist';

const record = parseFENRecord('rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 5 12');
record.activeColor; // → 'b'
record.enPassant; // → 'e3'
buildFENRecord(toggleActiveColor(record));
// → 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e3 5 12'

normalizeFEN('8/8/8/3k4/8/4K3/3Q4/8'); // → '8/8/8/3k4/8/4K3/3Q4/8 w - - 0 1'
getFENValidationError('bad/fen'); // → 'Board must have 8 ranks'
```

## Placement

A `BoardMatrix` is an 8 × 8 array of FEN letters, with `''` for an empty square. Row 0 is rank 8 and column 0 is the a-file.

| Function | Result |
| --- | --- |
| `parseFEN(fen)` | The board. Reads only the placement field and throws `FENParseError` when it is invalid. |
| `boardToFEN(board)` | The placement field. |
| `createEmptyBoard()`, `isBoardEmpty(board)` | An empty board, and a test for one. |
| `pieceToName(piece)` | A name such as `'white king'`. |
| `describeBoardPosition(board, flipped?)` | A text description for screen readers. |

## All six fields

| Function | Result |
| --- | --- |
| `parseFENRecord(fen)` | A `FENRecord`. Missing fields become `w`, `-`, `-`, `0` and `1`. |
| `buildFENRecord(record)` | The six-field FEN. Only `board` is required. |
| `toggleActiveColor(record)` | A copy with the other side to move. |
| `fenPlacementField(fen)` | The first field. |
| `normalizeFEN(fen)` | The canonical six-field FEN. |

## Validation

| Function | Checks |
| --- | --- |
| `validateFEN(fen)` | The placement field; returns a boolean. |
| `getFENValidationError(fen)` | The placement field; returns a short message, or `''`. |
| `validateFENDetailed(fen)` | All six fields, which must be present; returns `{ isValid, errorMessage }` with a message for users. |

Input longer than `MAX_FEN_LENGTH` (93) characters is rejected. `STARTING_FEN` and `EMPTY_FEN` are ready-made positions.
