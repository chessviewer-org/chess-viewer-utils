import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parsePgnGames, pgnContinuation, type PgnNode } from '../../src/pgn/parser.ts';
import { positionFen } from '../../src/rules/position.ts';

function lastNode(text: string): PgnNode {
  let node = parsePgnGames(text)[0]!.root;
  while (node.children[0]) node = node.children[0];
  return node;
}

test('headers, moves and comments are read from a game', () => {
  const game = parsePgnGames(
    '[White "Alice"]\n[Black "Bob"]\n[Event "Cup"]\n\n1.e4 e5 2.Nf3 Nc6 {Development} *'
  )[0]!;
  assert.equal(game.headers.get('White'), 'Alice');
  assert.equal(game.headers.get('Black'), 'Bob');
  assert.equal(game.headers.get('Event'), 'Cup');
  assert.equal(game.result, '*');
  const node = lastNode('1.e4 e5 2.Nf3 Nc6 {Development} *');
  assert.equal(node.san, 'Nc6');
  assert.deepEqual(node.comments, ['Development']);
  assert.equal(
    positionFen(node.position),
    'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'
  );
});

test('variations fork before the replaced move and round-trip with comments and annotations', () => {
  const game = parsePgnGames('1.e4! {King pawn} (1.d4 $1 d5 (1...Nf6 {Indian})) e5 2.Nf3 *')[0]!;
  assert.equal(game.root.children.length, 2);
  assert.equal(game.root.children[1]!.position.board[4]![3], 'P');
  assert.equal(game.root.children[1]!.position.board[4]![4], '');
  assert.equal(game.root.children[1]!.children.length, 2);
  const rewritten = pgnContinuation(game.root);
  assert.equal(pgnContinuation(parsePgnGames(rewritten + ' *')[0]!.root), rewritten);
  assert.match(rewritten, /\{King pawn\}/);
  assert.match(rewritten, /\$1/);
  assert.match(rewritten, /\{Indian\}/);
});

test('castling and en passant update every FEN field', () => {
  assert.equal(
    positionFen(lastNode('1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.0-0 *').position),
    'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 3 5'
  );
  assert.equal(
    positionFen(lastNode('1.e4 a6 2.e5 d5 3.exd6 *').position),
    'rnbqkbnr/1pp1pppp/p2P4/8/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 3'
  );
});

test('a FEN header allows underpromotion and a black first move', () => {
  assert.equal(
    positionFen(lastNode('[SetUp "1"]\n[FEN "7k/P7/8/8/8/8/8/7K w - - 0 20"]\n20.a8=N *').position),
    'N6k/8/8/8/8/8/8/7K b - - 0 20'
  );
  assert.equal(
    positionFen(lastNode('[FEN "7k/8/8/8/8/8/8/7K b - - 0 25"]\n25...Kg8 *').position),
    '6k1/8/8/8/8/8/8/7K w - - 1 26'
  );
});

test('several games keep separate roots and unescape header values', () => {
  const games = parsePgnGames('[White "A \\"quoted\\""]\n1.e4 1-0\n\n[White "B"]\n1.d4 0-1');
  assert.deepEqual(
    games.map((game) => [game.headers.get('White'), game.result]),
    [['A "quoted"', '1-0'], ['B', '0-1']]
  );
  assert.equal(parsePgnGames('; comment\n% line\n1.e4 *')[0]!.root.children[0]!.san, 'e4');
});

test('a continuation replays legally from the selected position', () => {
  const selected = parsePgnGames('1.e4 e5 (1...c5) 2.Nf3 *')[0]!.root.children[0]!;
  const continuation = pgnContinuation(selected);
  const replayed = parsePgnGames(`[FEN "${positionFen(selected.position)}"]\n${continuation} *`)[0]!;
  assert.equal(replayed.root.children.length, 2);
  assert.equal(pgnContinuation(replayed.root), continuation);
});

test('moves are checked by the rules engine', () => {
  const prefix = '[FEN "7k/8/8/8/8/8/3N3N/K7 w - - 0 1"]\n';
  assert.throws(() => parsePgnGames(prefix + '1.Nf3 *'), /ambiguous/);
  assert.equal(lastNode(prefix + '1.Ndf3 *').position.board[7]![3], '');
  assert.equal(lastNode(prefix + '1.Nhf3 *').position.board[6]![7], '');
  assert.throws(() => parsePgnGames('[FEN "k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 1"]\n1.exd6 *'), /Illegal/);
  assert.throws(() => parsePgnGames('[FEN "4kr2/8/8/8/8/8/8/4K2R w K - 0 1"]\n1.O-O *'), /Illegal/);
});

test('input size and variation nesting are bounded', () => {
  assert.throws(() => parsePgnGames(' '.repeat(2_000_001)), { message: 'PGN input exceeds 2 million characters.' });
  assert.throws(() => parsePgnGames('1.e4 ' + '(1.d4 '.repeat(33) + ')'.repeat(33) + '*'), /nested/);
});

test('each malformed game names its exact problem', () => {
  const cases: Array<[string, string]> = [
    ['[Result "2-0"] 1.e4 *', 'Invalid PGN Result header.'],
    ['[White "A"] [White "B"] 1.e4 *', 'Duplicate PGN header: White'],
    ['1.e4 {a {b} *', 'Malformed PGN comment.'],
    ['1.e4 $256 *', 'PGN annotation numbers must be between 0 and 255.'],
    ['$1 1.e4 *', 'An annotation requires a move.'],
    ['!! 1.e4 *', 'An annotation requires a move.'],
    ['(1.e4) *', 'Invalid or excessively nested PGN variation.'],
    ['1.e4 e5 (1...c5 1-0)', 'A game result cannot end inside a variation.'],
    ['1.e4 $x *', 'Unexpected PGN character at 6.'],
    ['1.e4 e5 2.Ke2# *', 'Incorrect check indication: Ke2#'],
    ['; only a comment', 'No PGN games found.'],
    ['[SetUp "1"] 1.e4 *', 'SetUp requires a FEN header.'],
    ['[Variant "Atomic"] 1.e4 *', 'Only standard chess PGN games are supported.'],
  ];
  for (const [text, message] of cases) assert.throws(() => parsePgnGames(text), { message }, text);
});

test('malformed input never yields a partial game', () => {
  for (const text of ['', 'garbage', '1.e4 e5 2.Bh6 *', '1.e4+ *', '1.e4 (1.d4 *', '1.e4 ) *', '1.e4 () *', '[White "A]', '[Result "1-0"] 1.e4 0-1', '1.e4 1-0 1.d4 bad'])
    assert.throws(() => parsePgnGames(text), Error, text);
});

test('a byte order mark, queenside castling and dotted move numbers are accepted', () => {
  const node = lastNode('\uFEFF1.d4 d5 2.Nc3 Nc6 3.Bf4 Bf5 4.Qd2 Qd7 5.O-O-O 5...O-O-O *');
  assert.equal(node.san, 'O-O-O');
  assert.equal(node.parent!.san, 'O-O-O');
});
