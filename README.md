# problemist

A toolkit for chess problem composers and the tools built for them: fairy pieces, Popeye problems, legal moves, SVG diagrams and LaTeX. No dependencies, no DOM; it runs in Node.js and in the browser.

[![npm version](https://img.shields.io/npm/v/problemist)](https://www.npmjs.com/package/problemist)
[![CI](https://github.com/chessviewer-org/problemist/actions/workflows/ci.yml/badge.svg)](https://github.com/chessviewer-org/problemist/actions/workflows/ci.yml)
[![types](https://img.shields.io/npm/types/problemist)](https://www.npmjs.com/package/problemist)
[![license](https://img.shields.io/npm/l/problemist)](LICENSE)

<p align="center">
  <img src="https://raw.githubusercontent.com/chessviewer-org/problemist/main/assets/fairy-problem.svg" width="320" alt="White king d8, grasshopper c6 and knight a6 against black king a8 and pawn a2">
  <br>
  <em>Helpmate in 2. The inverted queen on c6 is a grasshopper.</em>
</p>

```bash
npm install problemist
```

## A fairy problem in a few lines

```ts
import { compositionCaption, translatePopeye } from 'problemist/popeye';
import { generatePositionLatex } from 'problemist/latex';

const problem = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

compositionCaption(problem);
// → ['h#2 (3+2)', 'Grasshopper (G): c6']

translatePopeye(problem, 'de');
// → AnfangProblem
//   Steine Weiss Kd8 Gc6 Sa6 Schwarz Ka8 Ba2
//   Forderung h#2
//   EndeProblem

generatePositionLatex({ positions: [{ fen: problem }], latexPackage: 'diagram' });
// → …\pieces[3+2+0]{sKa8, wKd8, wSa6, wDUc6, sBa2}…
```

<details>
<summary>Solution</summary>

1.a2-a1=G Kd8-c8 2.Ga1-a7 Sa6-c7#. Black promotes to a grasshopper that blocks its own king's escape. Popeye finds no other solution.

</details>

The diagram above is drawn by [`examples/fairy-diagram.ts`](examples/fairy-diagram.ts).

## What is inside

Each entry point is a separate bundle, so you load only what you import.

| Import | Use it to | Reference |
| --- | --- | --- |
| `problemist/popeye` | Read, write, check and translate Popeye problems; build solver input and read solver output | [Popeye](docs/reference/popeye.md) |
| `problemist/fairy` | Work with fairy pieces, Fairy FEN and board transforms for twins | [Fairy](docs/reference/fairy.md) |
| `problemist/rules` | Generate legal moves, including fairy walks; read and write SAN and UCI | [Rules](docs/reference/rules.md) |
| `problemist/latex` | Typeset diagrams and whole collections with `skak`, `chessboard` or `diagram` | [LaTeX](docs/reference/latex.md) |
| `problemist/pgn` | Parse PGN games with comments and variations | [PGN](docs/reference/pgn.md) |
| `problemist` | Read FEN, edit boards, render SVG diagrams and set image DPI | [FEN](docs/reference/fen.md), [Boards](docs/reference/boards.md), [Diagrams](docs/reference/diagrams.md), [Images](docs/reference/images.md) |

The package does not include the Popeye solver itself; run Popeye however your application does.

## More examples

Legal moves, checked against published perft counts:

```ts
import { parseFEN } from 'problemist/fairy';
import { legalMoves, positionFromFen } from 'problemist/rules';

const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
legalMoves(positionFromFen(parseFEN(fen), fen)).length; // → 20
```

A diagram with orthodox pieces and the hatched squares of problem books, as one SVG string:

```ts
import { BOARD_THEMES, generateDiagram } from 'problemist';

const { light, dark } = BOARD_THEMES.print!;
const svg = generateDiagram({
  fen: '8/2K5/8/8/8/8/2Q5/2N2k2',
  lightSquare: light,
  darkSquare: dark,
  squarePattern: 'hatched',
});
```

Runnable files are in [`examples/`](examples/README.md).

## Requirements

Node.js 20 or later, or a browser that supports ES2022. ESM and CommonJS builds and TypeScript types are included. Until 1.0 the API may change between minor versions; the [changelog](CHANGELOG.md) lists every change.

## Project

[Documentation](docs/README.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Discussions](https://github.com/chessviewer-org/problemist/discussions)

## License

`problemist` is licensed under the [GNU Affero General Public License, version 3](LICENSE) (`AGPL-3.0-only`). If you distribute a program that includes it, or let people use one over a network, the licence asks you to offer them the program's source code.

The chess piece artwork is by Cburnett; see the [third-party notices](THIRD_PARTY_NOTICES.md).
