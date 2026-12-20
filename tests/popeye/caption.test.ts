import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  compositionCaption,
  compositionCaptionLayout,
  compositionSummary,
  pieceCount,
} from '../../src/popeye/composition-caption.ts';
import { compositionSymbolSVG, isCompositionSymbol, isTurnSymmetric } from '../../src/popeye/composition-symbols.ts';

const PROBLEM = [
  'BeginProblem',
  'Author Ann Composer',
  'Origin Probleemblad 2026',
  'Pieces White Kc1 Qd1 Ge4 Gf3 Black Ka8 Gd2 Neutral Gh1',
  'Condition Circe',
  'Condition Madrasi',
  'Stipulation h#3',
  'Zero Move e4 e3',
  'Twin Exchange c1 d1',
  'EndProblem',
].join('\n');

describe('composition caption', () => {
  test('the summary gives credits, goal, piece count, conditions and twins', () => {
    assert.deepEqual(compositionSummary(PROBLEM), {
      credits: ['Ann Composer', 'Probleemblad 2026'],
      stipulation: 'h#3',
      count: '(4+2+1)',
      conditions: ['Circe', 'Madrasi'],
      twins: ['Zero position: Move e4 e3', 'Twin: Exchange c1 d1'],
      remarks: [],
    });
    assert.equal(compositionSummary('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), null);
  });

  test('one walk takes one line however many colours use it', () => {
    assert.deepEqual(compositionCaption(PROBLEM), [
      'Ann Composer',
      'Probleemblad 2026',
      'h#3 (4+2+1)',
      'Circe, Madrasi',
      'Zero position: Move e4 e3',
      'Twin: Exchange c1 d1',
      'Grasshopper (G): e4, f3; Black d2; Neutral h1',
    ]);
  });

  test('the layout scales with the board and wraps at 54 characters', () => {
    const layout = compositionCaptionLayout(PROBLEM, 800);
    assert.deepEqual(layout.lines, compositionCaption(PROBLEM));
    assert.equal(layout.fontSize, 26);
    assert.equal(layout.padding, 20);
    assert.equal(layout.height, Math.ceil(7 * 26 * 1.35 + 40));
    const long = PROBLEM.replace('Author Ann Composer', `Author ${'word '.repeat(20).trim()}`);
    assert.ok(compositionCaptionLayout(long, 800).lines.every((line) => line.length <= 54));
    const unbroken = PROBLEM.replace('Author Ann Composer', `Author ${'x'.repeat(120)}`);
    assert.deepEqual(compositionCaptionLayout(unbroken, 800).lines.slice(0, 3), ['x'.repeat(54), 'x'.repeat(54), 'x'.repeat(12)]);
    assert.deepEqual(compositionCaptionLayout('8/8/8/8/8/8/8/8', 800), { lines: [], fontSize: 26, lineHeight: 26 * 1.35, padding: 20, height: 0 });
  });

  test('piece counts follow white, black and neutral order', () => {
    assert.equal(pieceCount([['K', 'k', 'nQ', '', 'P', 'b@G', '', '']]), '(2+2+1)');
    assert.equal(pieceCount([['K', 'k']]), '(1+1)');
  });
});

describe('composition symbols', () => {
  test('only the six geometric codes are symbols', () => {
    assert.deepEqual(['C', 'X', 'S', 'T', 'A', 'D', 'G', 'c', ''].map(isCompositionSymbol), [true, true, true, true, true, true, false, false, false]);
  });

  test('triangles and asterisks are the only shapes whose quarter turns differ', () => {
    assert.deepEqual(['C', 'X', 'S', 'T', 'A', 'D', 'G'].map(isTurnSymmetric), [true, true, true, false, false, true, false]);
  });

  test('colour selects the fill and rotation wraps the shape', () => {
    assert.match(compositionSymbolSVG('C', 'w'), /<g fill="white"/);
    assert.match(compositionSymbolSVG('C', 'b'), /<g fill="black"/);
    assert.match(compositionSymbolSVG('C', 'n'), /<linearGradient id="symbol-fill">.*fill="url\(#symbol-fill\)"/);
    assert.doesNotMatch(compositionSymbolSVG('T', 'w'), /rotate/);
    assert.match(compositionSymbolSVG('T', 'w', 90), /<g transform="rotate\(90 22\.5 22\.5\)">/);
    assert.equal((compositionSymbolSVG('D', 'w').match(/<circle/g) ?? []).length, 4);
    assert.equal((compositionSymbolSVG('C', 'w').match(/<circle/g) ?? []).length, 2);
  });
});
