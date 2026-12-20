import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { isAttacked } from '../../src/rules/attacks.ts';
import { legalMoves, positionFromFen, squareName } from '../../src/rules/moves.ts';
import type { ChessBoard } from '../../src/core/types.ts';

function board(cells: Record<string, string>): ChessBoard {
  const grid: ChessBoard = Array.from({ length: 8 }, () => Array<string>(8).fill(''));
  for (const [square, cell] of Object.entries(cells))
    grid[8 - Number(square[1])]![square.charCodeAt(0) - 97] = cell;
  return grid;
}

const at = (square: string): [number, number] => [8 - Number(square[1]), square.charCodeAt(0) - 97];

function attacked(cells: Record<string, string>, square: string, by: 'w' | 'b') {
  const [row, col] = at(square);
  return isAttacked(board(cells), row, col, by);
}

function targets(cells: Record<string, string>, from: string): string[] {
  const grid = board(cells);
  const [row, col] = at(from);
  return legalMoves(positionFromFen(grid, '8/8/8/8/8/8/8/8 w - - 0 1'))
    .filter((move) => move.from[0] === row && move.from[1] === col)
    .map((move) => squareName(...move.to))
    .sort();
}

describe('fairy attack detection', () => {
  test('a grasshopper attacks only the square straight past the first hurdle', () => {
    const cells = { a1: 'w@G', d4: 'p', h8: 'k', h1: 'K' };
    assert.equal(attacked(cells, 'e5', 'w'), true);
    assert.equal(attacked(cells, 'f6', 'w'), false);
    assert.equal(attacked(cells, 'c3', 'w'), false);
    assert.equal(attacked({ a1: 'w@G', h8: 'k' }, 'b2', 'w'), false);
  });

  test('a grasshopper cannot land beyond the board edge', () => {
    assert.equal(attacked({ a1: 'w@G', h8: 'p' }, 'h8', 'w'), false);
    assert.deepEqual(targets({ a1: 'w@G', h8: 'p' }, 'a1'), []);
    assert.deepEqual(targets({ a1: 'w@G', h8: 'p', e1: 'K' }, 'a1'), ['f1']);
  });

  test('a nightrider rides knight steps and is blocked by the first piece', () => {
    assert.equal(attacked({ a1: 'w@N' }, 'e3', 'w'), true);
    assert.equal(attacked({ a1: 'w@N' }, 'g4', 'w'), true);
    assert.equal(attacked({ a1: 'w@N', c2: 'p' }, 'e3', 'w'), false);
    assert.equal(attacked({ a1: 'w@N', c2: 'p' }, 'c2', 'w'), true);
    assert.equal(attacked({ a1: 'w@N' }, 'd3', 'w'), false);
  });

  test('riders never attack backwards along their own ray', () => {
    assert.equal(attacked({ d4: 'R' }, 'd1', 'w'), true);
    assert.equal(attacked({ d4: 'R' }, 'd4', 'w'), false);
    assert.equal(attacked({ d4: 'R', d2: 'P' }, 'd1', 'w'), false);
  });

  test('neutral pieces attack for both sides', () => {
    assert.equal(attacked({ a1: 'nR' }, 'a8', 'w'), true);
    assert.equal(attacked({ a1: 'nR' }, 'a8', 'b'), true);
  });

  test('a king may not step onto a square a grasshopper attacks', () => {
    assert.deepEqual(targets({ e1: 'K', h8: 'k' }, 'e1'), ['d1', 'd2', 'e2', 'f1', 'f2']);
    assert.deepEqual(
      targets({ e1: 'K', a5: 'b@G', c3: 'P', h8: 'k' }, 'e1'),
      ['d1', 'e2', 'f1', 'f2'],
    );
  });
});
