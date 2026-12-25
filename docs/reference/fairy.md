# Fairy pieces and boards

`problemist/fairy` handles positions with fairy pieces: Fairy FEN, Popeye's piece names, and board transforms for twins. Its functions also accept ordinary FEN, so one code path can serve both.

## Example

```ts
import { isFairyFEN, namedCell, parseFEN, serializePosition } from 'problemist/fairy';

isFairyFEN('-B7/8/8/8/8/8/8/8'); // → true

const board = parseFEN('-B7/1*1B6/8/8/8/8/8/8');
board[0][0]; // → 'nB'
board[1][1]; // → 'wB90'

const diagram = parseFEN('k2K4/8/N7/8/8/8/p7/8');
diagram[2][2] = namedCell('w', 'G');
serializePosition(diagram);
// → BeginProblem…Gc6…EndProblem
```

## Board cells

A `ChessBoard` is an 8 × 8 array of `BoardCell` strings. Row 0 is rank 8 and column 0 is the a-file.

| Cell | Meaning |
| --- | --- |
| `''` | Empty square |
| `'K'`, `'k'` | Orthodox white and black pieces, as in FEN |
| `'nQ'` | Neutral piece |
| `'wB90'` | Piece turned clockwise by 90, 180 or 270 degrees. It is a drawing and has no movement rules. |
| `'w@G'` | Named fairy piece by its Popeye code, here a white grasshopper |
| `'w@Q~Royal'` | Named piece with attributes |
| `'wC'` | Diagram mark: circle `C`, cross `X`, square `S`, triangle `T`, asterisk `A` or dame `D` |

| Function | Result |
| --- | --- |
| `namedCell(color, code, attributes?)` | The cell for a Popeye piece code. Orthodox codes without attributes give the ordinary cell. Throws for an unknown code or attribute. |
| `parseNamedCell(cell)` | The colour, code, attributes and catalogue entry of a named cell, or `null`. |
| `parseCellCode(cell)` | The colour, piece type and rotation used to draw a fairy cell, or `null` for an orthodox piece. |
| `symbolCell(color, type, rotation)` | The cell for a drawn piece or mark. |
| `fairyCode(color, type, rotation)` | The plain code, such as `'wB90'`, without simplifying orthodox pieces. |
| `isFairyCell(cell)` | `true` for anything but an empty square or an orthodox piece. |
| `cellName(cell)` | A name in words, such as `'white Grasshopper'`. |
| `cellToFenPiece(cell)` | The nearest orthodox FEN letter. |
| `isChessBoard(value)` | Type guard for data from outside. |

## Reading and writing positions

Fairy FEN follows Joost de Heer's notation: `-` marks a neutral piece and `*1`, `*2`, `*3` turn a piece clockwise by quarter turns. Named fairy pieces cannot be written in FEN, so such boards use Popeye text.

| Function | Result |
| --- | --- |
| `parseFEN(text)` | The board of a FEN, Fairy FEN or Popeye problem. Throws `FENParseError` or an `Error` for invalid text. |
| `serializePosition(board, context?)` | Popeye text when the board has named pieces or the context has commands; otherwise FEN. |
| `positionContext(text)` | Everything but the board: `fenMetadata` and, for Popeye problems, `commands` and `language`. |
| `normalizePositionFEN(text)` | The same position in its canonical form. |
| `boardToFEN(board)` | The placement field. Throws when the board has named pieces. |
| `isFairyFEN(text)` | `true` for Fairy FEN and Popeye problems. |
| `validateFEN(text)` | `true` when the position can be read. |
| `getFENValidationError(text)` | The error message, or `''`. |
| `validateFENDetailed(text)` | `{ isValid, errorMessage }`. |
| `baseCells(board)` | The board with every fairy cell replaced by its nearest orthodox piece. |
| `positionPieceCounts(board)` | The number of `white`, `black` and `neutral` pieces. |
| `describeBoardPosition(board, flipped?)` | A text description for screen readers. |

Fairy FEN is limited to `MAX_FFEN_LENGTH` characters and Popeye text to `MAX_POSITION_LENGTH`.

## Transforms

Each transform returns a new board and keeps rotations, neutral pieces and named pieces. Together they cover Popeye's mirror, rotate, shift and colour twins.

```ts
import { boardToFEN, parseFEN, rotateBoardRight, shiftBoard, swapColours } from 'problemist/fairy';

const board = parseFEN('8/8/8/3k4/8/3KQ3/8/8');
boardToFEN(rotateBoardRight(board)); // → '8/8/8/2K1k3/2Q5/8/8/8'
boardToFEN(shiftBoard(board, 'up')); // → '8/8/3k4/8/3KQ3/8/8/8'
boardToFEN(swapColours(board)); // → '8/8/8/3K4/8/3kq3/8/8'
```

| Function | Effect |
| --- | --- |
| `mirrorBoard`, `mirrorBoardUpDown` | Mirror left to right, or top to bottom |
| `mirrorBoardA1H8`, `mirrorBoardA8H1` | Mirror along a diagonal |
| `rotateBoardLeft`, `rotateBoardRight`, `rotateBoardHalf` | Turn by 90 or 180 degrees |
| `shiftBoard(board, direction)` | Move every piece one square. Returns the same board when a piece would leave it. |
| `canShift(board, direction)` | Check that first |
| `swapColours(board)` | Exchange White and Black |
| `reverseColours(board)` | Exchange the colours and mirror top to bottom |
| `swappedCell(cell)` | Exchange the colour of one cell |
| `withoutRights(fenMetadata)` | Clear castling and en passant, which a transform makes invalid |
| `otherSide(fenMetadata)` | Give the move to the other side |

## Piece catalogue

| Constant | Content |
| --- | --- |
| `FAIRY_WALKS` | Every Popeye piece code with its English name and usual diagram glyph |
| `FAIRY_FAMILIES` | The same codes grouped for a menu: leapers, riders, hoppers and so on |
| `FAIRY_ATTRIBUTES` | Popeye's piece attributes |
| `FAIRY_PIECE_TYPES`, `COMPOSITION_SYMBOL_TYPES` | Drawable pieces and diagram marks |
| `FAIRY_COLORS`, `FAIRY_ROTATIONS` | `w`, `b`, `n`, and 0, 90, 180, 270 |
| `FAIRY_DIR` | The folder name ChessViewer uses for fairy piece images |

`fairyLetterSVG(color, text)` and `fairyDiscSVG(color, text)` draw a piece as one or two capital letters or digits, for pieces without a glyph. The catalogue names pieces; [`problemist/rules`](./rules.md#supported-fairy-pieces) lists the ones it can move.
