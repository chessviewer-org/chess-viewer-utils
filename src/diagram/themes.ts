import { BOARD_THEMES, type BoardTheme } from '../core/constants.ts';
import { bestTextColor, contrastRatio } from './colors.ts';

export function getBoardTheme(id: string): BoardTheme | null {
  return BOARD_THEMES[id] ?? null;
}

export function listThemeIds(): string[] {
  return Object.keys(BOARD_THEMES);
}

export function themeContrast(theme: BoardTheme): number {
  return contrastRatio(theme.light, theme.dark);
}

export function themeCoordinateColor(theme: BoardTheme): 'white' | 'black' {
  return bestTextColor(theme.dark);
}
