import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = '/Users/Denis/.cursor/projects/Users-Denis-Desktop-work-pet-secret/assets';
const OUT = path.resolve('public/art');

const sprites = {
  denis: ['denis-hoodie-beard3.jpg', 158],
  'denis-jacket': ['denis-redjacket-beard2.jpg', 158],
  'denis-wave': ['denis-hoodie-wave-beard2.jpg', 158],
  'denis-sad': ['denis-hoodie-sad-beard2.jpg', 118],
  nika: ['nika-blackflowers.jpg', 158],
  'nika-scared': ['nika-blackflowers-scared.jpg', 158],
  barney: ['barney-sit.jpg', 104],
  hopper: ['hopper-silver.jpg', 86],
  'hopper-bark': ['hopper-silver-bark.jpg', 86],
  khan: ['khan-gallop.jpg', 64],
  sheikh: ['sheikh-gallop.jpg', 64],
  misha: ['misha-black.jpg', 80],
  'nika-sad': ['nika-sad.jpg', 158],
  horseBlack: ['horse-black.jpg', 64],
  horseGray: ['horse-gray.jpg', 64],
  horseBay: ['horse-bay.jpg', 64],
  kid1: ['kid1-hoodie.jpg', 120],
  kid2: ['kid2-blackflowers.jpg', 120],
};

const props = {
  carGreen: ['prop-car-green.jpg', 52],
  carCream: ['prop-car-cream.jpg', 52],
  fries: ['prop-fries.jpg', 46],
  vinyl: ['prop-vinyl.jpg', 56],
  phone: ['prop-phone.jpg', 40],
  carCrossover: ['car-rear-crossover.jpg', 168],
  carSolaris: ['car-rear-solaris-2.jpg', 142],
  table: ['prop-table-metal.jpg', 72],
  leash: ['prop-leash-gray.jpg', 16],
  vinylRose: ['prop-vinyl-rose.jpg', 72],
  drop: ['sweat-drop.jpg', 8],
  jeep: ['prop-jeep.jpg', 168],
  hug: ['prop-hug.jpg', 210],
  porsche: ['prop-porsche-black.jpg', 80],
  house: ['prop-house.jpg', 88],
  letter: ['prop-letter.jpg', 200],
};

const tall = {
  hotel: 'bg-hotel.jpg',
};

const panels = {
  lifeDenis: 'life-denis.jpg',
  lifeNika: 'life-nika.jpg',
  lifeDogs: 'life-dogs.jpg',
};

const backgrounds = {
  cover: 'bg-cover.jpg',
  road: 'bg-road-2.jpg',
  cafe: 'bg-cafe-glass.jpg',
  walk: 'bg-walk-city.jpg',
  winter: 'bg-winter.jpg',
  sopochki: 'bg-sopochki.jpg',
  stalinDim: 'bg-stalin-dim.jpg',
  entrance: 'bg-entrance.jpg',
  city: 'bg-city.jpg',
  sport: 'bg-sport.jpg',
  depart: 'bg-depart-2.jpg',
  'wait-room': 'bg-wait.jpg',
  hall: 'bg-hall.jpg',
  evening: 'bg-evening.jpg',
  highway: 'bg-highway.jpg',
  forest: 'bg-forest.jpg',
  montage: 'bg-montage.jpg',
  ossetia: 'bg-ossetia.jpg',
  orbital: 'bg-orbital.jpg',
  life: 'bg-life.jpg',
  stalin: 'bg-stalin.jpg',
  tiny: 'bg-tiny-2.jpg',
  altai: 'bg-altai.jpg',
  summer: 'bg-summer-flat.jpg',
  future: 'bg-future.jpg',
};

function isBg(r, g, b) {
  return r > 165 && g < 90 && b > 80 && r - g > 90 && b - g > 40;
}

function isFringe(r, g, b) {
  return r > 150 && g < 120 && b > 70 && r - g > 60 && b - g > 25;
}

function keyMagenta(data, width, height) {
  const count = width * height;
  const bg = new Uint8Array(count);
  const stack = [];
  const visit = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (bg[i]) return;
    const o = i * 4;
    if (!isBg(data[o], data[o + 1], data[o + 2])) return;
    bg[i] = 1;
    stack.push(i);
  };
  for (let x = 0; x < width; x += 1) {
    visit(x, 0);
    visit(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    visit(0, y);
    visit(width - 1, y);
  }
  while (stack.length) {
    const i = stack.pop();
    const x = i % width;
    const y = (i / width) | 0;
    visit(x + 1, y);
    visit(x - 1, y);
    visit(x, y + 1);
    visit(x, y - 1);
  }
  for (let i = 0; i < count; i += 1) {
    if (bg[i]) data[i * 4 + 3] = 0;
  }
  for (let pass = 0; pass < 3; pass += 1) {
    const kill = [];
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const i = y * width + x;
        const o = i * 4;
        if (data[o + 3] === 0 || !isFringe(data[o], data[o + 1], data[o + 2])) continue;
        const open = data[(i - 1) * 4 + 3] === 0
          || data[(i + 1) * 4 + 3] === 0
          || data[(i - width) * 4 + 3] === 0
          || data[(i + width) * 4 + 3] === 0;
        if (open) kill.push(i);
      }
    }
    for (const i of kill) data[i * 4 + 3] = 0;
  }
  for (let i = 0; i < count; i += 1) {
    const o = i * 4;
    if (data[o + 3] === 0) {
      data[o] = 0;
      data[o + 1] = 0;
      data[o + 2] = 0;
      continue;
    }
    if (data[o + 3] && data[o + 1] < 28 && data[o] > 150 && data[o + 2] > 90) {
      data[o + 3] = 0;
      data[o] = 0;
      data[o + 1] = 0;
      data[o + 2] = 0;
      continue;
    }
    const mag = Math.min(data[o], data[o + 2]) - data[o + 1];
    if (mag > 40 && data[o + 1] < 110) {
      const pull = Math.min(48, mag * 0.65);
      data[o] = Math.max(0, data[o] - pull);
      data[o + 2] = Math.max(0, data[o + 2] - pull);
    }
  }
}

function trim(data, width, height) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < 20) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) throw new Error('после вырезания ничего не осталось');
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const src = ((y + minY) * width + (x + minX)) * 4;
      const dst = (y * w + x) * 4;
      out[dst] = data[src];
      out[dst + 1] = data[src + 1];
      out[dst + 2] = data[src + 2];
      out[dst + 3] = data[src + 3] < 20 ? 0 : 255;
    }
  }
  return { data: out, width: w, height: h };
}

async function cutSprite(file, height, dest) {
  const { data, info } = await sharp(path.join(SRC, file))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  keyMagenta(data, info.width, info.height);
  const trimmed = trim(data, info.width, info.height);
  await sharp(trimmed.data, {
    raw: { width: trimmed.width, height: trimmed.height, channels: 4 },
  })
    .resize({ height, kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(dest);
  const meta = await sharp(dest).metadata();
  console.log(`${path.basename(dest)} ${meta.width}x${meta.height}`);
}

async function cutPanel(file, dest) {
  await sharp(path.join(SRC, file))
    .resize(384, 176, { fit: 'cover', position: 'centre', kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(dest);
  console.log(`${path.basename(dest)} 384x176`);
}

async function cutTall(file, dest) {
  await sharp(path.join(SRC, file))
    .resize(192, 528, { fit: 'cover', position: 'centre', kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(dest);
  console.log(`${path.basename(dest)} 192x528`);
}

async function cutBackground(file, dest) {
  await sharp(path.join(SRC, file))
    .resize(384, 456, { fit: 'cover', position: 'south', kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(dest);
  console.log(`${path.basename(dest)} 384x456`);
}

await mkdir(path.join(OUT, 'sprites'), { recursive: true });
await mkdir(path.join(OUT, 'props'), { recursive: true });
await mkdir(path.join(OUT, 'bg'), { recursive: true });

for (const [name, [file, height]] of Object.entries(sprites)) {
  await cutSprite(file, height, path.join(OUT, 'sprites', `${name}.png`));
}
for (const [name, [file, height]] of Object.entries(props)) {
  await cutSprite(file, height, path.join(OUT, 'props', `${name}.png`));
}
for (const [name, file] of Object.entries(backgrounds)) {
  await cutBackground(file, path.join(OUT, 'bg', `${name}.png`));
}
for (const [name, file] of Object.entries(tall)) {
  await cutTall(file, path.join(OUT, 'bg', `${name}.png`));
}
for (const [name, file] of Object.entries(panels)) {
  await cutPanel(file, path.join(OUT, 'bg', `${name}.png`));
}
