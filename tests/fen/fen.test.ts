import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BOARD_THEMES } from '../../src/core/constants.ts';
import { isValidHexColor } from '../../src/core/validation.ts';
import { FENParseError, boardToFEN, createEmptyBoard, describeBoardPosition, getFENValidationError, isBoardEmpty, parseFEN, pieceToName, validateFEN, validateFENDetailed } from '../../src/fen/notation.ts';
import { buildFENRecord, fenPlacementField, normalizeFEN, parseFENRecord, toggleActiveColor } from '../../src/fen/record.ts';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const START_POS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

test('parseFEN: starting position', () => {
  const b = parseFEN(START_FEN);
  assert.equal(b.length, 8);
  assert.equal(b[0]?.length, 8);
  assert.equal(b[0]?.[0], 'r');
  assert.equal(b[0]?.[4], 'k');
  assert.equal(b[7]?.[4], 'K');
});

test('parseFEN: piece-placement-only FEN', () => {
  const b = parseFEN(START_POS);
  assert.equal(b[1]?.[0], 'p');
  assert.equal(b[6]?.[0], 'P');
});

test('parseFEN: empty squares filled with empty string', () => {
  const b = parseFEN(START_FEN);
  assert.equal(b[2]?.[0], '');
  assert.equal(b[3]?.[3], '');
});

test('parseFEN: throws FENParseError on bad input', () => {
  assert.throws(() => parseFEN('bad'), FENParseError);
  assert.throws(() => parseFEN(''), FENParseError);
  assert.throws(() => parseFEN('8/8/8/8/8/8/8/9'), FENParseError);
  assert.throws(() => parseFEN('8/8/8/8/8/8/8'), FENParseError);
});

test('validateFEN: valid', () => {
  assert.equal(validateFEN(START_FEN), true);
  assert.equal(validateFEN(START_POS), true);
});

test('validateFEN: invalid', () => {
  assert.equal(validateFEN(''), false);
  assert.equal(validateFEN('bad-fen'), false);
});

test('getFENValidationError: empty on valid', () => {
  assert.equal(getFENValidationError(START_FEN), '');
});

test('getFENValidationError: returns message for invalid char', () => {
  const err = getFENValidationError('rnbXkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
  assert.ok(err.length > 0);
});

test('validateFENDetailed: full FEN valid', () => {
  const r = validateFENDetailed(START_FEN);
  assert.equal(r.isValid, true);
  assert.equal(r.errorMessage, null);
});

test('validateFENDetailed: 6-part requirement', () => {
  const r = validateFENDetailed(START_POS);
  assert.equal(r.isValid, false);
  assert.ok(r.errorMessage?.includes('6 parts'));
});

test('validateFENDetailed: invalid active color', () => {
  assert.equal(validateFENDetailed('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR x KQkq - 0 1').isValid, false);
});

test('validateFENDetailed: invalid en passant', () => {
  assert.equal(validateFENDetailed('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq z5 0 1').isValid, false);
});

test('boardToFEN: round-trip', () => {
  assert.equal(boardToFEN(parseFEN(START_FEN)), START_POS);
});

test('createEmptyBoard', () => {
  const b = createEmptyBoard();
  assert.equal(b.length, 8);
  assert.ok(b.every(r => r.every(c => c === '')));
});

test('isBoardEmpty', () => {
  assert.equal(isBoardEmpty(createEmptyBoard()), true);
  assert.equal(isBoardEmpty(parseFEN(START_FEN)), false);
});

test('describeBoardPosition: has white/black sections', () => {
  const desc = describeBoardPosition(parseFEN(START_FEN));
  assert.ok(desc.includes('White:'));
  assert.ok(desc.includes('Black:'));
});

test('describeBoardPosition: empty board', () => {
  assert.equal(describeBoardPosition(createEmptyBoard()), 'Empty board');
});

test('pieceToName', () => {
  assert.equal(pieceToName('K'), 'white king');
  assert.equal(pieceToName('k'), 'black king');
  assert.equal(pieceToName('P'), 'white pawn');
  assert.equal(pieceToName('?'), '?');
});

test('BOARD_THEMES: each has name/light/dark', () => {
  for (const [id, theme] of Object.entries(BOARD_THEMES)) {
    assert.ok(theme.name.length > 0, `${id} missing name`);
    assert.ok(isValidHexColor(theme.light), `${id} light not hex`);
    assert.ok(isValidHexColor(theme.dark), `${id} dark not hex`);
  }
});

test('parseFENRecord: full starting record', () => {
  const r = parseFENRecord(START_FEN);
  assert.equal(r.activeColor, 'w');
  assert.equal(r.castling, 'KQkq');
  assert.equal(r.enPassant, '-');
  assert.equal(r.halfmove, 0);
  assert.equal(r.fullmove, 1);
  assert.equal(r.board[0]?.[0], 'r');
});

test('parseFENRecord: defaults for placement-only string', () => {
  const r = parseFENRecord(START_POS);
  assert.equal(r.activeColor, 'w');
  assert.equal(r.castling, '-');
  assert.equal(r.enPassant, '-');
  assert.equal(r.halfmove, 0);
  assert.equal(r.fullmove, 1);
});

test('parseFENRecord: parses en passant and clocks', () => {
  const r = parseFENRecord('rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 5 12');
  assert.equal(r.activeColor, 'b');
  assert.equal(r.enPassant, 'e3');
  assert.equal(r.halfmove, 5);
  assert.equal(r.fullmove, 12);
});

test('parseFENRecord: rejects bad active color', () => {
  assert.throws(() => parseFENRecord('8/8/8/8/8/8/8/8 x - - 0 1'), FENParseError);
});

test('parseFENRecord: rejects duplicate castling rights', () => {
  assert.throws(() => parseFENRecord('8/8/8/8/8/8/8/8 w KK - 0 1'), FENParseError);
});

test('parseFENRecord: rejects bad en passant square', () => {
  assert.throws(() => parseFENRecord('8/8/8/8/8/8/8/8 w - e4 0 1'), FENParseError);
});

test('parseFENRecord: rejects fullmove zero', () => {
  assert.throws(() => parseFENRecord('8/8/8/8/8/8/8/8 w - - 0 0'), FENParseError);
});

test('buildFENRecord: round-trips a parsed record', () => {
  const fen = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 5 12';
  assert.equal(buildFENRecord(parseFENRecord(fen)), fen);
});

test('buildFENRecord: applies defaults for partial input', () => {
  const board = parseFEN(START_POS);
  assert.equal(buildFENRecord({ board }), `${START_POS} w - - 0 1`);
});

test('toggleActiveColor: flips side to move without mutation', () => {
  const r = parseFENRecord(START_FEN);
  const flipped = toggleActiveColor(r);
  assert.equal(flipped.activeColor, 'b');
  assert.equal(r.activeColor, 'w');
});

test('fenPlacementField: extracts board field', () => {
  assert.equal(fenPlacementField(START_FEN), START_POS);
  assert.equal(fenPlacementField(START_POS), START_POS);
});

test('normalizeFEN: completes a placement-only string', () => {
  assert.equal(normalizeFEN(START_POS), `${START_POS} w - - 0 1`);
  assert.equal(normalizeFEN(START_FEN), START_FEN);
});
