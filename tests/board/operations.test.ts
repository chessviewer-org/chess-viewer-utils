import assert from 'node:assert/strict';
import { test } from 'node:test';

import { applyDragMove, applyDragRemove, applyPaletteDrop, pointToSquare, resolveClick, squareToPoint } from '../../src/board/interaction.ts';
import { cloneBoard, countPieces, findKing, flipBoard, getPieceAt, hasBothKings, listPieces, materialBalance, movePiece, removePieceAt, setPieceAt } from '../../src/board/operations.ts';
import { getCoordinateParams, getSquareBounds, indicesToSquare, isLightSquare, squareToIndices } from '../../src/core/coordinates.ts';
import { createEmptyBoard, parseFEN } from '../../src/fen/notation.ts';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const START_POS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

test('getCoordinateParams: minimum font size', () => {
  const p = getCoordinateParams(400);
  assert.ok(p.fontSize >= 10);
  assert.ok(p.borderSize >= 18);
});

test('getSquareBounds: correct position', () => {
  const b = getSquareBounds(0, 0, 50);
  assert.equal(b.x, 0);
  assert.equal(b.y, 0);
  assert.equal(b.width, 50);
  assert.equal(b.height, 50);
  assert.equal(b.centerX, 25);
  assert.equal(b.centerY, 25);
});

test('getSquareBounds: with offset', () => {
  const b = getSquareBounds(1, 2, 50, 10, 20);
  assert.equal(b.x, 10 + 2 * 50);
  assert.equal(b.y, 20 + 1 * 50);
});

test('isLightSquare: a1 is dark (row7,col0)', () => {
  assert.equal(isLightSquare(7, 0), false);
  assert.equal(isLightSquare(0, 0), true);
});

test('squareToIndices: e4', () => {
  const r = squareToIndices('e4');
  assert.deepEqual(r, [4, 4]);
});

test('squareToIndices: a8', () => {
  assert.deepEqual(squareToIndices('a8'), [0, 0]);
});

test('squareToIndices: h1', () => {
  assert.deepEqual(squareToIndices('h1'), [7, 7]);
});

test('squareToIndices: invalid returns null', () => {
  assert.equal(squareToIndices('z9'), null);
  assert.equal(squareToIndices(''), null);
});

test('indicesToSquare: round-trip', () => {
  assert.equal(indicesToSquare(4, 4), 'e4');
  assert.equal(indicesToSquare(0, 0), 'a8');
  assert.equal(indicesToSquare(7, 7), 'h1');
});

test('cloneBoard: independent copy', () => {
  const b = parseFEN(START_POS);
  const copy = cloneBoard(b);
  copy[0]![0] = '';
  assert.equal(b[0]?.[0], 'r');
});

test('getPieceAt: algebraic and indices', () => {
  const b = parseFEN(START_POS);
  assert.equal(getPieceAt(b, 'a8'), 'r');
  assert.equal(getPieceAt(b, [0, 0]), 'r');
  assert.equal(getPieceAt(b, 'e4'), '');
  assert.equal(getPieceAt(b, 'z9'), null);
});

test('setPieceAt: places piece without mutation', () => {
  const b = createEmptyBoard();
  const next = setPieceAt(b, 'e4', 'Q');
  assert.equal(getPieceAt(next, 'e4'), 'Q');
  assert.equal(getPieceAt(b, 'e4'), '');
});

test('removePieceAt: clears a square', () => {
  const b = parseFEN(START_POS);
  const next = removePieceAt(b, 'a8');
  assert.equal(getPieceAt(next, 'a8'), '');
});

test('movePiece: relocates a piece', () => {
  const b = parseFEN(START_POS);
  const next = movePiece(b, 'b1', 'c3');
  assert.equal(getPieceAt(next, 'b1'), '');
  assert.equal(getPieceAt(next, 'c3'), 'N');
});

test('movePiece: no-op from empty square', () => {
  const b = parseFEN(START_POS);
  const next = movePiece(b, 'e4', 'e5');
  assert.deepEqual(next, b);
});

test('flipBoard: rotates 180 degrees', () => {
  const b = parseFEN(START_POS);
  const f = flipBoard(b);
  assert.equal(getPieceAt(f, 'h1'), 'r');
  assert.equal(getPieceAt(f, 'a8'), 'R');
});

test('listPieces: counts and order', () => {
  const list = listPieces(parseFEN(START_POS));
  assert.equal(list.length, 32);
  assert.deepEqual(list[0], { square: 'a8', piece: 'r' });
});

test('countPieces: starting material', () => {
  const counts = countPieces(parseFEN(START_POS));
  assert.equal(counts['P'], 8);
  assert.equal(counts['k'], 1);
});

test('materialBalance: balanced start, then White up a queen', () => {
  assert.equal(materialBalance(parseFEN(START_POS)), 0);
  const noBlackQueen = removePieceAt(parseFEN(START_POS), 'd8');
  assert.equal(materialBalance(noBlackQueen), 9);
});

test('findKing: locates kings', () => {
  const b = parseFEN(START_POS);
  assert.equal(findKing(b, 'w'), 'e1');
  assert.equal(findKing(b, 'b'), 'e8');
  assert.equal(findKing(createEmptyBoard(), 'w'), null);
});

test('hasBothKings: start vs empty', () => {
  assert.equal(hasBothKings(parseFEN(START_POS)), true);
  assert.equal(hasBothKings(createEmptyBoard()), false);
});

test('pointToSquare: maps pixel to algebraic square', () => {
  assert.equal(pointToSquare({ x: 10, y: 10 }, { size: 400 }), 'a8');
  assert.equal(pointToSquare({ x: 390, y: 390 }, { size: 400 }), 'h1');
  assert.equal(pointToSquare({ x: 210, y: 260 }, { size: 400 }), 'e3');
});

test('pointToSquare: respects flipped board', () => {
  assert.equal(pointToSquare({ x: 10, y: 10 }, { size: 400, flipped: true }), 'h1');
});

test('pointToSquare: respects offset and returns null outside bounds', () => {
  assert.equal(pointToSquare({ x: 110, y: 110 }, { size: 400, offsetX: 100, offsetY: 100 }), 'a8');
  assert.equal(pointToSquare({ x: -5, y: 10 }, { size: 400 }), null);
  assert.equal(pointToSquare({ x: 401, y: 10 }, { size: 400 }), null);
});

test('squareToPoint: inverse of pointToSquare', () => {
  const bounds = squareToPoint('d4', { size: 400 });
  assert.deepEqual(bounds, { x: 150, y: 200, size: 50 });
  assert.equal(squareToPoint('z9', { size: 400 }), null);
});

test('squareToPoint <-> pointToSquare round-trip for every square', () => {
  const files = 'abcdefgh';
  for (const file of files) {
    for (let rank = 1; rank <= 8; rank++) {
      const square = `${file}${rank}`;
      const bounds = squareToPoint(square, { size: 400 });
      assert.ok(bounds);
      const center = { x: bounds.x + bounds.size / 2, y: bounds.y + bounds.size / 2 };
      assert.equal(pointToSquare(center, { size: 400 }), square);
    }
  }
});

test('applyDragMove: moves a piece and reports capture', () => {
  const board = parseFEN(START_FEN);
  const result = applyDragMove(board, 'e2', 'e4');
  assert.equal(result.moved, true);
  assert.equal(result.captured, null);
  assert.equal(result.board[4]?.[4], 'P');
  assert.equal(result.board[6]?.[4], '');
});

test('applyDragMove: reports the captured piece', () => {
  let board = setPieceAt(parseFEN(START_FEN), 'e4', 'P');
  board = setPieceAt(board, 'd5', 'p');
  const result = applyDragMove(board, 'e4', 'd5');
  assert.equal(result.moved, true);
  assert.equal(result.captured, 'p');
});

test('applyDragMove: no-op when source is empty or from === to', () => {
  const board = parseFEN(START_FEN);
  const result1 = applyDragMove(board, 'e4', 'e5');
  assert.equal(result1.moved, false);
  assert.equal(result1.board, board);
  const result2 = applyDragMove(board, 'e2', 'e2');
  assert.equal(result2.moved, false);
});

test('applyDragRemove: clears the source square', () => {
  const board = parseFEN(START_FEN);
  const result = applyDragRemove(board, 'e2');
  assert.equal(result[6]?.[4], '');
});

test('applyPaletteDrop: places a piece from an external source', () => {
  const board = createEmptyBoard();
  const result = applyPaletteDrop(board, 'e4', 'Q');
  assert.equal(result[4]?.[4], 'Q');
});

test('resolveClick: selects an occupied square when nothing is selected', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('e2', null, board), { kind: 'select', square: 'e2' });
});

test('resolveClick: clicking empty square with nothing selected deselects', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('e4', null, board), { kind: 'deselect' });
});

test('resolveClick: clicking the selected square again deselects', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('e2', 'e2', board), { kind: 'deselect' });
});

test('resolveClick: clicking another occupied square retargets selection', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('d2', 'e2', board), { kind: 'select', square: 'd2' });
});

test('resolveClick: clicking an empty square completes a move', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('e4', 'e2', board), { kind: 'move', from: 'e2', to: 'e4' });
});
