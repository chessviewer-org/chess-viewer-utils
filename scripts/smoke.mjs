import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PROBLEM = 'BeginProblem\nPieces White Ke1 Black Ke8\nStipulation #2\nEndProblem';

function check(label, { root, rules, fairy, popeye }) {
  const failures = [
    !root.generateDiagram({ fen: FEN }).startsWith('<svg') && 'generateDiagram',
    !root.BOARD_THEMES.classic && 'BOARD_THEMES',
    rules.legalMoves(rules.positionFromFen(fairy.parseFEN(FEN), FEN)).length !== 20 && 'legalMoves',
    fairy.parseFEN('-B7/8/8/8/8/8/8/8')[0][0] !== 'nB' && 'fairy parseFEN',
    popeye.parsePopeye(PROBLEM).commands.length === 0 && 'parsePopeye',
  ].filter(Boolean);
  if (failures.length) throw new Error(`${label} smoke test failed: ${failures.join(', ')}`);
  console.log(`${label} smoke test passed`);
}

const NAME = '@chessviewer-org/chess-viewer';
check('ESM', {
  root: await import(NAME),
  rules: await import(`${NAME}/rules`),
  fairy: await import(`${NAME}/fairy`),
  popeye: await import(`${NAME}/popeye`),
});
check('CJS', {
  root: require(NAME),
  rules: require(`${NAME}/rules`),
  fairy: require(`${NAME}/fairy`),
  popeye: require(`${NAME}/popeye`),
});
