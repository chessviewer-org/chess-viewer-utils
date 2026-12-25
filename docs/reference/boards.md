# Boards

Functions of the root entry for editing positions and building interactive boards. They return a new board and never change the one they receive. They move pieces freely; for legal moves use [`problemist/rules`](./rules.md).

## Example

```ts
import { applyDragMove, findKing, getPieceAt, materialBalance, movePiece, parseFEN, removePieceAt, resolveClick } from 'problemist';

const board = parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');

getPieceAt(board, 'e1'); // → 'K'
getPieceAt(movePiece(board, 'b1', 'c3'), 'c3'); // → 'N'
findKing(board, 'w'); // → 'e1'
materialBalance(removePieceAt(board, 'a1')); // → -5

applyDragMove(board, 'e2', 'e4').moved; // → true
resolveClick('e4', 'e2', board); // → { kind: 'move', from: 'e2', to: 'e4' }
```

## Editing

A `SquareRef` is a square name such as `'e4'` or a `[row, column]` pair.

| Function | Result |
| --- | --- |
| `getPieceAt(board, square)` | The FEN letter, `''` for an empty square, or `null` outside the board. |
| `setPieceAt(board, square, piece)` | A board with the piece placed. |
| `removePieceAt(board, square)` | A board with the square empty. |
| `movePiece(board, from, to)` | A board with the piece moved, replacing any piece on the target. |
| `cloneBoard(board)` | A copy. |
| `flipBoard(board)` | The board turned by 180 degrees. |

## Counting

| Function | Result |
| --- | --- |
| `listPieces(board)` | `{ square, piece }` for every piece, from a8 to h1. |
| `countPieces(board)` | The number of each FEN letter. |
| `materialBalance(board)` | White's material minus Black's, in pawns. |
| `findKing(board, color)` | The king's square, or `null`. |
| `hasBothKings(board)` | `true` when each side has exactly one king. |

## Drag, drop and click

These functions turn pointer positions into board changes. `HitTestOptions` has the board `size` in pixels, and optionally `flipped`, `offsetX` and `offsetY`.

| Function | Result |
| --- | --- |
| `pointToSquare(point, options)` | The square under a point, or `null` outside the board. |
| `squareToPoint(square, options)` | The top left corner and `size` of a square in pixels. |
| `applyDragMove(board, from, to)` | `{ board, moved, captured }`. |
| `applyDragRemove(board, from)` | The board after a piece is dragged off it. |
| `applyPaletteDrop(board, to, piece)` | The board after a new piece is dropped on it. |
| `resolveClick(square, selected, board)` | What a click means: `select`, `deselect` or `move`. A click on another piece selects that piece. |

## Coordinates

| Function | Result |
| --- | --- |
| `squareToIndices(square)` | `[row, column]`, or `null` for an invalid name. |
| `indicesToSquare(row, column)` | The square name. |
| `isLightSquare(row, column)` | `true` for a light square. |
| `getDisplayCoordinates(row, column, flipped)` | The row and column on the screen. |
| `getSquareBounds(row, column, squareSize, offsetX?, offsetY?)` | The rectangle and centre of a square in pixels. |
| `getCoordinateParams(boardSize)` | Font and border sizes for coordinate labels. |
