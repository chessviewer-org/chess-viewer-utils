/**
 * List board themes and pick a contrast-safe coordinate color.
 *
 *   node examples/themes.ts
 */
import {
  listThemeIds,
  getBoardTheme,
  themeContrast,
  themeCoordinateColor,
} from '../src/index.ts';

console.log('Board themes (id — light/dark — square contrast — coord color):');
for (const id of listThemeIds()) {
  const theme = getBoardTheme(id)!;
  const contrast = themeContrast(theme).toFixed(2);
  const coord = themeCoordinateColor(theme);
  console.log(`  ${id.padEnd(10)} ${theme.light}/${theme.dark}  ${contrast}x  ${coord}`);
}

