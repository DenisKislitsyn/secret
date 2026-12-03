import { SCENE } from './layout.js';
import { mix } from './pixels.js';

const MACRO = 4;
const MW = SCENE.w / MACRO;
const MH = SCENE.h / MACRO;

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * MACRO, y * MACRO, w * MACRO, h * MACRO);
}

function sky(ctx, top, bottom, until = 98) {
  for (let y = 0; y < until; y += 1) {
    px(ctx, 0, y, MW, 1, mix(top, bottom, y / until));
  }
}

function ground(ctx, color, from = 98) {
  px(ctx, 0, from, MW, MH - from, color);
}

function stars(ctx, seed, count, color, yMax) {
  let state = seed;
  const next = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
  for (let i = 0; i < count; i += 1) {
    px(ctx, Math.floor(next() * MW), Math.floor(next() * yMax), 1, 1, color);
  }
}

function blob(ctx, cx, cy, radius, color) {
  for (let y = -radius; y <= radius; y += 1) {
    for (let x = -radius; x <= radius; x += 1) {
      if (x * x + y * y <= radius * radius) px(ctx, cx + x, cy + y, 1, 1, color);
    }
  }
}

function heart(ctx, ox, oy, scale, color) {
  const rows = [
    '..rr.rr..',
    '.rrrrrrr.',
    'rrrrrrrrr',
    'rrrrrrrrr',
    '.rrrrrrr.',
    '..rrrrr..',
    '...rrr...',
    '....r....',
  ];
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === 'r') px(ctx, ox + x * scale, oy + y * scale, scale, scale, color);
    });
  });
}

function windows(ctx, x, y, cols, rows, wall, glass) {
  px(ctx, x, y, cols * 4 + 2, rows * 5 + 2, wall);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      px(ctx, x + 1 + col * 4, y + 1 + row * 5, 2, 3, glass);
    }
  }
}

function tree(ctx, x, groundY) {
  px(ctx, x + 2, groundY - 10, 2, 10, '#6b422c');
  px(ctx, x, groundY - 18, 6, 6, '#2f6a45');
  px(ctx, x + 1, groundY - 22, 4, 5, '#3e7d52');
}

function bump(ctx, x, base, width, height, color) {
  for (let i = 0; i < height; i += 1) {
    const inset = Math.floor((i / height) * width * 0.42);
    px(ctx, x + inset, base - i, Math.max(1, width - inset * 2), 1, color);
  }
}

function house(ctx, x, y, w, h, wall, roof) {
  px(ctx, x, y + 4, w, h - 4, wall);
  px(ctx, x - 1, y + 3, w + 2, 2, roof);
  px(ctx, x + 1, y, w - 2, 3, roof);
  px(ctx, x + 2, y + 8, 3, 4, '#f2d36b');
  px(ctx, x + w - 5, y + 8, 3, 4, '#f2d36b');
}

const painters = {
  cover(ctx) {
    sky(ctx, '#2a1740', '#c46b7a', 98);
    stars(ctx, 7, 28, '#fff6ea', 70);
    blob(ctx, 74, 22, 4, '#f4e2b0');
    heart(ctx, 34, 50, 3, '#e23d38');
    ground(ctx, '#6b3a48');
    px(ctx, 0, 98, MW, 2, '#8a4d5e');
  },
  road(ctx) {
    sky(ctx, '#14182e', '#3a4e78', 78);
    stars(ctx, 3, 16, '#d5e4f4', 40);
    windows(ctx, 4, 28, 3, 4, '#24283d', '#f2d36b');
    windows(ctx, 78, 22, 3, 5, '#2a3148', '#9fd0ea');
    px(ctx, 46, 40, 4, 38, '#3a3f36');
    px(ctx, 47, 48, 2, 4, '#7dcea0');
    px(ctx, 47, 56, 2, 3, '#2a1c18');
    ground(ctx, '#2a3140', 78);
    px(ctx, 0, 86, MW, 2, '#f4e4c4');
    px(ctx, 10, 90, 8, 2, '#f4e4c4');
    px(ctx, 30, 90, 8, 2, '#f4e4c4');
    px(ctx, 50, 90, 8, 2, '#f4e4c4');
    px(ctx, 70, 90, 8, 2, '#f4e4c4');
  },
  cafe(ctx) {
    px(ctx, 0, 0, MW, MH, '#f3d2a4');
    px(ctx, 0, 0, MW, 18, '#e8bc90');
    for (let x = 0; x < MW; x += 8) {
      px(ctx, x, 0, 4, 5, '#e23d38');
    }
    px(ctx, 18, 7, 60, 12, '#6b3a32');
    px(ctx, 20, 9, 56, 8, '#4e2c2a');
    px(ctx, 8, 28, 24, 18, '#8ec8ea');
    px(ctx, 10, 30, 20, 14, '#d8eef8');
    px(ctx, 36, 26, 1, 10, '#6b422c');
    px(ctx, 33, 36, 7, 4, '#f2d36b');
    px(ctx, 62, 26, 1, 10, '#6b422c');
    px(ctx, 59, 36, 7, 4, '#f2d36b');
    px(ctx, 78, 30, 10, 16, '#6b8f4e');
    ground(ctx, '#c48a5a', 96);
    px(ctx, 0, 96, MW, 2, '#8a5134');
  },
  walk(ctx) {
    sky(ctx, '#8ec8ea', '#f8e2c0', 98);
    windows(ctx, 4, 24, 4, 5, '#d8c2a4', '#fff6ea');
    windows(ctx, 70, 18, 4, 6, '#c9b29a', '#d5ecf4');
    tree(ctx, 40, 98);
    tree(ctx, 54, 98);
    ground(ctx, '#b7c48a', 90);
    px(ctx, 0, 98, MW, 16, '#d7d0c4');
    px(ctx, 0, 98, MW, 2, '#b7b1a6');
  },
  sport(ctx) {
    sky(ctx, '#7ec0ea', '#fff0d2', 98);
    windows(ctx, 4, 28, 3, 6, '#d2c2ae', '#fff6ea');
    windows(ctx, 74, 24, 3, 7, '#d2c2ae', '#fff6ea');
    px(ctx, 30, 32, 36, 68, '#f4e4c4');
    px(ctx, 36, 40, 7, 7, '#9fd0ea');
    px(ctx, 53, 40, 7, 7, '#9fd0ea');
    px(ctx, 36, 52, 7, 7, '#9fd0ea');
    px(ctx, 53, 52, 7, 7, '#9fd0ea');
    px(ctx, 40, 68, 16, 32, '#e23d38');
    px(ctx, 46, 78, 2, 12, '#f4e4c4');
    ground(ctx, '#d9d3c8', 96);
  },
  depart(ctx) {
    sky(ctx, '#9fd0ea', '#f8e2c0', 82);
    windows(ctx, 4, 30, 3, 4, '#d8c2a4', '#fff6ea');
    px(ctx, 58, 62, 28, 10, '#f0e2c4');
    px(ctx, 64, 56, 16, 8, '#d5ecf4');
    px(ctx, 60, 70, 6, 6, '#2a1c18');
    px(ctx, 78, 70, 6, 6, '#2a1c18');
    ground(ctx, '#c5bea8', 80);
    px(ctx, 0, 88, MW, 2, '#f4e4c4');
  },
  'wait-room'(ctx) {
    px(ctx, 0, 0, MW, MH, '#24344a');
    px(ctx, 58, 16, 28, 36, '#9fd0ea');
    px(ctx, 60, 18, 24, 32, '#d7eef8');
    px(ctx, 70, 16, 2, 36, '#6a7e90');
    px(ctx, 58, 32, 28, 2, '#6a7e90');
    px(ctx, 18, 78, 28, 16, '#3c4e68');
    px(ctx, 14, 70, 8, 12, '#e2b143');
    px(ctx, 16, 62, 4, 8, '#f2d36b');
    ground(ctx, '#1c2838', 96);
  },
  hall(ctx) {
    px(ctx, 0, 0, MW, MH, '#f0d2b0');
    px(ctx, 34, 18, 28, 80, '#8a5134');
    px(ctx, 38, 24, 20, 28, '#f4e4c4');
    px(ctx, 46, 58, 2, 8, '#e2b143');
    px(ctx, 8, 30, 2, 16, '#6b422c');
    px(ctx, 6, 32, 6, 4, '#d25b78');
    px(ctx, 6, 38, 6, 4, '#3d74a4');
    ground(ctx, '#c48a5a', 98);
    px(ctx, 20, 100, 56, 6, '#8a3d3d');
  },
  evening(ctx) {
    sky(ctx, '#f08a6a', '#5a2a58', 98);
    blob(ctx, 78, 20, 4, '#fff0c8');
    tree(ctx, 8, 98);
    tree(ctx, 20, 98);
    tree(ctx, 70, 98);
    px(ctx, 40, 88, 24, 6, '#6b422c');
    px(ctx, 42, 94, 2, 8, '#6b422c');
    px(ctx, 60, 94, 2, 8, '#6b422c');
    ground(ctx, '#6e8a58', 96);
  },
  highway(ctx) {
    sky(ctx, '#f2a15a', '#f8e2b0', 70);
    px(ctx, 0, 70, MW, 28, '#e2b56a');
    px(ctx, 0, 78, MW, 8, '#c48a3a');
    px(ctx, 8, 62, 26, 12, '#3e6b4f');
    px(ctx, 12, 56, 16, 8, '#d5ecf4');
    px(ctx, 10, 72, 5, 5, '#2a1c18');
    px(ctx, 26, 72, 5, 5, '#2a1c18');
    ground(ctx, '#6d6a62', 96);
    px(ctx, 0, 100, MW, 2, '#f4e4c4');
  },
  forest(ctx) {
    sky(ctx, '#b7dff2', '#e7f6ea', 100);
    bump(ctx, 0, 92, 40, 22, '#3e7d52');
    bump(ctx, 28, 96, 46, 28, '#4e9460');
    bump(ctx, 58, 94, 42, 24, '#67a86e');
    tree(ctx, 8, 96);
    tree(ctx, 18, 98);
    tree(ctx, 48, 96);
    px(ctx, 81, 66, 2, 32, '#6a4328');
    px(ctx, 72, 58, 22, 8, '#f4e4c4');
    px(ctx, 73, 59, 20, 6, '#fff6ea');
    ground(ctx, '#8fb56a', 96);
    px(ctx, 30, 100, 28, 14, '#d8c49a');
  },
  montage(ctx) {
    px(ctx, 0, 0, MW, MH, '#1c1216');
    const cells = [
      [2, 2],
      [49, 2],
      [2, 58],
      [49, 58],
    ];
    cells.forEach(([x, y], index) => {
      px(ctx, x, y, 45, 54, '#2a1c18');
      px(ctx, x + 1, y + 1, 43, 46, index === 0 ? '#1c2438' : '#f8e7cf');
      px(ctx, x + 1, y + 47, 43, 6, '#fff3df');
      if (index === 0) {
        px(ctx, x + 8, y + 6, 28, 16, '#f4e4c4');
        px(ctx, x + 12, y + 28, 6, 8, '#3d74a4');
        px(ctx, x + 24, y + 28, 6, 8, '#d25b78');
      }
      if (index === 1) {
        px(ctx, x + 4, y + 20, 36, 2, '#f4f0ea');
        px(ctx, x + 21, y + 8, 2, 24, '#f4f0ea');
        px(ctx, x + 30, y + 10, 5, 5, '#e2b143');
      }
      if (index === 2) {
        px(ctx, x + 6, y + 6, 16, 16, '#24344a');
        px(ctx, x + 14, y + 10, 4, 4, '#fff6ea');
        px(ctx, x + 8, y + 28, 28, 8, '#8a5134');
        px(ctx, x + 12, y + 24, 4, 4, '#f4f0ea');
        px(ctx, x + 24, y + 24, 4, 4, '#f4f0ea');
      }
      if (index === 3) {
        px(ctx, x + 6, y + 24, 30, 8, '#3d74a4');
        px(ctx, x + 10, y + 18, 16, 8, '#d5ecf4');
        px(ctx, x + 28, y + 14, 6, 10, '#e23d38');
        px(ctx, x + 8, y + 30, 5, 5, '#2a1c18');
        px(ctx, x + 26, y + 30, 5, 5, '#2a1c18');
      }
    });
  },
  ossetia(ctx) {
    sky(ctx, '#8eb4d8', '#f7e2c8', 100);
    bump(ctx, -4, 96, 38, 42, '#8aa0b4');
    bump(ctx, 22, 98, 42, 50, '#6d8498');
    bump(ctx, 52, 96, 50, 46, '#9aafc0');
    px(ctx, 38, 50, 8, 3, '#fff6ea');
    px(ctx, 70, 52, 10, 3, '#fff6ea');
    ground(ctx, '#7ea15a', 96);
    px(ctx, 0, 102, MW, 4, '#6b8f4e');
  },
  orbital(ctx) {
    px(ctx, 0, 0, MW, MH, '#140e28');
    stars(ctx, 11, 40, '#fff6ea', 90);
    blob(ctx, 78, 18, 4, '#f4e2b0');
    for (let i = 0; i < 40; i += 1) {
      const angle = (i / 40) * Math.PI * 2;
      const x = Math.round(48 + Math.cos(angle) * 22);
      const y = Math.round(58 + Math.sin(angle) * 12);
      px(ctx, x, y, 1, 1, '#f2d36b');
    }
    house(ctx, 38, 46, 20, 28, '#f4d7b0', '#e23d38');
    ground(ctx, '#3a3158', 96);
    px(ctx, 0, 96, MW, 2, '#c48a6a');
  },
  life(ctx) {
    px(ctx, 0, 0, MW, MH, '#f6e0c4');
    px(ctx, 6, 10, 24, 20, '#9fd0ea');
    px(ctx, 8, 12, 20, 16, '#fff6ea');
    px(ctx, 6, 40, 28, 16, '#8a5134');
    px(ctx, 8, 36, 10, 6, '#f4f0ea');
    px(ctx, 20, 34, 8, 8, '#6b8f4e');
    px(ctx, 62, 20, 2, 70, '#6b422c');
    px(ctx, 70, 20, 2, 70, '#6b422c');
    px(ctx, 62, 32, 10, 2, '#6b422c');
    px(ctx, 62, 44, 10, 2, '#6b422c');
    px(ctx, 64, 24, 6, 6, '#d25b78');
    px(ctx, 64, 36, 6, 6, '#3d74a4');
    px(ctx, 64, 48, 6, 6, '#e2b143');
    px(ctx, 58, 8, 28, 10, '#fff6ea');
    ground(ctx, '#d8b48a', 98);
  },
  stalin(ctx) {
    px(ctx, 0, 0, MW, MH, '#efe4d4');
    px(ctx, 0, 8, MW, 3, '#d8c8b0');
    px(ctx, 0, 14, MW, 2, '#c8b498');
    px(ctx, 28, 20, 40, 70, '#d5ecf4');
    px(ctx, 46, 20, 4, 70, '#efe4d4');
    px(ctx, 28, 48, 40, 3, '#efe4d4');
    px(ctx, 8, 78, 8, 18, '#6b8f4e');
    px(ctx, 80, 74, 8, 22, '#6b8f4e');
    ground(ctx, '#d7cbb8', 100);
  },
  tiny(ctx) {
    px(ctx, 0, 0, MW, MH, '#e7c39a');
    px(ctx, 0, 0, 8, MH, '#c48a5a');
    px(ctx, 88, 0, 8, MH, '#c48a5a');
    px(ctx, 8, 92, 80, 5, '#8a5134');
    px(ctx, 36, 48, 22, 16, '#9fd0ea');
    px(ctx, 38, 50, 18, 12, '#fff6ea');
    ground(ctx, '#d8b48a', 100);
  },
  altai(ctx) {
    sky(ctx, '#7eb0d4', '#f7f1e4', 100);
    bump(ctx, -6, 86, 34, 40, '#6d8498');
    bump(ctx, 18, 90, 38, 48, '#8aa0b4');
    bump(ctx, 48, 88, 36, 44, '#dfe7ee');
    bump(ctx, 70, 92, 32, 36, '#6d8498');
    px(ctx, 8, 70, 2, 26, '#2f4a32');
    px(ctx, 16, 76, 2, 20, '#2f4a32');
    px(ctx, 86, 74, 2, 22, '#2f4a32');
    ground(ctx, '#6e9a62', 96);
    px(ctx, 0, 104, MW, 4, '#7eb8c8');
  },
  summer(ctx) {
    sky(ctx, '#f8e2a0', '#fff6ea', 30);
    px(ctx, 0, 0, MW, MH, '#fff1d4');
    px(ctx, 8, 8, 30, 24, '#f2d36b');
    px(ctx, 10, 10, 26, 20, '#fff6ea');
    px(ctx, 18, 4, 6, 6, '#f2a15a');
    px(ctx, 62, 16, 2, 74, '#6b422c');
    px(ctx, 78, 16, 2, 74, '#6b422c');
    px(ctx, 62, 28, 18, 2, '#6b422c');
    px(ctx, 62, 42, 18, 2, '#6b422c');
    px(ctx, 62, 56, 18, 2, '#6b422c');
    px(ctx, 66, 20, 8, 6, '#d25b78');
    px(ctx, 66, 34, 8, 6, '#3d74a4');
    px(ctx, 66, 48, 8, 6, '#6b8f4e');
    px(ctx, 56, 6, 30, 8, '#fff6ea');
    ground(ctx, '#f0d2ae', 98);
  },
  future(ctx) {
    px(ctx, 0, 0, MW, MH, '#f7e7d2');
    px(ctx, 16, 8, 64, 40, '#fff6ea');
    px(ctx, 20, 12, 56, 32, '#c9e7f4');
    px(ctx, 46, 12, 4, 32, '#fff6ea');
    px(ctx, 20, 26, 56, 3, '#fff6ea');
    px(ctx, 8, 76, 6, 24, '#6b8f4e');
    px(ctx, 82, 72, 6, 28, '#6b8f4e');
    blob(ctx, 78, 16, 4, '#f2d36b');
    px(ctx, 0, 98, MW, MH - 98, '#f3ddc4');
  },
};

export const MONTAGE = [
  { x: 8, y: 8, w: 180, h: 216 },
  { x: 196, y: 8, w: 180, h: 216 },
  { x: 8, y: 232, w: 180, h: 216 },
  { x: 196, y: 232, w: 180, h: 216 },
];

export const MONTAGE_CAPTIONS = ['кино', 'волейбол', 'ночёвка', 'машина'];

export function paintBackground(kind) {
  const draw = painters[kind];
  if (!draw) throw new Error(`нет фона: ${kind}`);
  const canvas = document.createElement('canvas');
  canvas.width = SCENE.w;
  canvas.height = SCENE.h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  return canvas;
}
