import { ImageSource, Texture } from 'pixi.js';
import { renderSprite } from './sprites.js';

const cache = new Map();

const SPRITE_FILES = [
  'denis',
  'denis-jacket',
  'denis-wave',
  'denis-sad',
  'nika',
  'nika-scared',
  'nika-sad',
  'barney',
  'hopper',
  'hopper-bark',
  'khan',
  'sheikh',
  'misha',
  'horseBlack',
  'horseGray',
  'horseBay',
  'kid1',
  'kid2',
];

const PROP_FILES = ['carGreen', 'carCream', 'carCrossover', 'carSolaris', 'fries', 'vinyl', 'vinylRose', 'phone', 'table', 'leash', 'drop', 'jeep', 'hug', 'letter', 'porsche', 'house'];

const BACKGROUND_FILES = [
  'cover',
  'road',
  'cafe',
  'walk',
  'winter',
  'sopochki',
  'sport',
  'depart',
  'wait-room',
  'hall',
  'entrance',
  'city',
  'evening',
  'highway',
  'forest',
  'montage',
  'ossetia',
  'orbital',
  'life',
  'stalin',
  'stalinDim',
  'lifeDenis',
  'lifeNika',
  'lifeDogs',
  'tiny',
  'altai',
  'summer',
  'future',
  'hotel',
];

function nearest(canvas) {
  const source = new ImageSource({
    resource: canvas,
    scaleMode: 'nearest',
    autoGenerateMipmaps: false,
  });
  return new Texture({ source });
}

function fromImage(image) {
  const source = new ImageSource({
    resource: image,
    scaleMode: 'nearest',
    autoGenerateMipmaps: false,
  });
  return new Texture({ source });
}

function artUrl(file) {
  return `${import.meta.env.BASE_URL}art/${file}`;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`не открылась картинка ${url}`));
    image.src = url;
  });
}

async function store(key, file) {
  const image = await loadImage(artUrl(file));
  cache.set(key, fromImage(image));
}

export async function loadArt() {
  cache.set('sprite:heart', nearest(renderSprite('heart')));
  cache.set('sprite:arrow', nearest(renderSprite('arrow')));
  cache.set('sprite:arrow-right', nearest(renderSprite('arrow-right')));
  cache.set('sprite:drop', nearest(renderSprite('drop')));

  await Promise.all([
    ...SPRITE_FILES.map((name) => store(`sprite:${name}`, `sprites/${name}.png`)),
    ...PROP_FILES.map((name) => store(`prop:${name}`, `props/${name}.png`)),
    ...BACKGROUND_FILES.map((name) => store(`bg:${name}`, `bg/${name}.png`)),
  ]);
}

function take(key) {
  const texture = cache.get(key);
  if (!texture) throw new Error(`нет текстуры: ${key}`);
  return texture;
}

export function spriteTexture(name) {
  return take(`sprite:${name}`);
}

export function backgroundTexture(kind) {
  return take(`bg:${kind}`);
}

export function propTexture(kind) {
  return take(`prop:${kind}`);
}
