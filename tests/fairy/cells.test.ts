import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { baseCells, boardToFEN, cellName, cellToFenPiece, isFairyCell, parseCellCode } from '../../src/fairy/board-cells.ts';
import { type ChessBoard, type PieceSymbol } from '../../src/core/types.ts';

describe('board cells', () => {
  const EMPTY: PieceSymbol[][] = Array.from({ length: 8 }, () =>
    Array<PieceSymbol>(8).fill('')
  );

  function boardWith(entries: Record<string, string>): ChessBoard {
    const board = EMPTY.map((row) => [...row]) as ChessBoard;
    for (const [square, cell] of Object.entries(entries)) {
      const col = square.charCodeAt(0) - 97;
      const row = 8 - Number(square[1]);
      const target = board[row];
      if (target) target[col] = cell;
    }
    return board;
  }

  describe('parseCellCode', () => {
    test('recognises base, rotated and neutral codes', () => {
      assert.deepEqual(parseCellCode('wK'), {
        color: 'w',
        type: 'K',
        rotation: 0
      });
      assert.deepEqual(parseCellCode('bP270'), {
        color: 'b',
        type: 'P',
        rotation: 270
      });
      assert.deepEqual(parseCellCode('nQ90'), {
        color: 'n',
        type: 'Q',
        rotation: 90
      });
    });

    test('rejects FEN letters, empty cells and malformed codes', () => {
      for (const cell of ['K', 'p', '', 'wZ', 'wK45', 'xK90', 'K90']) {
        assert.equal(parseCellCode(cell), null, `${cell} should not parse`);
      }
    });
  });

  describe('isFairyCell', () => {
    test('treats neutral and rotated cells as fairy', () => {
      assert.equal(isFairyCell('nK'), true);
      assert.equal(isFairyCell('wK90'), true);
      assert.equal(isFairyCell('bR180'), true);
    });

    test('keeps standard pieces and empty cells out of the fairy set', () => {
      for (const cell of ['wK', 'bP', 'K', 'k', '']) {
        assert.equal(isFairyCell(cell), false, `${cell} should not be fairy`);
      }
    });

  });

  describe('cellToFenPiece', () => {
    test('maps fairy colours to FEN letters and keeps the piece type', () => {
      assert.equal(cellToFenPiece('wK'), 'K');
      assert.equal(cellToFenPiece('bN90'), 'n');
      assert.equal(cellToFenPiece('nR180'), 'R');
      assert.equal(cellToFenPiece('wP270'), 'P');
    });

    test('passes FEN letters and empty cells through unchanged', () => {
      assert.equal(cellToFenPiece('Q'), 'Q');
      assert.equal(cellToFenPiece('p'), 'p');
      assert.equal(cellToFenPiece(''), '');
    });
  });

  describe('baseCells', () => {
    test('strips fairy decoration from every cell', () => {
      const cells = baseCells(boardWith({ a8: 'nK', h1: 'wB90', e4: 'p' }));
      assert.equal(cells[0]?.[0], 'K');
      assert.equal(cells[7]?.[7], 'B');
      assert.equal(cells[4]?.[4], 'p');
    });
  });

  describe('boardToFEN', () => {
    test('serialises decorated boards as Fairy FEN placements', () => {
      const board = boardWith({ a8: 'nQ', h1: 'wR270' });
      assert.equal(boardToFEN(board), '-Q7/8/8/8/8/8/8/7*3R');
    });

    test('an empty decorated board is the standard empty placement', () => {
      const empty = Array.from({ length: 8 }, () => Array<string>(8).fill(''));
      assert.equal(boardToFEN(empty), '8/8/8/8/8/8/8/8');
    });
  });

  describe('cellName', () => {
    test('names colour, piece and rotation for fairy cells', () => {
      assert.equal(cellName('wK'), 'white king');
      assert.equal(cellName('nQ90'), 'neutral queen (90°)');
      assert.equal(cellName('bP270'), 'black pawn (270°)');
    });

    test('names standard FEN cells through the library helper', () => {
      assert.equal(cellName('K'), 'white king');
      assert.equal(cellName('p'), 'black pawn');
      assert.equal(cellName(''), '');
    });
  });

});

