import { writeFileSync } from 'node:fs';
import {
  BOARD_THEMES,
  boardOutlineWidth,
  boardToFEN,
  generateDiagram,
  getPieceSVG,
  squareToPoint,
} from '../src/index.ts';
import { compositionPieces, parsePopeye } from '../src/popeye/index.ts';

const source = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

const size = 360;
const outline = boardOutlineWidth(size);
const { light, dark } = BOARD_THEMES.print;

const fairyPieces = compositionPieces(source);
const fairySquares = new Set(fairyPieces.flatMap((piece) => piece.squares));
const orthodox = parsePopeye(source).board.map((rank, row) =>
  rank.map((cell, col) => (fairySquares.has(`${'abcdefgh'[col]}${8 - row}`) ? '' : cell)),
);

const invertedQueens = fairyPieces.flatMap(({ cell, squares }) =>
  squares.map((square) => {
    const point = squareToPoint(square, { size })!;
    const queen = getPieceSVG(cell.startsWith('w') ? 'Q' : 'q')!.replace(/^<svg[^>]*>|<\/svg>$/g, '');
    return (
      `<svg x="${point.x + outline}" y="${point.y + outline}" width="${point.size}" height="${point.size}" viewBox="0 0 45 45">` +
      `<g transform="rotate(180 22.5 22.5)">${queen}</g></svg>`
    );
  }),
);

const board = generateDiagram({
  fen: boardToFEN(orthodox),
  size,
  lightSquare: light,
  darkSquare: dark,
  squarePattern: 'hatched',
  label: 'Helpmate in two with a white grasshopper on c6',
});

writeFileSync('fairy-problem.svg', board.replace(/<\/svg>$/, `${invertedQueens.join('\n')}\n</svg>`) + '\n');
console.log('Wrote fairy-problem.svg');
