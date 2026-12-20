import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { STARTING_FEN } from '../../src/core/constants.ts';
import { fairyDiagramPieces, generatePositionLatex } from '../../src/latex/fairy.ts';
import { emptyBoard } from '../../src/popeye/document/board.ts';

describe('fairy LaTeX', () => {
  const emptyBoard = () =>
    Array.from({ length: 8 }, () => Array<string>(8).fill(''));

  const FFEN = '-B7/1*1B6/2-*2r5/3*3q4/8/8/8/8 b - - 12 34';


  test('uses documented German piece names, neutral counts and R/U/L turns', () => {
    assert.equal(
      fairyDiagramPieces(FFEN),
      '\\pieces[1+1+2]{nLa8, wLRb7, nTUc6, sDLd5}'
    );
  });

  test('preserves fairy pieces in the diagram package, with metadata and mixed standard positions', () => {
    const code = generatePositionLatex({
      latexPackage: 'diagram',
      mode: 'snippet',
      positions: [{ fen: FFEN, author: 'Example' }, { fen: STARTING_FEN }]
    });
    assert.match(code, /\\pieces\[1\+1\+2\]/);
    assert.match(code, /\\author\{Example, \}/);
    assert.match(code, /\\fen\[16\+16\]/);
    assert.doesNotMatch(code, /\\fen\[[^\]]*\]\{[^}]*\*/);
  });

  test('refuses packages that cannot represent the selected fairy glyphs', () => {
    assert.throws(
      () =>
        generatePositionLatex({
          latexPackage: 'skak',
          positions: [{ fen: FFEN }]
        }),
      /require.*diagram/
    );
  });

    const SOURCE = `BeginProblem
  Author A. Composer
  Stipulation h#2
  Condition Circe
  Pieces White Ke1 Ge4
  Pieces Black Ke8 Ne5
  Pieces Neutral PAa4
  EndProblem`;


  test('LaTeX remark adds only what the diagram fields do not already print', () => {
    const output = generatePositionLatex({
      positions: [{ fen: SOURCE, condition: 'Circe', stipulation: 'h#2' }],
      latexPackage: 'diagram'
    });
    assert.equal((output.match(/Circe/g) ?? []).length, 1);
    assert.match(output, /\\condition\{Circe\}/);
    assert.doesNotMatch(output, /\\remark\{[^}]*h\\#2/);
    assert.match(output, /\\remark\{[^}]*Grasshopper \(G\): e4/);
  });
});
