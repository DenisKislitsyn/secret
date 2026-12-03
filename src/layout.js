export const W = 400;
export const H = 760;
export const MACRO = 4;

const ART_H = 456;

export const SCENE = { x: 8, y: 48, w: 384, h: 528 };
export const FOOT = Math.round((400 * SCENE.h) / ART_H);
export const DIALOG = { x: 8, y: 584, w: 384, h: 168 };

export function placeY(y) {
  return Math.round((y * SCENE.h) / ART_H);
}

export const FONT = 'Press Start 2P';

export const PAGE = 0x1c1216;
export const INK = 0x24160f;
export const PAPER = 0xfff3df;
export const PAPER_DEEP = 0xf0d2ae;
export const LINE = 0x2a1c18;
export const CREAM = 0xfff6ea;
export const MUTED = 0x6b4b3a;

export const SPEAKER_COLOR = {
  denis: 0x3d74a4,
  nika: 0xd25b78,
  barney: 0x8a532c,
  hopper: 0x6f6a62,
  khan: 0x8a532c,
  sheikh: 0xb88a3e,
  misha: 0xb08958,
  narrator: 0x6b4b3a,
};
