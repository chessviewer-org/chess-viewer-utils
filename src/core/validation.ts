export function isValidHexColor(color: unknown): color is string {
  if (!color || typeof color !== 'string') return false;
  return /^#[0-9A-Fa-f]{6}$/.test(color);
}

export function sanitizeHexColor(color: unknown, fallback = '#ffffff'): string {
  return isValidHexColor(color) ? color : fallback;
}

