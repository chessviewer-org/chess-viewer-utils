import type { PieceSymbol } from '../fen/notation.ts';

export type BoardCell = PieceSymbol | (string & {});

export type ChessBoard = BoardCell[][];

export function isChessBoard(value: unknown): value is ChessBoard {
  return (
    Array.isArray(value) &&
    value.length === 8 &&
    value.every((row) => Array.isArray(row) && row.length === 8)
  );
}
