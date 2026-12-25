# Legal moves

`problemist/rules` generates legal moves for orthodox and many fairy pieces, reads and writes SAN and UCI, and applies moves. Move generation is tested against published perft counts.

## Example

```ts
import { parseFEN } from 'problemist/fairy';
import { legalMoves, parseUciMove, play, positionFen, positionFromFen, sanMove } from 'problemist/rules';

const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const position = positionFromFen(parseFEN(fen), fen);

legalMoves(position).length; // → 20

const move = parseUciMove(position, 'g1f3');
sanMove(position, move); // → 'Nf3'
positionFen(play(position, move));
// → 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1'
```

## Positions

A `Position` holds the `board`, the side to move (`turn`), `castling`, `enPassant`, `halfmove` and `fullmove`. Functions never change the position they receive.

| Function | Result |
| --- | --- |
| `positionFromFen(board, fen)` | A `Position` from a board and the fields of a FEN. Castling rights and en passant squares that the board does not support are dropped. |
| `checkedPosition(board, fen, hypothetical?)` | The same, but throws an `Error` that names the problem when the position is not legal, for example a missing king. |
| `positionFen(position)` | The six-field FEN. Throws for boards with named fairy pieces, which need Popeye notation. |
| `isOrthodoxBoard(board)` | `true` when the board has only orthodox pieces. |
| `isChessBoard(value)` | Type guard for a board from outside. |
| `inCheck(position, color)` | `true` when the king of `'w'` or `'b'` is attacked. |
| `flipTurn(fen)` | The FEN with the other side to move and no en passant square. |

## Moves

A `Move` has `from` and `to` as `[row, column]`, the `piece`, `capture`, and where they apply `promotion` (`'q'`, `'r'`, `'b'` or `'n'`) and `kind` (`'enPassant'`, `'castleShort'` or `'castleLong'`). Row 0 is rank 8 and column 0 is the a-file.

| Function | Result |
| --- | --- |
| `legalMoves(position)` | Every legal `Move` of the side to move. |
| `play(position, move)` | The position after a move. It does not check that the move is legal. |
| `parseUciMove(position, uci, moves?)` | The legal move for a UCI string such as `'e7e8q'`, or `undefined`. |
| `sanMove(position, move, moves?)` | The move in SAN, with `+` or `#`. |
| `squareName(row, column)` | The square name, such as `'e4'`. |

Pass `moves`, the result of `legalMoves(position)`, when you convert many moves of one position. It saves generating them again.

## Boards that people play on

These functions take a FEN or a Popeye problem with its board, and suit drag-and-drop interfaces.

| Function | Result |
| --- | --- |
| `moveDestinations(board, fen, row, column)` | The legal target squares of one piece as `{ to, capture }`. Empty when the piece has no movement rules here or the problem has a condition. |
| `boardMove(fen, board, from, to)` | The move with its SAN `text`, new `board`, `fenMetadata` and `animation`; `null` when it is illegal; `'free'` when the rules cannot judge it. A pawn promotes to a queen. |
| `mustAnswerCheck(fen)` | `true` when the side to move is in check. |

## Animation

A `BoardAnimation` has the board `before` the move and one `PieceMotion` per piece that moves or disappears. Paths use square numbers from 0 (a8) to 63 (h1).

| Function | Result |
| --- | --- |
| `orthodoxMoveAnimation(position, move)` | The animation of a legal move, including castling and en passant. |
| `directMoveAnimation(board, from, to)` | The animation of any piece going straight to a square, or `null` when nothing moves. |

## Supported fairy pieces

| Group | Pieces (Popeye code) |
| --- | --- |
| Leapers | Wazir `WE`, ferz `FE`, dabbaba `DA`, alfil `AL`, camel `CA`, zebra `Z`, giraffe `GI`, antelope `AN`, and the numbered leapers `15`, `16`, `24`, `25`, `35`, `36`, `37` |
| Riders | Nightrider `N`, camelrider `CR`, zebrarider `ZR`, gnurider `GR`, wazirrider `WR` (moves as a rook), fersrider `FR` (moves as a bishop) |
| Combined | Amazon `AM`, empress `EM`, princess `PR`, gnu `GN` |
| Hoppers | Grasshopper `G` |

## Limits

- Other fairy pieces have no moves here and give no check. Use Popeye to solve problems that contain them.
- Fairy conditions such as Circe are not applied.
- Piece attributes such as `Royal` or `Kamikaze` do not change how a piece moves.
- Pawns promote only to orthodox pieces.
