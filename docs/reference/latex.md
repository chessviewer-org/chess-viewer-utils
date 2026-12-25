# LaTeX

`problemist/latex` writes diagrams and problem collections for the LaTeX packages `skak`, `chessboard` and `diagram` (`chess-problem-diagrams`). It returns text and does not run TeX. For layouts, caption styles and installation see the [LaTeX guide](../guides/latex-export.md).

## Example

```ts
import { generateBoardLatex, generateLatexDocument, generatePositionLatex } from 'problemist/latex';

const fen = '8/2K5/8/8/8/8/2Q5/2N2k2 w - - 0 1';

generateBoardLatex({ fen });
// → \usepackage{skak}
//   \fenboard{8/2K5/8/8/8/8/2Q5/2N2k2 w - - 0 1}
//   \showboard

generateLatexDocument({
  latexPackage: 'diagram',
  mode: 'document',
  title: 'Two-movers',
  solutions: true,
  positions: [{ fen, author: 'Composer, Ann', stipulation: '#2', solution: '1.Qc2-h2! Kf1-e1 2.Qh2-e2#' }],
});
// → \documentclass…\author{Composer, Ann}…\stipulation{\#2}…\section*{Solutions}…\end{document}

const problem = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

generatePositionLatex({ latexPackage: 'diagram', positions: [{ fen: problem }] });
// → …\pieces[3+2+0]{sKa8, wKd8, wSa6, wDUc6, sBa2}…
```

## Functions

| Function | Use |
| --- | --- |
| `generateBoardLatex(config)` | One orthodox position |
| `generateLatexDocument(config)` | Up to `LATEX_MAX_POSITIONS` (100) orthodox positions |
| `generatePositionLatex(config, remembered?)` | The same, and fairy positions when `latexPackage` is `'diagram'` |
| `fairyDiagramPieces(fen, remembered?)` | Only the `\pieces` line of a fairy position |
| `escapeLatex(text)` | Text that is safe to place in a LaTeX file |
| `pieceCounts(fen)` | The number of white and black pieces |

Invalid input throws an `Error`. The FEN is checked and all text is escaped, so `#2`, `50%` and `R&D` can be used as they are and input cannot add LaTeX commands.

## Options

| Option | Values | Default |
| --- | --- | --- |
| `latexPackage` | `'skak'`, `'chessboard'`, `'diagram'` | `'skak'` |
| `mode` | `'snippet'`, `'document'`, `'standalone'` | `'snippet'` |
| `boardSize` | `'tiny'`, `'small'`, `'normal'`, `'large'` | `'normal'` |
| `captionStyle` | `'classic'`, `'problem'`, `'study'`, `'game'`, `'plain'` | `'classic'` |
| `flipped`, `showCoords`, `showMover` | boolean | `false`, `true`, `true` |

The [guide](../guides/latex-export.md#layout-options) lists the remaining layout options and the fields of a position.

| Board setting | `skak` | `chessboard` | `diagram` |
| --- | --- | --- | --- |
| Flipped board | Yes | Yes | No |
| Highlights and arrows | No | Yes | No |
| Fairy pieces | No | No | Yes |

## Stand-in glyphs

The `diagram` font has no glyph for some fairy pieces. The library gives each of them an unused turned piece and names it under the board. To keep the same glyph across several diagrams, pass the map from `standInGlyphs` as `remembered`.

| Function | Result |
| --- | --- |
| `standInGlyphs(cells, remembered?)` | A map from piece code to glyph. |
| `standInCell(cell, glyphs)` | One cell with its glyph. |
| `standInBoard(board, remembered?)` | A whole board with its glyphs. |

## Constants and type guards

| Name | Content |
| --- | --- |
| `LATEX_PACKAGES`, `LATEX_PACKAGE_META` | The packages, and what each one supports |
| `LATEX_BOARD_SIZES`, `LATEX_BOARD_SIZE_PT`, `LATEX_DIAGRAM_SIZE_PT` | Board sizes, in points |
| `LATEX_CAPTION_STYLES` | Caption styles |
| `LATEX_DOCUMENT_CLASSES`, `LATEX_PAPER_SIZES`, `LATEX_FONT_SIZES` | Document settings |
| `LATEX_COLUMN_RANGE`, `LATEX_MARGIN_RANGE_MM`, `LATEX_MAX_POSITIONS` | Limits |
| `isLatexPackage`, `isLatexBoardSize`, `isLatexCaptionStyle` | Type guards for data from outside |
