import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fairyDiagramPieces } from '../../src/latex/fairy.ts';
import { standInBoard, standInCell, standInGlyphs } from '../../src/latex/stand-ins.ts';
import { namedCell } from '../../src/fairy/cells.ts';
import { fairyCode } from '../../src/fairy/pieces.ts';

const GLYPH = /^[KQRBNP](?:90|180|270)$/;

test('each glyphless walk receives its own turned orthodox glyph', () => {
  const glyphs = standInGlyphs([namedCell('w', 'NA'), namedCell('b', 'NA'), namedCell('w', 'BI')]);
  assert.deepEqual([...glyphs.keys()], ['BI', 'NA']);
  assert.match(glyphs.get('BI')!, GLYPH);
  assert.match(glyphs.get('NA')!, GLYPH);
  assert.notEqual(glyphs.get('BI'), glyphs.get('NA'));
});

test('a remembered glyph is kept unless the board already uses it', () => {
  const remembered = new Map([['NA', 'R90']]);
  assert.equal(standInGlyphs([namedCell('w', 'NA')], remembered).get('NA'), 'R90');
  const taken = standInGlyphs([namedCell('w', 'NA'), fairyCode('w', 'R', 90)], remembered).get('NA');
  assert.match(taken!, GLYPH);
  assert.notEqual(taken, 'R90');
});

test('a stand-in keeps the piece colour and leaves other cells alone', () => {
  const glyphs = new Map([['NA', 'R90']]);
  assert.equal(standInCell(namedCell('b', 'NA'), glyphs), fairyCode('b', 'R', 90));
  assert.equal(standInCell('Q', glyphs), 'Q');
  assert.equal(standInCell(namedCell('w', 'BI'), glyphs), namedCell('w', 'BI'));
});

test('a board is converted cell by cell with remembered glyphs', () => {
  const board = Array.from({ length: 8 }, () => Array<string>(8).fill(''));
  board[0]![0] = namedCell('n', 'NA');
  board[7]![7] = 'K';
  const converted = standInBoard(board, new Map([['NA', 'B270']]));
  assert.equal(converted[0]![0], fairyCode('n', 'B', 270));
  assert.equal(converted[7]![7], 'K');
  assert.equal(converted.flat().filter(Boolean).length, 2);
});

test('composition markers are drawn as field text, never as diagram pieces', () => {
  const latex = fairyDiagramPieces('AD6/8/8/8/8/8/8/8');
  assert.doesNotMatch(latex, /\\pieces/);
  assert.match(latex, /^\\fieldtext\{/);
  assert.match(latex, /\\endgroup\}a8, .*\\endgroup\}b8\}/);
  assert.equal((latex.match(/\\begin\{picture\}/g) ?? []).length, 2);
  assert.match(fairyDiagramPieces('ADKk4/8/8/8/8/8/8/8'), /^\\pieces\[1\+1\+0\]\{wKc8, sKd8\}\n\\fieldtext\{/);
  assert.notEqual(fairyDiagramPieces('A7/8/8/8/8/8/8/8'), fairyDiagramPieces('D7/8/8/8/8/8/8/8'));
});
