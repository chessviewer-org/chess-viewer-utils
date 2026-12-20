import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { STARTING_FEN } from '../../src/core/constants.ts';
import { validateFEN } from '../../src/fairy/position.ts';
import { buildAnalysisInput } from '../../src/popeye/solver/input.ts';
import { analysisProblemError, decodePreviewMove, solutionLines } from '../../src/popeye/solver/output.ts';
import { DEFAULT_ANALYSIS_SETTINGS } from '../../src/popeye/solver/settings.ts';
import { type Move } from '../../src/rules/chess-position.ts';

describe('Popeye solver input and output', () => {
  const neutral = '7k/5K2/6Q1/8/8/8/-P7/8 w - - 0 1';

  test('ordinary editor cells and neutral units produce real Popeye declarations', () => {
    const standard = buildAnalysisInput(
      STARTING_FEN,
      '#2',
      DEFAULT_ANALYSIS_SETTINGS
    );
    assert.match(standard, /Pieces White.*Ke1/);
    assert.match(standard, /Sb1/);
    const input = buildAnalysisInput(neutral, '#1', DEFAULT_ANALYSIS_SETTINGS);
    assert.match(input, /Pieces Neutral Pa2/);
    assert.match(input, /MaxSolutions 3 Variation/);
    assert.doesNotMatch(input, /MaxTime/);
  });

  test('diagram rotations are never silently solved as orthodox pieces', () => {
    assert.throws(
      () =>
        buildAnalysisInput(
          '7k/5K2/6*2Q1/8/8/8/8/8 w - - 0 1',
          '#1',
          DEFAULT_ANALYSIS_SETTINGS
        ),
      /named fairy pieces/
    );
  });

  test('refuses to send asterisk and dame to Popeye as either FFEN or diagram remarks', () => {
    for (const [rank, marker] of [
      ['A7', 'wA'],
      ['-D7', 'nD']
    ]) {
      for (const source of [
        `7k/5K2/6Q1/${rank}/8/8/8/8 w - - 0 1`,
        `BeginProblem\nPieces White Kf7 Qg6 Black Kh8\nRemark ChessViewerSymbols a5=${marker}\nEndProblem`
      ]) {
        assert.equal(validateFEN(source), true, source);
        assert.throws(
          () => buildAnalysisInput(source, '#1', DEFAULT_ANALYSIS_SETTINGS),
          /markers do not define movement rules/,
          source
        );
      }
    }
  });

  test('named fairy conditions and structured stipulations survive engine input', () => {
    const original =
      'BeginProblem\nSStipulation h#2\nCondition Circe\nPieces White Kf7 Gg6\nPieces Black Kh8\nOption NoCastling h1\nEndProblem';
    const input = buildAnalysisInput(original, 'h#3', {
      ...DEFAULT_ANALYSIS_SETTINGS,
      threats: false
    });
    assert.match(input, /sstipulation h#3/i);
    assert.match(input, /condition Circe/i);
    assert.match(input, /Gg6/);
    assert.match(input, /NoCastling h1/);
    assert.match(input, /NoThreat/);
    assert.equal((input.match(/sstipulation/gi) ?? []).length, 1);
  });

  test('ordinary FEN castling and en passant rights are carried into Popeye', () => {
    const input = buildAnalysisInput(
      '7k/8/8/8/8/8/8/K7 b Kq e3 0 1',
      '#2',
      DEFAULT_ANALYSIS_SETTINGS
    );
    assert.match(input, /NoCastling a1h8/);
    assert.match(input, /EnPassant e2e3e4/);
    assert.doesNotMatch(input, /NoCastling[^\n]*h1/);
  });

  test('invalid positions and multiline stipulations are rejected before starting an engine', () => {
    assert.throws(
      () => buildAnalysisInput('bad input', '#2', DEFAULT_ANALYSIS_SETTINGS),
      /valid position/
    );
    assert.throws(
      () =>
        buildAnalysisInput(
          neutral,
          '#1\nEndProblem',
          DEFAULT_ANALYSIS_SETTINGS
        ),
      /one line/
    );
  });

  test('defensive continuations stay under their key instead of counting as separate solutions', () => {
    const parsed = solutionLines(
      'Popeye WASM-32Bit v4.103\n   1.Qg6-h5 !\n      1...Kh8-g8\n         2.Qh5-g6 #\n   1.Qg6-g7 # !\nPartial solution Time = 0.018 s'
    );
    assert.equal(parsed.length, 2);
    assert.deepEqual(
      parsed[0]?.variations.map((variation) => variation.text.trimStart()),
      ['1...Kh8-g8', '2.Qh5-g6 #']
    );
    assert.equal(parsed[1]?.variations.length, 0);
    assert.equal(
      analysisProblemError('both sides need a king\nsolution finished.'),
      'both sides need a king'
    );
    assert.equal(
      analysisProblemError('solution finished. Time = 0.1 s'),
      undefined
    );
  });

  test('malformed engine snapshots cannot replace the displayed board', () => {
    for (const value of [
      null,
      {},
      { text: 'Qh5', board: 'wQ;' },
      { text: 2, board: ';'.repeat(64) },
      { text: 'Qh5', board: 'xQ;' + ';'.repeat(63) }
    ]) {
      assert.equal(decodePreviewMove(value), null);
    }
  });

  test('engine controls and the starting board precede all twin transformations', () => {
    const input = buildAnalysisInput(
      'BeginProblem\nStipulation #1\nPieces White Kf7 Qg6\nPieces Black Kh8\nTwin Move g6 h6\nEndProblem',
      '#1',
      DEFAULT_ANALYSIS_SETTINGS
    );
    assert.ok(
      input.indexOf('NoBoard MaxSolutions 3') < input.indexOf('twin Move')
    );
    assert.ok(input.indexOf('Pieces Black Kh8') < input.indexOf('twin Move'));
  });
});
