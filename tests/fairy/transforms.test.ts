import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { namedCell } from '../../src/fairy/cells.ts';
import { canShift, mirrorBoardA1H8, mirrorBoardA8H1, mirrorBoard, mirrorBoardUpDown, otherSide, reverseColours, rotateBoardHalf, rotateBoardLeft, rotateBoardRight, shiftBoard, swapColours, swappedCell, withoutRights } from '../../src/fairy/transforms.ts';

describe('board transforms', () => {
  const sample = (): string[][] =>
    Array.from({ length: 8 }, () => Array<string>(8).fill(''));

  test('mirroring reverses every rank and twice returns the original', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![7] = 'k';
    const mirrored = mirrorBoard(board);
    assert.equal(mirrored[7]![7], 'R');
    assert.equal(mirrored[0]![0], 'k');
    assert.equal(mirrored[7]![0], '');
    assert.deepEqual(mirrorBoard(mirrored), board);
  });

  test('rotating left moves a1 to h1 and four turns restore the board', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![0] = 'k';
    const turned = rotateBoardLeft(board);
    assert.equal(turned[7]![7], 'R');
    assert.equal(turned[7]![0], 'k');
    assert.equal(turned[7]![0] === 'k' && turned[0]![0] === '', true);
    const back = rotateBoardLeft(
      rotateBoardLeft(rotateBoardLeft(rotateBoardLeft(board)))
    );
    assert.deepEqual(back, board);
  });

  test('colour swap handles standard, fairy and named pieces', () => {
    assert.equal(swappedCell('K'), 'k');
    assert.equal(swappedCell('p'), 'P');
    assert.equal(swappedCell(''), '');
    assert.equal(swappedCell('wQ90'), 'bQ90');
    assert.equal(swappedCell('bR'), 'wR');
    assert.equal(swappedCell('nQ'), 'nQ');
    assert.equal(swappedCell('w@G'), 'b@G');
    assert.equal(swappedCell('n@G'), 'n@G');
    assert.equal(
      swappedCell(namedCell('w', 'G', ['Royal'])),
      namedCell('b', 'G', ['Royal'])
    );
  });

  test('swapping the whole board twice returns the original', () => {
    const board = sample();
    board[0]![0] = 'k';
    board[7]![4] = 'wQ90';
    board[3]![3] = 'n@G';
    assert.deepEqual(swapColours(swapColours(board)), board);
    assert.equal(swapColours(board)[0]![0], 'K');
  });

  test('reversing colours twice returns the original board', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[1]![4] = 'n@G';
    const reversed = reverseColours(board);
    assert.equal(reversed[0]![0], 'r');
    assert.equal(reversed[6]![4], 'n@G');
    assert.equal(reversed[7]![0], '');
    assert.deepEqual(reverseColours(reversed), board);
  });

  test('the other side keeps every remaining metadata field', () => {
    assert.equal(otherSide('b - - 4 17'), 'w - - 4 17');
    assert.equal(otherSide('w - - 0 1'), 'b - - 0 1');
  });

  test('castling and en passant rights are dropped but the rest is kept', () => {
    assert.equal(withoutRights('b KQkq e3 4 17'), 'b - - 4 17');
    assert.equal(withoutRights('w - - 0 1'), 'w - - 0 1');
    assert.equal(withoutRights(''), 'w - - 0 1');
    assert.equal(withoutRights('b'), 'b - - 0 1');
  });

  test('mirroring ranks moves a1 to a8 and twice returns the original', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![7] = 'k';
    const mirrored = mirrorBoardUpDown(board);
    assert.equal(mirrored[0]![0], 'R');
    assert.equal(mirrored[7]![7], 'k');
    assert.equal(mirrored[7]![0], '');
    assert.deepEqual(mirrorBoardUpDown(mirrored), board);
  });

  test('rotating right moves a1 to a8 and reverses a left turn', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![0] = 'k';
    const turned = rotateBoardRight(board);
    assert.equal(turned[0]![0], 'R');
    assert.equal(turned[0]![7], 'k');
    assert.deepEqual(rotateBoardLeft(turned), board);
    assert.deepEqual(rotateBoardRight(rotateBoardLeft(board)), board);
  });

  test('a half turn is two left turns and four turns restore the board', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![0] = 'k';
    board[4]![4] = 'wQ90';
    assert.deepEqual(
      rotateBoardHalf(board),
      rotateBoardLeft(rotateBoardLeft(board))
    );
    assert.deepEqual(
      rotateBoardRight(
        rotateBoardRight(rotateBoardRight(rotateBoardRight(board)))
      ),
      board
    );
  });

  test('canShift rejects a direction that would push a piece off the board', () => {
    const bottomLeft = sample();
    bottomLeft[7]![0] = 'R';
    assert.equal(canShift(bottomLeft, 'left'), false);
    assert.equal(canShift(bottomLeft, 'down'), false);
    assert.equal(canShift(bottomLeft, 'right'), true);
    assert.equal(canShift(bottomLeft, 'up'), true);

    const topRight = sample();
    topRight[0]![7] = 'k';
    assert.equal(canShift(topRight, 'right'), false);
    assert.equal(canShift(topRight, 'up'), false);
    assert.equal(canShift(topRight, 'left'), true);
    assert.equal(canShift(topRight, 'down'), true);

    assert.equal(canShift(sample(), 'left'), true);
  });

  test('shiftBoard moves every piece and leaves a blocked board untouched', () => {
    const board = sample();
    board[4]![3] = 'Q';
    board[3]![4] = 'nB';
    const shifted = shiftBoard(board, 'left');
    assert.equal(shifted[4]![2], 'Q');
    assert.equal(shifted[3]![3], 'nB');
    assert.equal(shifted[4]![3], '');
    assert.equal(shifted[3]![4], '');

    const blocked = sample();
    blocked[0]![0] = 'K';
    assert.equal(shiftBoard(blocked, 'left'), blocked);
    assert.equal(shiftBoard(blocked, 'up'), blocked);
  });

  test('fairy cells keep their colour and rotation through every transform', () => {
    const board = sample();
    board[0]![0] = 'wQ90';
    board[3]![5] = 'nB';
    board[5]![3] = 'bR180';

    const mirrored = mirrorBoard(board);
    assert.equal(mirrored[0]![7], 'wQ90');
    assert.equal(mirrored[3]![2], 'nB');
    assert.equal(mirrored[5]![4], 'bR180');

    const rotated = rotateBoardLeft(board);
    assert.equal(rotated[7]![0], 'wQ90');
    assert.equal(rotated[2]![3], 'nB');
    assert.equal(rotated[4]![5], 'bR180');

    const shifted = shiftBoard(board, 'right');
    assert.equal(shifted[0]![1], 'wQ90');
    assert.equal(shifted[3]![6], 'nB');
    assert.equal(shifted[5]![4], 'bR180');
  });

  test('named fairy pieces survive transforms and only coloured ones swap', () => {
    const royal = namedCell('w', 'G', ['Royal']);
    const neutral = namedCell('n', 'G', ['Royal']);
    const board = sample();
    board[0]![0] = royal;
    board[7]![7] = neutral;

    const mirrored = mirrorBoard(board);
    assert.equal(mirrored[0]![7], royal);
    assert.equal(mirrored[7]![0], neutral);
    assert.equal(swapColours(board)[0]![0], namedCell('b', 'G', ['Royal']));
    assert.equal(swapColours(board)[7]![7], neutral);
  });

  test('swapping keeps rotation and neutral marks unchanged', () => {
    assert.equal(swappedCell('bR180'), 'wR180');
    assert.equal(swappedCell('wC'), 'bC');
    assert.equal(swappedCell('bA90'), 'wA90');
    assert.equal(swappedCell('nT180'), 'nT180');
  });
});

test('diagonal mirrors reflect across a8-h1 and a1-h8 and undo themselves', () => {
  const board = Array.from({ length: 8 }, () => Array<string>(8).fill(''));
  board[0]![7] = 'K';
  board[0]![0] = 'q';
  const a8h1 = mirrorBoardA8H1(board);
  assert.equal(a8h1[7]![0], 'K');
  assert.equal(a8h1[0]![0], 'q');
  assert.deepEqual(mirrorBoardA8H1(a8h1), board);
  const a1h8 = mirrorBoardA1H8(board);
  assert.equal(a1h8[7]![7], 'q');
  assert.equal(a1h8[0]![7], 'K');
  assert.deepEqual(mirrorBoardA1H8(a1h8), board);
});
