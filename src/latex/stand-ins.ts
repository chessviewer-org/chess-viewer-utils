import { parseCellCode } from '../fairy/board-cells.ts';
import { FAIRY_WALKS } from '../fairy/catalogue.ts';
import { parseNamedCell } from '../fairy/cells.ts';
import {
  fairyCode,
  type FairyPieceType,
  type FairyRotation
} from '../fairy/pieces.ts';
import type { BoardCell } from '../core/types.ts';

const FAMOUS = ['Q180', 'N180'];
const GLYPH_USE = new Map<string, number>();
for (const walk of FAIRY_WALKS)
  if (walk.glyph)
    GLYPH_USE.set(walk.glyph, (GLYPH_USE.get(walk.glyph) ?? 0) + 1);
const STAND_INS = [
  ...['K', 'Q', 'R', 'B', 'N', 'P']
    .flatMap((type) => ['90', '180', '270'].map((turn) => type + turn))
    .filter((glyph) => !FAMOUS.includes(glyph))
    .sort((a, b) => (GLYPH_USE.get(a) ?? 0) - (GLYPH_USE.get(b) ?? 0)),
  ...FAMOUS
];
export function standInGlyphs(
  cells: Iterable<BoardCell>,
  remembered: ReadonlyMap<string, string> = new Map()
): Map<string, string> {
  const taken = new Set<string>();
  const walks = new Set<string>();
  for (const cell of cells) {
    const named = parseNamedCell(cell);
    if (named && !named.definition.glyph) {
      walks.add(named.walk);
      continue;
    }
    const code = parseCellCode(cell);
    if (code) taken.add(`${code.type}${code.rotation || ''}`);
  }
  const glyphs = new Map<string, string>();
  const ordered = [...walks].sort();
  for (const walk of ordered) {
    const glyph = remembered.get(walk);
    if (!glyph || taken.has(glyph) || [...glyphs.values()].includes(glyph))
      continue;
    glyphs.set(walk, glyph);
  }
  const used = new Set([...taken, ...glyphs.values()]);
  for (const walk of ordered) {
    if (glyphs.has(walk)) continue;
    const glyph = STAND_INS.find((option) => !used.has(option));
    if (!glyph) continue;
    used.add(glyph);
    glyphs.set(walk, glyph);
  }
  return glyphs;
}

export function standInCell(
  cell: BoardCell,
  glyphs: ReadonlyMap<string, string>
): BoardCell {
  const named = parseNamedCell(cell);
  const glyph = named && glyphs.get(named.walk);
  return glyph
    ? fairyCode(
        named.color,
        glyph[0] as FairyPieceType,
        Number(glyph.slice(1)) as FairyRotation
      )
    : cell;
}

export function standInBoard(
  board: readonly (readonly BoardCell[])[],
  remembered?: ReadonlyMap<string, string>
): BoardCell[][] {
  const glyphs = standInGlyphs(board.flat(), remembered);
  return board.map((rank) => rank.map((cell) => standInCell(cell, glyphs)));
}
