# Examples

Runnable examples for [`problemist`](https://www.npmjs.com/package/problemist).

Each file is self-contained. Node.js runs them directly, with no build step:

```bash
node examples/generate-diagram.ts
node examples/edit-position.ts
node examples/themes.ts
node examples/popeye-problem.ts
```

| File | What it shows |
|------|---------------|
| [`generate-diagram.ts`](./generate-diagram.ts) | Render a FEN to a self-contained SVG and write it to disk. |
| [`edit-position.ts`](./edit-position.ts) | Parse a full FEN record, edit the board with the pure board helpers, and serialize it back. |
| [`themes.ts`](./themes.ts) | List board themes and pick a contrast-safe coordinate color. |
| [`popeye-problem.ts`](./popeye-problem.ts) | Read a Popeye problem, print its caption, translate it to French and typeset it as a fairy LaTeX diagram. |

> The examples import from `../src` so they always track the latest source.
> When consuming the published package, import from `problemist` instead.
