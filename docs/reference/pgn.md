# PGN games

`problemist/pgn` reads standard chess games with headers, comments, annotations and variations. The rules engine replays every move, so a parsed game contains only legal moves.

## Example

```ts
import { parsePgnGames, pgnContinuation } from 'problemist/pgn';

const [game] = parsePgnGames('[White "Anderssen"]\n1.e4 e5 (1...c5) 2.Nf3 *');

game.headers.get('White'); // → 'Anderssen'
game.result; // → '*'
game.root.children.map((node) => node.san); // → ['e4']
pgnContinuation(game.root); // → '1. e4 1... e5 (1... c5) 2. Nf3'
```

## Functions

| Function | Result |
| --- | --- |
| `parsePgnGames(input)` | Every game in the text as a `PgnGame`. |
| `pgnContinuation(node)` | The moves after a node as PGN text, with comments, annotations and variations. |

## Types

`PgnGame` has `headers` (a `Map`), the `root` node and the `result`. The root node is the starting position, taken from the `FEN` header when there is one.

| `PgnNode` field | Content |
| --- | --- |
| `position` | The position after the move, for use with [`problemist/rules`](./rules.md). |
| `san` | The move in SAN; empty on the root node. |
| `comments`, `annotations` | Comments in braces, and marks such as `!?` or `$1`. |
| `children` | The next moves. The first is the main line and the rest are variations. |
| `parent` | The previous node, or `null` on the root node. |

## Errors and limits

`parsePgnGames` throws an `Error` that names the problem: an illegal or ambiguous move, a malformed header, comment or variation, a wrong check sign, or a result that disagrees with the `Result` header. One bad game rejects the whole input.

- Input is limited to 2 million characters and 10,000 moves in total, with variations nested up to 32 deep.
- Chess variants are rejected.
- Comments after `;` and lines that start with `%` are skipped.
