# Print-ready images

`generateDiagram` returns SVG, which is the best format for print when your software accepts it. When you need PNG or JPEG, turn the SVG into pixels with a tool of your choice and then write the resolution into the file. This library does not make the pixels itself.

## 1. Choose the size

A board that is 4 inches (10.2 cm) wide at 300 DPI needs 1200 pixels:

```ts
import { generateDiagram, physicalSize } from 'problemist';

physicalSize(1200, 300); // → { inches: 4, mm: 101.6 }

const svg = generateDiagram({ fen: '8/2K5/8/8/8/8/2Q5/2N2k2', size: 1200 });
```

`size` is the board alone. Coordinates, the outline and the frame add a little to the image.

## 2. Make the pixels

- **Browser:** draw the SVG on a `<canvas>` and call `canvas.toBlob()`.
- **Node.js:** use a package such as `sharp` or `@resvg/resvg-js`.

## 3. Write the resolution

Without this step most programs assume 72 or 96 DPI and print the image too large.

```ts
import { changeDPI, physicalSize, readImageDimensions } from 'problemist';

async function preparePrint(image: Blob) {
  const print = await changeDPI(image, 300, 'png');
  const dimensions = readImageDimensions(await print.arrayBuffer());
  return { print, width: dimensions && physicalSize(dimensions.width, 300) };
}
```

`changeDPI` changes the PNG `pHYs` chunk or the JPEG density fields and leaves the pixels alone. It works in Node.js and in the browser.

## Presets

`QUALITY_PRESETS` has four export sizes from 1× (300 DPI) to 4× (1200 DPI) with labels for a menu. See [Images and print sizes](../reference/images.md).
