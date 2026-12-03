function make(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  return canvas;
}

function block(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function wheel(ctx, x, y) {
  block(ctx, x + 2, y, 8, 12, '#24160f');
  block(ctx, x, y + 2, 12, 8, '#24160f');
  block(ctx, x + 4, y + 4, 4, 4, '#efe8dc');
}

function car(body, glass) {
  return make(108, 52, (ctx) => {
    block(ctx, 18, 14, 72, 20, body);
    block(ctx, 6, 26, 96, 14, body);
    block(ctx, 26, 16, 24, 12, glass);
    block(ctx, 56, 16, 24, 12, glass);
    block(ctx, 50, 16, 6, 12, body);
    block(ctx, 98, 28, 6, 4, '#f2d36b');
    wheel(ctx, 16, 34);
    wheel(ctx, 74, 34);
  });
}

const painters = {
  carGreen: () => car('#3e6b4f', '#d5ecf4'),
  carCream: () => car('#f0e2c4', '#d5ecf4'),
  fries: () => make(36, 44, (ctx) => {
    block(ctx, 6, 16, 24, 26, '#e23d38');
    block(ctx, 8, 18, 20, 22, '#f4d27a');
    block(ctx, 10, 8, 4, 14, '#f2c14e');
    block(ctx, 16, 4, 4, 18, '#e2b143');
    block(ctx, 22, 10, 4, 12, '#f2c14e');
    block(ctx, 6, 16, 24, 4, '#c43732');
  }),
  vinyl: () => make(48, 48, (ctx) => {
    for (let y = 0; y < 48; y += 1) {
      for (let x = 0; x < 48; x += 1) {
        const distance = Math.hypot(x - 23.5, y - 23.5);
        if (distance > 22) continue;
        let color = '#1a1418';
        if (distance < 5) color = '#e23d38';
        else if (distance < 8) color = '#f4e4c4';
        else if (Math.floor(distance / 2) % 2 === 0) color = '#322830';
        block(ctx, x, y, 1, 1, color);
      }
    }
  }),
  phone: () => make(28, 44, (ctx) => {
    block(ctx, 2, 0, 24, 44, '#2a1c18');
    block(ctx, 5, 4, 18, 32, '#d7eef4');
    block(ctx, 11, 16, 6, 4, '#e23d38');
    block(ctx, 10, 18, 8, 4, '#e23d38');
    block(ctx, 12, 38, 4, 2, '#efe8dc');
  }),
  table: () => make(236, 68, (ctx) => {
    block(ctx, 6, 10, 224, 16, '#6b3d28');
    block(ctx, 0, 0, 236, 12, '#8a5134');
    block(ctx, 22, 26, 12, 42, '#5a3422');
    block(ctx, 202, 26, 12, 42, '#5a3422');
    block(ctx, 48, 2, 10, 8, '#f4f0ea');
    block(ctx, 168, 2, 10, 8, '#f7d7a8');
    block(ctx, 78, 4, 16, 6, '#e2b143');
  }),
};

export function paintProp(id) {
  const draw = painters[id];
  if (!draw) throw new Error(`нет пропа: ${id}`);
  return draw();
}
