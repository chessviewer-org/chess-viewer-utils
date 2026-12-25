# Images and print sizes

The root entry reads image sizes and sets the resolution of PNG and JPEG files. It does not turn SVG into pixels; the [export guide](../guides/export-pipeline.md) shows the whole process.

```ts
import { getQualityPreset, physicalSize } from 'problemist';

physicalSize(1200, 300); // → { inches: 4, mm: 101.6 }
getQualityPreset(2).label; // → 'Print 2× (600 DPI)'
```

| Name | Result |
| --- | --- |
| `changeDPI(blob, dpi, format)` | A promise of a new `Blob` with the resolution written into its header. `format` is `'png'` or `'jpeg'`. The pixels do not change. |
| `readImageDimensions(data)` | `{ width, height }` from PNG or JPEG bytes, or `null` for other data. |
| `physicalSize(pixels, dpi)` | The printed length as `{ inches, mm }`. |
| `QUALITY_PRESETS`, `getQualityPreset(value)` | Export sizes from 1× (300 DPI) to 4× (1200 DPI), and one of them or `null`. |
