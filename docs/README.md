# Documentation

Start with the [project README](../README.md) for installation and a first example.

## Reference

One page per topic, with every export of the package.

| Page | Import | Content |
| --- | --- | --- |
| [Popeye problems](./reference/popeye.md) | `problemist/popeye` | Read, write, check, translate and solve problems |
| [Fairy pieces and boards](./reference/fairy.md) | `problemist/fairy` | Fairy FEN, piece names, transforms |
| [Legal moves](./reference/rules.md) | `problemist/rules` | Moves, SAN, UCI, supported fairy pieces |
| [LaTeX](./reference/latex.md) | `problemist/latex` | Diagrams and collections |
| [PGN games](./reference/pgn.md) | `problemist/pgn` | Games with variations |
| [FEN](./reference/fen.md) | `problemist` | Reading, writing and validation |
| [Boards](./reference/boards.md) | `problemist` | Editing, drag and drop, coordinates |
| [Diagrams](./reference/diagrams.md) | `problemist` | SVG boards, annotations, themes |
| [Images and print sizes](./reference/images.md) | `problemist` | DPI and image dimensions |

## Guides

- [Rendering diagrams](./guides/rendering-diagrams.md): themes, coordinates and problem-book style
- [Editing positions](./guides/editing-positions.md): read, change and write a position
- [Print-ready images](./guides/export-pipeline.md): from SVG to PNG or JPEG at the right size
- [LaTeX export](./guides/latex-export.md): layouts, caption styles and installation

## Project

- [Architecture](./architecture/overview.md): modules, design and build
- [Publishing](../PUBLISHING.md): how a release is made

Every example in the README, the guides and the reference runs in the test suite, and the result it shows is checked.
