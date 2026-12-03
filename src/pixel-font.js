// Press Start 2P, сведённый в атлас 1:1. На экране он только увеличивается
// целыми множителями, поэтому квадратики шрифта не размываются.

import { BitmapFont, Cache, CanvasSource, Texture } from 'pixi.js';
import { FONT } from './layout.js';

const NATIVE = 8;
const SAMPLE = 8;
const DRAW = NATIVE * SAMPLE;

export const pixelFont = { lineHeight: 10 };

function charset() {
  let text = '';
  for (let code = 32; code <= 126; code += 1) text += String.fromCharCode(code);
  for (let code = 0x0410; code <= 0x044f; code += 1) text += String.fromCharCode(code);
  text += 'Ёё«»—–…„“”‘’№';
  return [...new Set(text)];
}

function measureContext() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.font = `${DRAW}px "${FONT}"`;
  context.textBaseline = 'alphabetic';
  return context;
}

function drawGlyph(ch, ascent, pad) {
  const probe = measureContext();
  const metrics = probe.measureText(ch);
  const advance = Math.max(1, Math.round(metrics.width / SAMPLE));
  const width = Math.ceil(metrics.width + pad * 2);
  const height = Math.ceil(ascent + (metrics.fontBoundingBoxDescent || SAMPLE) + pad);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.font = `${DRAW}px "${FONT}"`;
  context.textBaseline = 'alphabetic';
  context.fillStyle = '#ffffff';
  context.imageSmoothingEnabled = false;
  context.fillText(ch, pad, ascent);
  return { canvas, context, advance, metrics };
}

function findPhase(image, width, height) {
  let bestX = Math.floor(SAMPLE / 2);
  let bestY = Math.floor(SAMPLE / 2);
  let bestScore = -1;
  for (let py = 0; py < SAMPLE; py += 1) {
    for (let px = 0; px < SAMPLE; px += 1) {
      let decisive = 0;
      let blocks = 0;
      for (let y = py; y < height; y += SAMPLE) {
        for (let x = px; x < width; x += SAMPLE) {
          const alpha = image.data[(y * width + x) * 4 + 3];
          const near = image.data[(Math.min(height - 1, y + 1) * width + x) * 4 + 3];
          if (alpha < 16 && near < 16) continue;
          blocks += 1;
          if (alpha < 24 || alpha > 230) decisive += 1;
        }
      }
      const score = blocks ? decisive / blocks : 0;
      if (score > bestScore) {
        bestScore = score;
        bestX = px;
        bestY = py;
      }
    }
  }
  return { x: bestX, y: bestY };
}

function downsample(image, width, height, phase) {
  const outW = Math.ceil(width / SAMPLE);
  const outH = Math.ceil(height / SAMPLE);
  const alpha = new Uint8Array(outW * outH);
  for (let oy = 0; oy < outH; oy += 1) {
    for (let ox = 0; ox < outW; ox += 1) {
      const sx = Math.min(width - 1, ox * SAMPLE + phase.x);
      const sy = Math.min(height - 1, oy * SAMPLE + phase.y);
      alpha[oy * outW + ox] = image.data[(sy * width + sx) * 4 + 3] > 140 ? 1 : 0;
    }
  }
  return { alpha, outW, outH };
}

function trim(alpha, outW, outH, pad, phase) {
  let minX = outW;
  let minY = outH;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < outH; y += 1) {
    for (let x = 0; x < outW; x += 1) {
      if (!alpha[y * outW + x]) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return null;
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const pixels = new Uint8Array(w * h);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) pixels[y * w + x] = alpha[(y + minY) * outW + x + minX];
  }
  const pen = Math.round((pad - phase.x) / SAMPLE);
  return { pixels, w, h, xOffset: minX - pen, yOffset: minY };
}

function pack(glyphs) {
  const gap = 1;
  let size = 128;
  while (size <= 1024) {
    let x = gap;
    let y = gap;
    let row = 0;
    const placed = [];
    let fits = true;
    for (const glyph of glyphs) {
      if (x + glyph.w + gap > size) {
        x = gap;
        y += row + gap;
        row = 0;
      }
      if (y + glyph.h + gap > size) {
        fits = false;
        break;
      }
      placed.push({ ...glyph, ax: x, ay: y });
      row = Math.max(row, glyph.h);
      x += glyph.w + gap;
    }
    if (fits) return { size, placed };
    size *= 2;
  }
  throw new Error('pixel font atlas overflow');
}

export async function installPixelFont() {
  await document.fonts.load(`400 ${DRAW}px "${FONT}"`);
  await document.fonts.ready;
  if (!document.fonts.check(`400 ${DRAW}px "${FONT}"`)) {
    throw new Error(`Шрифт ${FONT} не загрузился`);
  }

  const probe = measureContext();
  const box = probe.measureText('Ну');
  const ascent = Math.ceil(box.fontBoundingBoxAscent || box.actualBoundingBoxAscent || DRAW);
  const pad = SAMPLE * 2;
  const reference = drawGlyph('Н', ascent, pad);
  const refImage = reference.context.getImageData(0, 0, reference.canvas.width, reference.canvas.height);
  const phase = findPhase(refImage, reference.canvas.width, reference.canvas.height);

  const glyphs = [];
  let lineHeight = Math.round((ascent + (box.fontBoundingBoxDescent || 0)) / SAMPLE) + 1;
  for (const ch of charset()) {
    if (ch === ' ') {
      const metrics = probe.measureText(' ');
      glyphs.push({
        ch,
        pixels: new Uint8Array(1),
        w: 1,
        h: 1,
        xOffset: 0,
        yOffset: 0,
        advance: Math.max(1, Math.round(metrics.width / SAMPLE)),
        blank: true,
      });
      continue;
    }
    const drawn = drawGlyph(ch, ascent, pad);
    const image = drawn.context.getImageData(0, 0, drawn.canvas.width, drawn.canvas.height);
    const grid = downsample(image, drawn.canvas.width, drawn.canvas.height, phase);
    const tight = trim(grid.alpha, grid.outW, grid.outH, pad, phase);
    if (!tight) {
      glyphs.push({
        ch,
        pixels: new Uint8Array(1),
        w: 1,
        h: 1,
        xOffset: 0,
        yOffset: 0,
        advance: drawn.advance,
        blank: true,
      });
      continue;
    }
    lineHeight = Math.max(lineHeight, tight.yOffset + tight.h + 1);
    glyphs.push({ ch, ...tight, advance: drawn.advance, blank: false });
  }

  const { size, placed } = pack(glyphs);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const image = context.createImageData(size, size);
  const chars = {};
  for (const glyph of placed) {
    if (!glyph.blank) {
      for (let y = 0; y < glyph.h; y += 1) {
        for (let x = 0; x < glyph.w; x += 1) {
          if (!glyph.pixels[y * glyph.w + x]) continue;
          const index = ((glyph.ay + y) * size + glyph.ax + x) * 4;
          image.data[index] = 255;
          image.data[index + 1] = 255;
          image.data[index + 2] = 255;
          image.data[index + 3] = 255;
        }
      }
    }
    chars[glyph.ch] = {
      id: glyph.ch.codePointAt(0),
      page: 0,
      x: glyph.ax,
      y: glyph.ay,
      width: glyph.blank ? 0 : glyph.w,
      height: glyph.blank ? 0 : glyph.h,
      xOffset: glyph.xOffset,
      yOffset: glyph.yOffset,
      xAdvance: glyph.advance,
      kerning: {},
    };
  }
  context.putImageData(image, 0, 0);

  const source = new CanvasSource({
    resource: canvas,
    resolution: 1,
    scaleMode: 'nearest',
    autoGenerateMipmaps: false,
  });
  source.scaleMode = 'nearest';
  source.autoGenerateMipmaps = false;
  const page = new Texture({ source });
  const font = new BitmapFont({
    textures: [page],
    data: {
      pages: [{ id: 0 }],
      chars,
      fontSize: lineHeight,
      lineHeight,
      fontFamily: FONT,
      baseLineOffset: 0,
      distanceField: { type: 'none', range: 0 },
    },
  });
  font.baseMeasurementFontSize = NATIVE;
  font.baseRenderedFontSize = NATIVE;
  font.fontMetrics.fontSize = lineHeight;
  font.applyFillAsTint = true;
  pixelFont.lineHeight = lineHeight;
  Cache.set(`${FONT}-bitmap`, font);
}
