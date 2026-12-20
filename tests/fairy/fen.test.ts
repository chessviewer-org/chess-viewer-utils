import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { MAX_FEN_LENGTH, STARTING_FEN } from '../../src/index.ts';
import { baseCells, boardToFEN, cellName, positionPieceCounts, symbolCell } from '../../src/fairy/board-cells.ts';
import { fairyDiscSVG, fairyLetterSVG, namedCell, parseNamedCell } from '../../src/fairy/cells.ts';
import { FAIRY_COLORS, FAIRY_PIECE_TYPES, FAIRY_ROTATIONS } from '../../src/fairy/pieces.ts';
import { isFairyFEN, MAX_FFEN_LENGTH, MAX_POSITION_LENGTH, normalizePositionFEN, parseFEN, validateFEN, validateFENDetailed } from '../../src/fairy/position.ts';

describe('Fairy FEN', () => {
  const emptyBoard = () =>
    Array.from({ length: 8 }, () => Array<string>(8).fill(''));

  const FFEN = '-B7/1*1B6/2-*2r5/3*3q4/8/8/8/8 b - - 12 34';

  describe('Fairy FEN (Joost de Heer syntax)', () => {
    test('implements the published neutral and clockwise rotation examples', () => {
      const board = parseFEN(FFEN);
      assert.equal(board[0]?.[0], 'nB');
      assert.equal(board[1]?.[1], 'wB90');
      assert.equal(board[2]?.[2], 'nR180');
      assert.equal(board[3]?.[3], 'bQ270');
      assert.equal(
        `${boardToFEN(board)} b - - 12 34`,
        '-B7/1*1B6/2-*2R5/3*3q4/8/8/8/8 b - - 12 34'
      );
    });

    test('all 108 distinct palette glyphs round trip, including geometric markers', () => {
      const glyphs = new Set(
        FAIRY_COLORS.flatMap((color) =>
          FAIRY_PIECE_TYPES.flatMap((type) =>
            FAIRY_ROTATIONS.map((rotation) => symbolCell(color, type, rotation))
          )
        )
      );
      assert.equal(glyphs.size, 108);
      for (const variant of glyphs) {
        const board = emptyBoard();
        board[4]![3] = variant;
        const placement = boardToFEN(board);
        const decoded = parseFEN(placement);
        assert.equal(decoded[4]?.[3], variant, placement);
        assert.equal(boardToFEN(decoded), placement, variant);
        assert.equal(validateFEN(`${placement} w - - 0 1`), true, variant);
      }
    });

    test('turned circles, crosses and squares read as upright markers', () => {
      const board = parseFEN('*1C*2x-*3S*1T4/8/8/8/8/8/8/8 w - - 0 1');
      assert.deepEqual(board[0]!.slice(0, 4), ['wC', 'bX', 'nS', 'wT90']);
    });

    test('accepts published composition examples without inventing piece codes', () => {
      // G161, Petko Petkov, feenschach 1993; Janko's FFEN specification.
      const published =
        '4n3/1-*2q2b-qp-*2n/4p-*2qp1/2*2q1pkp-r/4pP*2q1/1p2P2p/1-*2q6/*2q2KB3';
      assert.equal(validateFEN(published), true);
      assert.deepEqual(
        parseFEN(boardToFEN(parseFEN(published))),
        parseFEN(published)
      );
    });

    test('neutral letter case is insignificant, and zero turns are canonicalised', () => {
      assert.deepEqual(
        parseFEN('-q7/8/8/8/8/8/8/8'),
        parseFEN('-Q7/8/8/8/8/8/8/8')
      );
      assert.equal(
        boardToFEN(parseFEN('*0Q7/8/8/8/8/8/8/8')),
        'Q7/8/8/8/8/8/8/8'
      );
    });

    test('uses published FFEN C/X/S/T marker codes, preserving colour and turns', () => {
      const fen = 'CxSt4/8/8/8/8/8/8/8 b - - 12 34';
      assert.equal(isFairyFEN(fen), true);
      assert.equal(validateFEN(fen), true);
      assert.deepEqual(parseFEN(fen)[0], [
        'wC',
        'bX',
        'wS',
        'bT',
        '',
        '',
        '',
        ''
      ]);
      assert.equal(normalizePositionFEN(fen), fen);
      assert.equal(
        normalizePositionFEN('-*0c7/8/8/8/8/8/8/8'),
        '-C7/8/8/8/8/8/8/8 w - - 0 1'
      );
    });

    test('recognises the FEN Tool asterisk and dame in each colour without counting them as chessmen', () => {
      const fen = 'Aa-aDd-dKk/8/8/8/8/8/8/8 b - - 12 34';
      const board = parseFEN(fen);
      assert.equal(isFairyFEN(fen), true);
      assert.equal(validateFEN(fen), true);
      assert.deepEqual(board[0], [
        'wA',
        'bA',
        'nA',
        'wD',
        'bD',
        'nD',
        'K',
        'k'
      ]);
      assert.deepEqual(positionPieceCounts(board), {
        white: 1,
        black: 1,
        neutral: 0
      });
      assert.equal(boardToFEN(baseCells(board)), '6Kk/8/8/8/8/8/8/8');
      assert.equal(
        normalizePositionFEN(fen),
        'Aa-ADd-DKk/8/8/8/8/8/8/8 b - - 12 34'
      );
      assert.equal(cellName(board[0][0]!), 'white asterisk');
      assert.equal(cellName(board[0][4]!), 'black dame');
      const turned = '*1A*2a-*3a*1D*2d-*3d2/8/8/8/8/8/8/8';
      assert.equal(
        normalizePositionFEN(turned),
        '*1A*2a-*3ADd-D2/8/8/8/8/8/8/8 w - - 0 1'
      );
    });

    test('accepts a full FFEN board at the length limit and rejects an extra character', () => {
      const placement = Array(8).fill('-*3A'.repeat(8)).join('/');
      const fen = `${placement} w - - 1234567 1234567`;
      assert.equal(fen.length, MAX_FFEN_LENGTH);
      assert.equal(validateFEN(fen), true);
      const board = parseFEN(fen);
      assert.deepEqual(
        board,
        Array.from({ length: 8 }, () => Array(8).fill('nA270'))
      );
      assert.equal(boardToFEN(board), placement);
      assert.equal(validateFENDetailed(`${fen}0`).isValid, false);
      assert.throws(() => parseFEN(`${fen}0`), /too long/);
    });

    test('rejects truncated prefixes, invalid rotations, overflow and unsupported shapes', () => {
      for (const rank of [
        '-',
        '*',
        '*Q7',
        '*4Q7',
        '*90Q7',
        '--Q7',
        '*2-Q7',
        '-*2',
        '-Q8',
        '-Q6',
        '-Z7',
        'nQ7',
        '*4A7',
        '*90d7',
        '--D7',
        'A8',
        'D6'
      ]) {
        const fen = `${rank}/8/8/8/8/8/8/8 w - - 0 1`;
        assert.equal(validateFEN(fen), false, fen);
        assert.ok(validateFENDetailed(fen).errorMessage, fen);
      }
    });

    test('validates the metadata instead of accepting arbitrary trailing fields', () => {
      for (const metadata of [
        'x - - 0 1',
        'w KK - 0 1',
        'w - a4 0 1',
        'w - - -1 1',
        'w - - 0 0',
        'w -',
        'w - - 0 1 extra'
      ]) {
        assert.equal(
          validateFEN(`-Q7/8/8/8/8/8/8/8 ${metadata}`),
          false,
          metadata
        );
      }
      assert.equal(
        normalizePositionFEN(' -q7/8/8/8/8/8/8/8 '),
        '-Q7/8/8/8/8/8/8/8 w - - 0 1'
      );
    });

    test('accepts a full neutral rotated board while preserving the standard length limit', () => {
      const placement = Array(8).fill('-*3Q'.repeat(8)).join('/');
      const fen = `${placement} w - - 0 1`;
      assert.ok(
        fen.length > MAX_FEN_LENGTH && fen.length <= MAX_POSITION_LENGTH
      );
      assert.equal(validateFEN(fen), true);
      assert.equal(boardToFEN(parseFEN(fen)), placement);
      assert.equal(
        validateFEN(`${fen}${' '.repeat(MAX_POSITION_LENGTH)}`),
        false
      );
      assert.equal(
        validateFEN(`${STARTING_FEN}${' '.repeat(MAX_FEN_LENGTH)}`),
        false
      );
    });

    test('standard positions remain standard FEN, and metadata hyphens do not select fairy mode', () => {
      assert.equal(isFairyFEN(STARTING_FEN), false);
      assert.equal(validateFEN(STARTING_FEN), true);
      assert.equal(normalizePositionFEN(STARTING_FEN), STARTING_FEN);
      assert.equal(isFairyFEN(FFEN), true);
    });
  });
});

describe('fairy cell codes', () => {
  test('orthodox walks without attributes use plain board letters', () => {
    assert.deepEqual(
      [
        namedCell('w', 's'),
        namedCell('b', 'S'),
        namedCell('n', 'Q'),
        namedCell('w', 'G')
      ],
      ['N', 'n', 'nQ', 'w@G']
    );
    assert.equal(namedCell('b', 'g', ['royal', 'Royal']), 'b@G~Royal');
    assert.throws(
      () => namedCell('w', 'ZZ'),
      /^Error: Unknown Popeye piece code: ZZ\.$/
    );
    assert.throws(
      () => namedCell('w', 'G', ['Shiny']),
      /^Error: Unknown piece attribute: Shiny\.$/
    );
  });

  test('only well-formed named cells are parsed', () => {
    for (const cell of ['K', 'w@ZZ', 'w@G~Shiny', 'w@g', 'x@G'])
      assert.equal(parseNamedCell(cell), null, cell);
    assert.equal(parseNamedCell('n@G')?.definition.name, 'Grasshopper');
  });

  test('letter and disc glyphs size one and two characters and refuse others', () => {
    const neutral = fairyLetterSVG('n', 'AB');
    assert.match(neutral, /<defs><linearGradient id="neutral-letter-fill"/);
    assert.match(neutral, /font-size="17"/);
    assert.doesNotMatch(fairyLetterSVG('w', 'A'), /<defs>/);
    assert.match(fairyLetterSVG('b', 'A'), /font-size="20"/);
    assert.match(fairyDiscSVG('b', 'X'), /fill="black"/);
    assert.match(fairyDiscSVG('w', 'X'), /fill="white"/);
    assert.match(fairyDiscSVG('n', 'X'), /url\(#neutral-disc\)/);
    assert.throws(
      () => fairyLetterSVG('w', 'abc'),
      /^Error: Invalid fairy symbol\.$/
    );
  });
});
