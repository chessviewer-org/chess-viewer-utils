import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { name, exports: entries } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const subpaths = Object.keys(entries).filter((key) => key !== './package.json');

const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PROBLEM = 'BeginProblem\nPieces White Ke1 Black Ke8\nStipulation #2\nEndProblem';

const CHECKS = {
  '.': (m) => m['.'].generateDiagram({ fen: FEN }).startsWith('<svg') && Boolean(m['.'].BOARD_THEMES.classic),
  './rules': (m) => m['./rules'].legalMoves(m['./rules'].positionFromFen(m['./fairy'].parseFEN(FEN), FEN)).length === 20,
  './fairy': (m) => m['./fairy'].parseFEN('-B7/8/8/8/8/8/8/8')[0][0] === 'nB',
  './popeye': (m) => m['./popeye'].parsePopeye(PROBLEM).commands.length > 0,
  './pgn': (m) => m['./pgn'].parsePgnGames('1.e4 e5 *')[0].root.children[0].san === 'e4',
  './latex': (m) => m['./latex'].generateBoardLatex({ fen: FEN }).includes(`\\fenboard{${FEN}}`),
};

async function run(label, load) {
  const modules = Object.fromEntries(await Promise.all(subpaths.map(async (key) => [key, await load(key === '.' ? name : `${name}/${key.slice(2)}`)])));
  const failures = subpaths.filter((key) => !CHECKS[key] || !CHECKS[key](modules));
  if (failures.length) throw new Error(`${label} smoke test failed: ${failures.join(', ')}`);
  console.log(`${label} smoke test passed: ${subpaths.join(' ')}`);
}

await run('ESM', (id) => import(id));
await run('CJS', async (id) => require(id));
