export interface QualityPreset {
  value: number;
  label: string;
  description: string;
  mode: 'print' | 'social';
  forceCoordinateBorder: boolean;
  estimatedSize: string;
}

export const QUALITY_PRESETS: QualityPreset[] = [
  { value: 1, label: 'Print 1× (300 DPI)', description: 'Standard print resolution — 300 DPI at physical size', mode: 'print', forceCoordinateBorder: false, estimatedSize: '10-110 KB' },
  { value: 2, label: 'Print 2× (600 DPI)', description: 'High print resolution — 600 DPI at physical size', mode: 'print', forceCoordinateBorder: false, estimatedSize: '50-440 KB' },
  { value: 3, label: 'Social 3× (900 DPI)', description: 'Keeps board size, higher zoom quality — 900 DPI', mode: 'social', forceCoordinateBorder: true, estimatedSize: '170KB-1.5MB' },
  { value: 4, label: 'Max 4× (1200 DPI)', description: 'Keeps board size, maximum zoom quality — 1200 DPI', mode: 'social', forceCoordinateBorder: true, estimatedSize: '300KB-2.7MB' },
];

export function getQualityPreset(value: number): QualityPreset | null {
  return QUALITY_PRESETS.find((preset) => preset.value === value) ?? null;
}
