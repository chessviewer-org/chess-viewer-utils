import { positionPieceCounts } from '../fairy/board-cells.ts';
import { parseNamedCell } from '../fairy/cells.ts';
import { parseFEN } from '../fairy/position.ts';
import type { BoardCell } from '../core/types.ts';

import { isPopeye, parsePopeye } from './document/index.ts';

export interface CaptionPiece {
  label: string;
  squares: string[];
  cell: BoardCell;
}

export interface CompositionSummary {
  credits: string[];
  stipulation: string | null;
  count: string;
  conditions: string[];
  twins: string[];
  remarks: string[];
}

export function pieceCount(board: readonly (readonly BoardCell[])[]): string {
  const { white, black, neutral } = positionPieceCounts(board);
  return neutral ? `(${white}+${black}+${neutral})` : `(${white}+${black})`;
}

export function compositionSummary(source: string): CompositionSummary | null {
  if (!isPopeye(source)) return null;
  const { board, commands } = parsePopeye(source);
  const values = (...keywords: string[]) =>
    commands
      .filter(({ keyword, value }) => keywords.includes(keyword) && value)
      .map(({ value }) => value);
  return {
    credits: values('author', 'title', 'origin', 'award'),
    stipulation: values('stipulation', 'sstipulation')[0] ?? null,
    count: pieceCount(board),
    conditions: values('condition'),
    twins: commands
      .filter(({ keyword }) => keyword === 'twin' || keyword === 'zeroposition')
      .map(({ keyword, value }) =>
        keyword === 'twin' ? `Twin: ${value}` : `Zero position: ${value}`
      ),
    remarks: values('remark')
  };
}

const COLOR_NAMES: Record<string, string> = {
  w: 'White',
  b: 'Black',
  n: 'Neutral'
};

export function compositionPieces(source: string): CaptionPiece[] {
  if (!isPopeye(source)) return [];
  const groups = new Map<
    string,
    { cell: BoardCell; byColor: Map<string, string[]> }
  >();
  parseFEN(source).forEach((rank, row) =>
    rank.forEach((cell, col) => {
      const piece = parseNamedCell(cell);
      if (!piece) return;
      const label = [
        ...piece.attributes,
        `${piece.definition.name} (${piece.walk})`
      ].join(' ');
      const group = groups.get(label) ?? { cell, byColor: new Map() };
      const squares = group.byColor.get(piece.color) ?? [];
      squares.push(`${String.fromCharCode(97 + col)}${8 - row}`);
      group.byColor.set(piece.color, squares);
      groups.set(label, group);
    })
  );
  return [...groups].map(([label, { cell, byColor }]) => ({
    label,
    cell,
    squares: ['w', 'b', 'n'].flatMap((color) => {
      const squares = byColor.get(color);
      if (!squares) return [];
      const text = squares.join(', ');
      return [color === 'w' ? text : `${COLOR_NAMES[color]} ${text}`];
    })
  }));
}

export function compositionCaption(source: string): string[] {
  const summary = compositionSummary(source);
  if (!summary) return [];
  return [
    ...summary.credits,
    [summary.stipulation, summary.count].filter(Boolean).join(' '),
    ...(summary.conditions.length > 0 ? [summary.conditions.join(', ')] : []),
    ...summary.twins,
    ...summary.remarks,
    ...compositionPieces(source).map(
      ({ label, squares }) => `${label}: ${squares.join('; ')}`
    )
  ];
}

export interface CaptionLayout {
  lines: string[];
  height: number;
  fontSize: number;
  lineHeight: number;
  padding: number;
}
export function compositionCaptionLayout(
  source: string,
  boardWidth: number
): CaptionLayout {
  const fontSize = boardWidth * 0.0325;
  const padding = boardWidth * 0.025;
  const lineHeight = fontSize * 1.35;
  const maxCharacters = 54;
  const lines: string[] = [];
  for (const paragraph of compositionCaption(source)) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      if (line && line.length + word.length + 1 > maxCharacters) {
        lines.push(line);
        line = '';
      }
      for (let offset = 0; offset < word.length; offset += maxCharacters) {
        const part = word.slice(offset, offset + maxCharacters);
        if (offset) {
          lines.push(line);
          line = '';
        }
        line += `${line ? ' ' : ''}${part}`;
      }
    }
    if (line) lines.push(line);
  }
  return {
    lines,
    fontSize,
    lineHeight,
    padding,
    height:
      lines.length > 0 ? Math.ceil(lines.length * lineHeight + padding * 2) : 0
  };
}
