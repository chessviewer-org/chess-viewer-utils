import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isChessBoard } from '../../src/core/types.ts';

test('only an 8 by 8 array of ranks is a chess board', () => {
  const rank = () => Array<string>(8).fill('');
  assert.equal(isChessBoard(Array.from({ length: 8 }, rank)), true);
  assert.equal(isChessBoard(Array.from({ length: 7 }, rank)), false);
  assert.equal(isChessBoard([...Array.from({ length: 7 }, rank), Array<string>(7).fill('')]), false);
  assert.equal(isChessBoard([...Array.from({ length: 7 }, rank), 'rank']), false);
  assert.equal(isChessBoard('8/8/8/8/8/8/8/8'), false);
});
