import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isValidHexColor, sanitizeHexColor } from '../../src/core/validation.ts';
import { isValidArrow, isValidHighlight, renderArrowsSVG, renderCheckIndicatorSVG, renderHighlightsSVG, sanitizeAnnotations } from '../../src/diagram/annotations.ts';
import { bestTextColor, contrastRatio, hexToRgb, relativeLuminance, rgbToHex } from '../../src/diagram/colors.ts';
import { boardOutlineWidth } from '../../src/diagram/pattern.ts';
import { getPieceSVG } from '../../src/diagram/pieces.ts';
import { generateDiagram } from '../../src/diagram/svg.ts';
import { getBoardTheme, listThemeIds, themeContrast, themeCoordinateColor } from '../../src/diagram/themes.ts';
import { FENParseError } from '../../src/fen/notation.ts';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const START_POS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

test('getPieceSVG: all 12 pieces return SVG', () => {
  for (const p of ['P','N','B','R','Q','K','p','n','b','r','q','k']) {
    const svg = getPieceSVG(p);
    assert.ok(svg?.includes('<svg'), `Missing SVG for '${p}'`);
  }
});

test('getPieceSVG: null for invalid', () => {
  assert.equal(getPieceSVG('X'), null);
  assert.equal(getPieceSVG(''), null);
});

test('generateDiagram: valid SVG', () => {
  const svg = generateDiagram({ fen: START_FEN });
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.endsWith('</svg>'));
  assert.ok(svg.includes('viewBox'));
});

test('generateDiagram: piece-placement-only FEN', () => {
  const svg = generateDiagram({ fen: START_POS, size: 300 });
  assert.ok(svg.includes(`width="${300 + boardOutlineWidth(300) * 2}"`));
});

test('generateDiagram: with coordinates', () => {
  const svg = generateDiagram({ fen: START_FEN, showCoords: true });
  assert.ok(svg.includes('<text'));
  assert.ok(svg.includes('>a<'));
  assert.ok(svg.includes('>8<'));
});

test('generateDiagram: flipped changes layout', () => {
  assert.notEqual(generateDiagram({ fen: START_FEN }), generateDiagram({ fen: START_FEN, flipped: true }));
});

test('generateDiagram: custom colors', () => {
  const svg = generateDiagram({ fen: START_FEN, lightSquare: '#ffffff', darkSquare: '#000000' });
  assert.ok(svg.includes('#ffffff'));
  assert.ok(svg.includes('#000000'));
});

test('generateDiagram: with frame', () => {
  const svg = generateDiagram({ fen: START_FEN, showFrame: true });
  assert.ok(svg.includes('#333333'));
});

test('generateDiagram: throws on invalid FEN', () => {
  assert.throws(() => generateDiagram({ fen: 'invalid' }), FENParseError);
});

test('generateDiagram: XSS-safe label', () => {
  const svg = generateDiagram({ fen: START_FEN, label: '<script>alert(1)</script>' });
  assert.ok(!svg.includes('<script>'));
  assert.ok(svg.includes('&lt;script&gt;'));
});

test('generateDiagram: invalid color falls back to default', () => {
  const svg = generateDiagram({ fen: START_FEN, lightSquare: 'not-a-color' });
  assert.ok(svg.includes('#f0d9b5'));
});

test('generateDiagram: coordinate color is configurable', () => {
  const svg = generateDiagram({ fen: START_FEN, showCoords: true, coordColor: '#ffffff' });
  assert.ok(svg.includes('fill="#ffffff"'));
});

test('generateDiagram: coordinate color defaults to black', () => {
  const svg = generateDiagram({ fen: START_FEN, showCoords: true });
  assert.ok(svg.includes('fill="#000000"'));
});

test('generateDiagram: invalid coordinate color falls back to black', () => {
  const svg = generateDiagram({ fen: START_FEN, showCoords: true, coordColor: 'nope' });
  assert.ok(svg.includes('fill="#000000"'));
});

test('generateDiagram: inner coordinate style draws labels without a border', () => {
  const bordered = generateDiagram({ fen: START_FEN, showCoords: true, coordStyle: 'border' });
  const inner = generateDiagram({ fen: START_FEN, showCoords: true, coordStyle: 'inner' });
  assert.ok(inner.includes('>a<'));
  assert.ok(inner.includes('>8<'));
  assert.notEqual(bordered, inner);
  const innerWidthMatch = inner.match(/width="(\d+)"/);
  assert.equal(innerWidthMatch?.[1], String(400 + boardOutlineWidth(400) * 2));
});

test('generateDiagram: inner coordinates default to border style', () => {
  const withoutStyle = generateDiagram({ fen: START_FEN, showCoords: true });
  const withBorderStyle = generateDiagram({ fen: START_FEN, showCoords: true, coordStyle: 'border' });
  assert.equal(withoutStyle, withBorderStyle);
});

test('generateDiagram: coordColor accepts "white"/"black" names', () => {
  const white = generateDiagram({ fen: START_FEN, showCoords: true, coordColor: 'white' });
  assert.ok(white.includes('fill="#ffffff"'));
  const black = generateDiagram({ fen: START_FEN, showCoords: true, coordColor: 'black' });
  assert.ok(black.includes('fill="#000000"'));
});

test('hexToRgb: known values', () => {
  assert.deepEqual(hexToRgb('#ff0000'), { r: 255, g: 0, b: 0 });
  assert.deepEqual(hexToRgb('#000000'), { r: 0, g: 0, b: 0 });
  assert.deepEqual(hexToRgb('#ffffff'), { r: 255, g: 255, b: 255 });
});

test('hexToRgb: invalid returns zeros', () => {
  assert.deepEqual(hexToRgb('bad'), { r: 0, g: 0, b: 0 });
});

test('rgbToHex: round-trip', () => {
  assert.equal(rgbToHex(255, 0, 0), '#ff0000');
  assert.equal(rgbToHex(0, 0, 0), '#000000');
});

test('relativeLuminance: black=0, white=1', () => {
  assert.ok(Math.abs(relativeLuminance('#000000') - 0) < 0.001);
  assert.ok(Math.abs(relativeLuminance('#ffffff') - 1) < 0.001);
});

test('contrastRatio: black/white = 21', () => {
  assert.ok(Math.abs(contrastRatio('#000000', '#ffffff') - 21) < 0.1);
});

test('contrastRatio: same color = 1', () => {
  assert.ok(Math.abs(contrastRatio('#aabbcc', '#aabbcc') - 1) < 0.01);
});

test('bestTextColor: dark bg → white, light bg → black', () => {
  assert.equal(bestTextColor('#000000'), 'white');
  assert.equal(bestTextColor('#ffffff'), 'black');
});

test('isValidHexColor', () => {
  assert.equal(isValidHexColor('#f0d9b5'), true);
  assert.equal(isValidHexColor('#FFF'), false);
  assert.equal(isValidHexColor('red'), false);
  assert.equal(isValidHexColor(''), false);
});

test('sanitizeHexColor: fallback on invalid', () => {
  assert.equal(sanitizeHexColor('bad', '#aabbcc'), '#aabbcc');
  assert.equal(sanitizeHexColor('#123456'), '#123456');
});

test('getBoardTheme: known and unknown', () => {
  assert.equal(getBoardTheme('classic')?.name, 'Classic');
  assert.equal(getBoardTheme('nope'), null);
});

test('listThemeIds: includes classic', () => {
  assert.ok(listThemeIds().includes('classic'));
});

test('themeContrast: positive ratio', () => {
  const theme = getBoardTheme('classic')!;
  assert.ok(themeContrast(theme) > 1);
});

test('themeCoordinateColor: returns black or white', () => {
  const theme = getBoardTheme('classic')!;
  assert.ok(['black', 'white'].includes(themeCoordinateColor(theme)));
});

test('isValidHighlight: accepts valid, rejects bad square/color/style', () => {
  assert.equal(isValidHighlight({ square: 'e4' }), true);
  assert.equal(isValidHighlight({ square: 'e4', color: '#ff0000', style: 'ring' }), true);
  assert.equal(isValidHighlight({ square: 'z9' }), false);
  assert.equal(isValidHighlight({ square: 'e4', color: 'red' }), false);
  assert.equal(isValidHighlight({ square: 'e4', style: 'glow' as never }), false);
});

test('isValidArrow: accepts valid, rejects bad squares/degenerate/color', () => {
  assert.equal(isValidArrow({ from: 'e2', to: 'e4' }), true);
  assert.equal(isValidArrow({ from: 'e2', to: 'e2' }), false);
  assert.equal(isValidArrow({ from: 'e2', to: 'z9' }), false);
  assert.equal(isValidArrow({ from: 'e2', to: 'e4', color: 'not-a-color' }), false);
});

test('sanitizeAnnotations: drops invalid entries, keeps valid ones', () => {
  const result = sanitizeAnnotations({
    highlights: [{ square: 'e4' }, { square: 'bad' }],
    arrows: [{ from: 'e2', to: 'e4' }, { from: 'a1', to: 'a1' }],
    check: { square: 'e1' },
  });
  assert.equal(result.highlights?.length, 1);
  assert.equal(result.arrows?.length, 1);
  assert.equal(result.check?.square, 'e1');
});

test('sanitizeAnnotations: omits empty keys entirely', () => {
  const result = sanitizeAnnotations({ highlights: [{ square: 'bad' }] });
  assert.equal(result.highlights, undefined);
  assert.deepEqual(result, {});
});

test('renderHighlightsSVG: fill and ring styles produce markup', () => {
  const toPixel = () => ({ x: 0, y: 0 });
  const fillSvg = renderHighlightsSVG([{ square: 'e4', style: 'fill' }], toPixel, 50);
  assert.match(fillSvg, /<rect/);
  assert.match(fillSvg, /fill-opacity="0.55"/);
  const ringSvg = renderHighlightsSVG([{ square: 'e4', style: 'ring' }], toPixel, 50);
  assert.match(ringSvg, /stroke=/);
  assert.equal(renderHighlightsSVG([{ square: 'bad' }], toPixel, 50), '');
});

test('renderArrowsSVG: produces a line and marker per valid arrow', () => {
  const toPixel = (sq: string) => (sq === 'e2' ? { x: 0, y: 50 } : { x: 0, y: 0 });
  const svg = renderArrowsSVG([{ from: 'e2', to: 'e4' }], toPixel, 50);
  assert.match(svg, /<line/);
  assert.match(svg, /<marker/);
  assert.equal(renderArrowsSVG([{ from: 'e2', to: 'e2' }], toPixel, 50), '');
});

test('renderCheckIndicatorSVG: produces a radial gradient and circle', () => {
  const toPixel = () => ({ x: 0, y: 0 });
  const svg = renderCheckIndicatorSVG({ square: 'e1', type: 'check' }, toPixel, 50);
  assert.match(svg, /radialGradient/);
  assert.match(svg, /<circle/);
  assert.equal(renderCheckIndicatorSVG({ square: 'bad' }, toPixel, 50), '');
});

test('generateDiagram: renders with annotations without throwing', () => {
  const svg = generateDiagram({
    fen: START_FEN,
    annotations: {
      highlights: [{ square: 'e2', style: 'fill' }, { square: 'e4', style: 'ring' }],
      arrows: [{ from: 'e2', to: 'e4' }],
      check: { square: 'e8', type: 'check' },
    },
  });
  assert.match(svg, /<svg/);
  assert.match(svg, /<marker/);
  assert.match(svg, /radialGradient/);
});
