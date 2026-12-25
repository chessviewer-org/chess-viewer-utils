# Editing positions

The board functions of the root entry return a new board and never change the one
they receive. Together with the FEN functions they read, edit and write positions.
The references for [boards](../reference/boards.md) and [FEN](../reference/fen.md)
list every function.

## Squares

Every helper accepts a square as either:

- an algebraic string: `'e4'`
- matrix indices: `[row, col]`, where `row 0` is rank 8 and `col 0` is file a.

Use `squareToIndices` / `indicesToSquare` to convert explicitly.

## Read a full position

```ts
import { parseFENRecord, findKing } from 'problemist';

const record = parseFENRecord('rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 5 12');
record.activeColor; // → 'b'
record.enPassant; // → 'e3'
findKing(record.board, 'w'); // → 'e1'
```

## Edit

```ts
import { parseFEN, movePiece, removePieceAt, materialBalance } from 'problemist';

const start = parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');

const developed = movePiece(start, 'g1', 'f3');
const withoutRook = removePieceAt(start, 'a1');
materialBalance(withoutRook); // → -5
```

## Write the position back

```ts
import { parseFENRecord, buildFENRecord, toggleActiveColor, movePiece } from 'problemist';

const record = parseFENRecord('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
const next = toggleActiveColor({ ...record, board: movePiece(record.board, 'e2', 'e4') });

buildFENRecord(next);
// → 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'
```

These functions only place pieces. To play legal moves, with castling, en passant
and check, use [`problemist/rules`](../reference/rules.md).
