# Popeye problems

`problemist/popeye` reads, writes, checks and translates [Popeye](https://github.com/thomas-maeder/popeye) problems, and connects a program to the solver. It follows Popeye 4.103 (`POPEYE_VERSION`). The solver itself is not included.

## Example

```ts
import { compositionCaption, parsePopeye, translatePopeye } from 'problemist/popeye';

const problem = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

const { board, commands } = parsePopeye(problem);
board[2][2]; // → 'w@G'
commands; // → [{ keyword: 'stipulation', value: 'h#2' }]

compositionCaption(problem); // → ['h#2 (3+2)', 'Grasshopper (G): c6']
translatePopeye(problem, 'fr');
// → DebutProbleme
//   pieces Blanc Rd8 Sc6 Ca6 Noir Ra8 Pa2
//   enonce h#2
//   FinProbleme
```

## Documents

| Function | Result |
| --- | --- |
| `isPopeye(text)` | `true` when the text starts like a Popeye problem in English, French or German. |
| `parsePopeye(text)` | One problem as a `board`, its `commands` in English, `fenMetadata`, `symbols` and `language`. Throws an `Error` that names the problem. |
| `serializePopeye(board, context?)` | Popeye text from a board and commands. |
| `popeyeProblems(text)` | The separate problems of a file that uses `NextProblem`. |
| `popeyeStipulation(commands)` | The last stipulation command, or `undefined`. |
| `popeyeLanguage(text)` | `'en'`, `'fr'`, `'de'` or `null`. |
| `translatePopeye(text, language?)` | The text with keywords and piece letters translated. The default is English. |

`parsePopeye` accepts one problem at a time, up to `MAX_COMPOSITION_LENGTH` characters. Split longer files with `popeyeProblems`.

For your own parser there are `emptyBoard()`, `squareIndices(square)`, `parsePieces(text, board)` and `parseForsyth(text, board)`. The last two change the board they receive.

## Captions

| Function | Result |
| --- | --- |
| `compositionCaption(text)` | The lines printed under a diagram: credits, stipulation with piece count, conditions, twins, remarks and fairy pieces. |
| `compositionSummary(text)` | The same information as separate fields, or `null` for other text. |
| `compositionPieces(text)` | The fairy pieces on the board with their label and squares. |
| `compositionCaptionLayout(text, boardWidth)` | The caption wrapped to a board width, with sizes for drawing. |
| `pieceCount(board)` | `(white+black)`, or `(white+black+neutral)`. |
| `compositionSymbolSVG(type, color, rotation?)` | A diagram mark as SVG. |
| `isCompositionSymbol(type)`, `isTurnSymmetric(type)` | Whether a type is a diagram mark, and whether it looks the same after a quarter turn. |

## Problem forms

These functions connect a form with separate fields to a problem.

| Function | Result |
| --- | --- |
| `readProblem(commandsJson)` | The form fields from a JSON string of commands, or empty fields for `null`. |
| `applyProblem(text, fields)` | `{ value }` with the updated Popeye text, or `{ error }` with the `field` and a `message`. |
| `isProblemDirty(a, b)` | `true` when two sets of fields differ. |
| `problemStatus(error, dirty, applied)` | A state and a short English message for the form. |

`METADATA_KEYS` lists the text fields: author, title, origin, remark and twin.

## Keywords

Popeye accepts any unambiguous abbreviation, and these functions do too.

```ts
import { CONDITION_GRAMMAR, popeyeCondition, selectedKeywords, unknownKeyword } from 'problemist/popeye';

popeyeCondition('madr'); // → 'Madrasi'
[...selectedKeywords('Circe Madrasi', CONDITION_GRAMMAR)]; // → ['Circe', 'Madrasi']
unknownKeyword('Circe\nNonsense', CONDITION_GRAMMAR); // → { line: 2, token: 'Nonsense' }
```

| Function | Result |
| --- | --- |
| `popeyeCondition(token)`, `popeyeOption(token)` | The full keyword, or `null` when it is unknown or ambiguous. |
| `popeyeLookup(table, token)` | The same for any keyword table. |
| `keywordSegments(line, grammar)` | One line split into keywords with their arguments. |
| `keywordItems(text, grammar)`, `itemsText(items)` | Text split into items, and items joined into text. |
| `selectedKeywords(text, grammar)` | The set of keywords in use. |
| `unknownKeyword(text, grammar)` | The first line that does not start with a known keyword, or `null`. |

Use `CONDITION_GRAMMAR` for conditions and `OPTION_GRAMMAR` for options.

| Constant | Content |
| --- | --- |
| `POPEYE_CONDITIONS`, `POPEYE_OPTIONS` | Names with their syntax, for menus |
| `POPEYE_GOALS` | Goals such as `#` and `=` with an example and a description |
| `POPEYE_TWINNINGS`, `POPEYE_TWIN_TEMPLATES`, `POPEYE_ZERO_TEMPLATE` | Twin keywords and ready-made lines |
| `POPEYE_COMMANDS`, `POPEYE_COLOURS`, `POPEYE_PROBLEM_END`, `POPEYE_TWIN_END` | Words of the input language |
| `POPEYE_CONDITION_TABLE`, `POPEYE_EXTRA_CONDITIONS`, `POPEYE_CONDITION_VARIANTS`, `POPEYE_OPTION_TABLE` | The raw keyword tables |
| `POPEYE_FOREIGN_TABLES` | The French and German tables |

## Solving with Popeye

Build the input, run Popeye in your program, then read its output.

```ts
import { analysisProblemError, buildAnalysisInput, DEFAULT_ANALYSIS_SETTINGS, solutionLines } from 'problemist/popeye';

const problem = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

const input = buildAnalysisInput(problem, 'h#2', DEFAULT_ANALYSIS_SETTINGS);
// → BeginProblem…MaxSolutions 3…EndProblem

const output = `
  1.a2-a1=G Kd8-c8   2.Ga1-a7 Sa6-c7 #

solution finished.`;

analysisProblemError(output); // → undefined
solutionLines(output).map((line) => line.key);
// → ['1.a2-a1=G Kd8-c8   2.Ga1-a7 Sa6-c7 #']
```

| Function | Result |
| --- | --- |
| `buildAnalysisInput(text, stipulation, settings)` | Popeye input for a FEN or problem. Throws when the position or stipulation is not valid, or a piece has no movement rules. |
| `solutionLines(output, positions?)` | The key moves with their variations and twin. |
| `analysisProblemError(output)` | The line in which Popeye reports a problem, or `undefined`. |
| `compositionStipulation(text)` | The problem's stipulation, or `'#2'` when it has none. |
| `popeyeFenOptions(fen)` | Popeye options for the castling and en passant fields of a FEN. |
| `assertNativePieces(board)` | Throws when a piece is only a drawing, such as a rotated bishop. |
| `decodePreviewMove(value)` | A board after a move, from ChessViewer's build of Popeye, or `null`. |

`DEFAULT_ANALYSIS_SETTINGS` asks for up to 3 solutions with variations and threats. `seconds` and `memoryMb` are not written to the input; apply them when you start Popeye. `positions` is optional and holds the decoded moves of a Popeye build that reports boards, such as ChessViewer's.
