// Constants
export const DEFAULT_LIGHT_SQUARE = '#f0d9b5';
export const DEFAULT_DARK_SQUARE = '#b58863';
export const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const EMPTY_FEN = '8/8/8/8/8/8/8/8 w - - 0 1';

export interface BoardTheme {
  name: string;
  light: string;
  dark: string;
}

// Board color presets
export const BOARD_THEMES: Record<string, BoardTheme> = {
  classic:    { name: 'Classic',    light: '#f0d9b5', dark: '#b58863' },
  brown:      { name: 'Brown',      light: '#f0d9b5', dark: '#946f51' },
  wood:       { name: 'Wood',       light: '#d4af7a', dark: '#8b4513' },
  sand:       { name: 'Sand',       light: '#f5deb3', dark: '#d2b48c' },
  print:      { name: 'Print',      light: '#ffffff', dark: '#000000' },
  slate:      { name: 'Slate',      light: '#d0d0d0', dark: '#4a4a4a' },
  marble:     { name: 'Marble',     light: '#e3e6e8', dark: '#6e7a8a' },
  blue:       { name: 'Blue',       light: '#dee3e6', dark: '#8ca2ad' },
  ocean:      { name: 'Ocean',      light: '#c9e4f5', dark: '#4a90a4' },
  green:      { name: 'Green',      light: '#ffffdd', dark: '#86a666' },
  forest:     { name: 'Forest',     light: '#d4e8d4', dark: '#2d6930' },
  mint:       { name: 'Mint',       light: '#e0f5e9', dark: '#6fb98f' },
  purple:     { name: 'Purple',     light: '#e8d5c7', dark: '#9f7ab9' },
  lavender:   { name: 'Lavender',   light: '#e6e6fa', dark: '#9370db' },
  red:        { name: 'Red',        light: '#ffe0c5', dark: '#c97866' },
  sunset:     { name: 'Sunset',     light: '#ffe4b5', dark: '#ff8c42' },
  pink:       { name: 'Pink',       light: '#ffd7e0', dark: '#d87093' },
  burgundy:   { name: 'Burgundy',   light: '#e8d0d0', dark: '#8b3a3a' },
  navy:       { name: 'Navy',       light: '#d9e3f0', dark: '#405d7f' },
  ice:        { name: 'Ice',        light: '#e8f4f8', dark: '#7eb8da' },
};

