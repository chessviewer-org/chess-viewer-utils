import type { BoardAnimation } from '../../rules/motion.ts';
import type { ChessBoard } from '../../core/types.ts';

export interface PreviewMove {
  text: string;
  board: ChessBoard;
  fen?: string;
  animation?: BoardAnimation;
}

export interface SolutionVariation {
  id: number;
  text: string;
  moves: PreviewMove[];
}

export interface SolutionLine {
  id: number;
  score?: string;
  twin?: string;
  key: string;
  moves: PreviewMove[];
  variations: SolutionVariation[];
}
