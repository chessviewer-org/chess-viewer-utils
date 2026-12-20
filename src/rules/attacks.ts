import type { ChessBoard } from '../core/types.ts';

import { inside, opponent, type Position } from './chess-position.ts';
import { type Color, pieceOf, type Spec, SPECS } from './pieces.ts';

export function reach(
  board: ChessBoard,
  row: number,
  col: number,
  spec: Spec
): Array<[number, number]> {
  const squares: Array<[number, number]> = [];
  for (const [dr, dc] of spec.leap)
    if (inside(row + dr, col + dc)) squares.push([row + dr, col + dc]);
  for (const [dr, dc] of spec.ride)
    for (let r = row + dr, c = col + dc; inside(r, c); r += dr, c += dc) {
      squares.push([r, c]);
      if (pieceOf(board[r]![c]!)) break;
    }
  for (const [dr, dc] of spec.hop) {
    let r = row + dr;
    let c = col + dc;
    while (inside(r, c) && !pieceOf(board[r]![c]!)) {
      r += dr;
      c += dc;
    }
    if (inside(r + dr, c + dc)) squares.push([r + dr, c + dc]);
  }
  return squares;
}

export const pawnStep = (mover: Color) => (mover === 'w' ? -1 : 1);

function hits(
  board: ChessBoard,
  row: number,
  col: number,
  spec: Spec,
  targetRow: number,
  targetCol: number
): boolean {
  const dRow = targetRow - row;
  const dCol = targetCol - col;
  for (const [dr, dc] of spec.leap) if (dr === dRow && dc === dCol) return true;
  for (const [dr, dc] of spec.ride) {
    const steps = dr !== 0 ? dRow / dr : dCol / dc;
    if (steps <= 0) continue;
    if (dr * steps !== dRow || dc * steps !== dCol) continue;
    let clear = true;
    for (let k = 1; k < steps && clear; k++)
      if (pieceOf(board[row + k * dr]![col + k * dc]!)) clear = false;
    if (clear) return true;
  }
  for (const [dr, dc] of spec.hop) {
    let r = row + dr;
    let c = col + dc;
    while (inside(r, c) && !pieceOf(board[r]![c]!)) {
      r += dr;
      c += dc;
    }
    if (r + dr === targetRow && c + dc === targetCol) return true;
  }
  return false;
}

export function isAttacked(
  board: ChessBoard,
  row: number,
  col: number,
  by: Color
): boolean {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const piece = pieceOf(board[r]![c]!);
      if (!piece || (piece.color !== by && piece.color !== 'n')) continue;
      if (piece.walk === 'P') {
        if (r + pawnStep(by) === row && Math.abs(c - col) === 1) return true;
        continue;
      }
      const spec = SPECS[piece.walk];
      if (spec && hits(board, r, c, spec, row, col)) return true;
    }
  return false;
}

export function kingSquare(
  board: ChessBoard,
  color: Color
): [number, number] | null {
  const king = color === 'w' ? 'K' : 'k';
  for (let row = 0; row < 8; row++) {
    const col = board[row]!.indexOf(king);
    if (col >= 0) return [row, col];
  }
  return null;
}

export function kingAttacked(board: ChessBoard, color: Color): boolean {
  const enemy = opponent(color);
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const piece = pieceOf(board[r]![c]!);
      if (
        piece?.walk === 'K' &&
        piece.color === color &&
        isAttacked(board, r, c, enemy)
      )
        return true;
    }
  return false;
}

export function inCheck(position: Position, color: Color): boolean {
  return kingAttacked(position.board, color);
}
