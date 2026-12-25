# Diagrams

The root entry draws a position as one SVG string. It needs no DOM, canvas, fonts or network, and the same options always give the same output. For a step-by-step introduction see [Rendering diagrams](../guides/rendering-diagrams.md).

## `generateDiagram(options)`

```ts
import { generateDiagram } from 'problemist';

const svg = generateDiagram({
  fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
  size: 480,
  showCoords: true,
  annotations: { arrows: [{ from: 'e2', to: 'e4', color: '#15781b' }] },
});
// → <svg xmlns="http://www.w3.org/2000/svg"…</svg>
```

| Option | Default | Effect |
| --- | --- | --- |
| `fen` | required | A FEN or its placement field. Throws `FENParseError` when it is invalid. |
| `size` | `400` | Board width in pixels, without coordinates and frame |
| `lightSquare`, `darkSquare` | `#f0d9b5`, `#b58863` | Square colours as six-digit hex. Other values fall back to the default. |
| `squarePattern` | `'solid'` | `'hatched'` draws dark squares as diagonal lines, as problem books do |
| `flipped` | `false` | Show the board from Black's side |
| `showCoords` | `false` | Show files and ranks |
| `coordStyle` | `'border'` | `'inner'` puts them inside the squares |
| `coordColor` | `#000000` | Border label colour: hex, `'white'` or `'black'` |
| `showFrame` | `false` | Draw a thin outer frame |
| `label` | `'Chess position'` | Title and accessible name of the image |
| `annotations` | none | Highlights, arrows and a check mark |

`generateDiagram` draws orthodox pieces. To add fairy pieces, place their SVG on the board as [`examples/fairy-diagram.ts`](../../examples/fairy-diagram.ts) does, or use [LaTeX](./latex.md).

## Annotations

| Part | Fields |
| --- | --- |
| `highlights` | `square`, optional `color`, and `style`: `'fill'` or `'ring'` |
| `arrows` | `from`, `to`, optional `color` |
| `check` | `square`, and `type`: `'check'` or `'checkmate'` |

`generateDiagram` leaves out invalid annotations instead of throwing.

| Function | Result |
| --- | --- |
| `sanitizeAnnotations(annotations)` | The annotations without invalid entries. |
| `isValidHighlight(highlight)`, `isValidArrow(arrow)` | A check for one entry. |
| `renderHighlightsSVG`, `renderArrowsSVG`, `renderCheckIndicatorSVG` | The SVG of each part, for your own board. Pass a function that turns a square into `{ x, y }`, and the square size. |

## Themes and colours

```ts
import { bestTextColor, contrastRatio, getBoardTheme, hexToRgb, themeCoordinateColor } from 'problemist';

getBoardTheme('ocean'); // → { name: 'Ocean', light: '#c9e4f5', dark: '#4a90a4' }
themeCoordinateColor(getBoardTheme('classic')); // → 'black'

hexToRgb('#b58863'); // → { r: 181, g: 136, b: 99 }
contrastRatio('#000000', '#ffffff'); // → 21
bestTextColor('#b58863'); // → 'black'
```

| Name | Result |
| --- | --- |
| `BOARD_THEMES`, `listThemeIds()`, `getBoardTheme(id)` | The 20 built-in themes, their ids, and one theme or `null`. |
| `DEFAULT_LIGHT_SQUARE`, `DEFAULT_DARK_SQUARE` | The default colours. |
| `themeContrast(theme)`, `themeCoordinateColor(theme)` | The contrast of the two squares, and the readable label colour on dark squares. |
| `hexToRgb(hex)`, `rgbToHex(r, g, b)` | Conversion. |
| `relativeLuminance(hex)`, `contrastRatio(a, b)`, `bestTextColor(hex)` | WCAG luminance and contrast, and `'white'` or `'black'` text. |
| `isValidHexColor(value)`, `sanitizeHexColor(value, fallback?)` | A check for `#rrggbb`, and a safe value. |

## Pieces

`getPieceSVG(letter)` returns the SVG of an orthodox piece by its FEN letter, or `null`. `PIECES` holds all twelve, with keys such as `wK` and `bP`. The artwork is by Cburnett; see the [third-party notices](../../THIRD_PARTY_NOTICES.md).

## Hatched squares

These functions let another renderer draw the same hatched board.

| Name | Result |
| --- | --- |
| `hatchBoardPath(x, y, squareSize)` | SVG path data for the whole board. Clip it to the dark squares. |
| `hatchSegments(squareSize)` | The lines of one square as `[x1, y1, x2, y2]`. |
| `hatchLineWidth(squareSize)` | The stroke width. |
| `hatchPatternSVG(id, squareSize, x, y, color)` | An SVG `<pattern>`. |
| `pieceHaloStyleSVG(className, radius, pieceStroke, color)` | A stylesheet for the light outline that separates a piece from the lines. |
| `pieceHaloFilterSVG(id, radius, color)` | The same outline as an SVG filter. |
| `pieceHaloRadius(squareSize)`, `boardOutlineWidth(boardSize)` | Outline sizes. |
| `SQUARE_PATTERNS`, `isSquarePattern(value)` | The pattern names, and a type guard. |
| `HATCH_DIVISIONS`, `HATCH_LINE_RATIO`, `PIECE_HALO_RATIO`, `BOARD_OUTLINE_RATIO` | The proportions behind these sizes. |
