# Rendering diagrams

`generateDiagram` turns a FEN string into a self-contained SVG. No DOM, no
canvas and no network: the output is a string that you can write to a file, put
in HTML or turn into a PNG. The [reference](../reference/diagrams.md) lists every
option.

## Basic render

```ts
import { generateDiagram } from 'problemist';

const svg = generateDiagram({
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  size: 400,
});
```

## Theming

Use a built-in theme instead of picking colours by hand:

```ts
import { generateDiagram, getBoardTheme, themeCoordinateColor } from 'problemist';

const theme = getBoardTheme('wood')!;

const svg = generateDiagram({
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
  showCoords: true,
  showFrame: true,
  lightSquare: theme.light,
  darkSquare: theme.dark,
  coordColor: themeCoordinateColor(theme), // 'white' on dark themes, 'black' on light
});
```

### Keeping coordinates legible

Coordinate labels are black by default. `themeCoordinateColor(theme)` returns
`'white'` or `'black'`, whichever reads better on the theme's dark squares. Any
six-digit hex colour works too.

## Orientation and framing

| Option | Effect |
| ------ | ------ |
| `flipped: true` | Render from Black's perspective. |
| `showCoords: true` | Draw file (a–h) and rank (1–8) labels in a border. |
| `showFrame: true` | Add a thin outer frame around the board. |
| `label` | Sets the SVG `aria-label` / `<title>` for accessibility. |

## Problem-book style

Problem books draw dark squares as diagonal lines. The `print` theme with the
hatched pattern gives the same look:

```ts
import { BOARD_THEMES, generateDiagram } from 'problemist';

const { light, dark } = BOARD_THEMES.print!;

const svg = generateDiagram({
  fen: '8/2K5/8/8/8/8/2Q5/2N2k2',
  lightSquare: light,
  darkSquare: dark,
  squarePattern: 'hatched',
});
```

Pieces on hatched squares get a light outline, so they stay readable.

## Tips

- `size` is the board edge in pixels; coordinates and frame add to the total
  SVG dimensions.
- The same options always give the same SVG, so the output can be cached and
  compared in tests.
