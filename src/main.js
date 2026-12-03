import '@fontsource/press-start-2p/400.css';
import { Application } from 'pixi.js';
import { Comic } from './game.js';
import { H, PAGE, W } from './layout.js';
import { NAMES } from './names.js';
import { installPixelFont } from './pixel-font.js';
import { loadArt } from './textures.js';
import './style.css';

document.title = `${NAMES.denis} и ${NAMES.nika}`;

function fit(canvas) {
  const pad = 8;
  const scale = Math.min((window.innerWidth - pad) / W, (window.innerHeight - pad) / H);
  const safe = Math.max(0.2, scale);
  canvas.style.width = `${Math.floor(W * safe)}px`;
  canvas.style.height = `${Math.floor(H * safe)}px`;
}

function showError(error) {
  const root = document.querySelector('#game');
  root.replaceChildren();
  const pre = document.createElement('pre');
  pre.id = 'boot-error';
  pre.textContent = error?.stack || String(error);
  root.appendChild(pre);
}

async function boot() {
  await installPixelFont();

  const app = new Application();
  await app.init({
    width: W,
    height: H,
    antialias: false,
    preserveDrawingBuffer: true,
    resolution: 1,
    autoDensity: false,
    background: PAGE,
  });

  const root = document.querySelector('#game');
  root.replaceChildren(app.canvas);
  app.canvas.style.imageRendering = 'pixelated';
  app.canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  fit(app.canvas);
  window.addEventListener('resize', () => fit(app.canvas));

  await loadArt();
  const comic = new Comic(app);
  if (import.meta.env.DEV) window.__comic = comic;
}

boot().catch(showError);
