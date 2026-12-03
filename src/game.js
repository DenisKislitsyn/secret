import { BitmapText, Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { MONTAGE, MONTAGE_CAPTIONS } from './backgrounds.js';
import {
  CREAM,
  DIALOG,
  FONT,
  FOOT,
  INK,
  LINE,
  MUTED,
  PAGE,
  PAPER,
  PAPER_DEEP,
  SCENE,
  SPEAKER_COLOR,
  placeY,
  W,
} from './layout.js';
import { fill, NAMES } from './names.js';
import { buildStory } from './story.js';
import { backgroundTexture, propTexture, spriteTexture } from './textures.js';
import { spriteName } from './sprites.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function speakerName(who) {
  if (!who || who === 'narrator') return '';
  return NAMES[who] ?? who;
}

export class Comic {
  constructor(app) {
    this.app = app;
    this.chapters = buildStory();
    this.index = 0;
    this.beat = 0;
    this.time = 0;
    this.fading = 'in';
    this.pendingIndex = 0;
    this.poked = new Set();
    this.lineCursor = new Map();
    this.revealed = new Set();
    this.showReply = false;
    this.chosen = null;
    this.nudge = 0;
    this.views = [];
    this.bubbles = [];
    this.hearts = [];
    this.rain = [];
    this.visual = null;
    this.dream = null;
    this.arrow = null;
    this.weather = null;

    this.catcher = new Graphics();
    this.catcher.rect(0, 0, W, app.screen.height).fill({ color: 0x000000, alpha: 0.001 });
    this.catcher.eventMode = 'static';
    this.catcher.cursor = 'pointer';
    this.catcher.on('pointertap', () => this.goNext());

    this.world = new Container();
    this.world.position.set(SCENE.x, SCENE.y);
    this.world.eventMode = 'passive';

    this.ui = new Container();
    this.dialog = new Container();
    this.dialog.position.set(DIALOG.x, DIALOG.y);
    this.dialog.eventMode = 'static';
    this.dialog.cursor = 'pointer';
    this.dialog.hitArea = new Rectangle(0, 0, DIALOG.w, DIALOG.h);
    this.dialog.on('pointertap', (event) => {
      event.stopPropagation();
      this.goNext();
    });

    this.placeText = this.makeText('', 18, CREAM);
    this.placeText.anchor.set(0.5, 0);
    this.placeText.position.set(W / 2, 10);

    this.counterText = this.makeText('01', 18, CREAM);
    this.counterText.anchor.set(1, 0);
    this.counterText.position.set(W - 12, 10);

    this.bar = new Graphics();
    this.ui.addChild(this.placeText, this.counterText, this.bar, this.dialog);

    this.fade = new Graphics();
    this.fade.rect(0, 0, W, app.screen.height).fill(PAGE);
    this.fade.alpha = 1;
    this.fade.eventMode = 'none';
    this.pendingBeat = 0;
    this.fadeHold = 0;
    this.choiceStep = 0;
    this.leashSprite = null;

    app.stage.addChild(this.catcher, this.world, this.ui, this.fade);
    this.enter();
    app.ticker.add((ticker) => this.tick(ticker.deltaMS));

    window.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        this.goNext();
      } else if (event.key === 'ArrowLeft' || event.key === 'Backspace') {
        event.preventDefault();
        this.back();
      }
    });
  }

  makeText(content, size, color, extra = {}) {
    const fontSize = Math.max(8, Math.round(size / 8) * 8);
    const text = new BitmapText({
      text: content,
      style: {
        fontFamily: FONT,
        fontSize,
        fill: color,
        align: extra.align ?? 'left',
        wordWrap: Boolean(extra.wrap),
        wordWrapWidth: extra.wrapWidth ?? 300,
      },
    });
    text.roundPixels = true;
    text.eventMode = 'none';
    return text;
  }

  outline(front, content, color) {
    const step = front.style.fontSize / 8;
    const box = new Container();
    box.eventMode = 'none';
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const shadow = this.makeText(content, front.style.fontSize, 0x1c1216, { align: 'center' });
      shadow.anchor.set(front.anchor.x, front.anchor.y);
      shadow.position.set(dx * step, dy * step);
      box.addChild(shadow);
    }
    front.position.set(0, 0);
    box.addChild(front);
    return box;
  }

  currentBeat() {
    return this.chapters[this.index].beats[this.beat];
  }

  enter() {
    this.beat = 0;
    this.onBeat();
  }

  onBeat() {
    this.poked = new Set();
    this.lineCursor = new Map();
    this.choiceStep = 0;
    this.showReply = false;
    this.chosen = null;
    this.nudge = 0;
    this.compute();
    this.mountScene();
    this.mountDialog();
    this.updateChrome();
  }

  compute() {
    const chapter = this.chapters[this.index];
    const visual = {
      bg: chapter.bg,
      actors: chapter.actors ?? [],
      props: chapter.props ?? [],
      front: chapter.front ?? [],
      labels: chapter.labels ?? [],
      layout: chapter.layout ?? 'play',
      leash: chapter.leash ?? null,
      highlight: null,
      chat: 0,
      bgFocus: chapter.bgFocus ?? null,
      dream: false,
      panels: chapter.panels ?? 0,
      strips: chapter.strips ?? null,
      columns: chapter.columns ?? null,
    };
    const revealed = new Set();
    for (let i = 0; i <= this.beat; i += 1) {
      const beat = chapter.beats[i];
      if (beat.set) {
        const { bg, actors, props, front, labels, layout, leash } = beat.set;
        if (bg) visual.bg = bg;
        if (actors) visual.actors = actors;
        if (props) visual.props = props;
        if (front) visual.front = front;
        if (labels) visual.labels = labels;
        if (layout) visual.layout = layout;
        if ('leash' in beat.set) visual.leash = leash;
        if ('bgFocus' in beat.set) visual.bgFocus = beat.set.bgFocus;
        if (beat.set.columns) visual.columns = beat.set.columns;
      }
      if (beat.dream) visual.dream = true;
      if (beat.panels) visual.panels = beat.panels;
      if (beat.reveal) revealed.add(beat.reveal);
      if ('highlight' in beat) visual.highlight = beat.highlight;
      if ('chat' in beat) visual.chat = beat.chat;
    }
    visual.messages = (chapter.messages ?? []).slice(0, visual.chat);
    this.visual = visual;
    this.revealed = revealed;
  }

  mountScene() {
    this.rain = [];
    this.bubbles = [];
    this.hearts = [];
    this.views = [];
    this.dream = null;
    this.weather = null;
    this.leashSprite = null;
    this.letter = null;
    for (const child of this.world.removeChildren()) {
      child.destroy({ children: true });
    }

    if (this.visual.layout === 'strips') {
      this.drawStrips();
    } else if (this.visual.layout === 'columns') {
      this.drawColumns();
    } else if (this.visual.layout === 'letter') {
      this.drawLetter();
    } else {
      const bg = new Sprite(backgroundTexture(this.visual.bg));
      bg.eventMode = 'none';
      bg.roundPixels = true;
      if (this.visual.bgFocus === 'hideFill') {
        const zoom = 1.5;
        bg.width = Math.round(SCENE.w * zoom);
        bg.height = Math.round(SCENE.h * zoom);
        bg.x = Math.round((SCENE.w - bg.width) / 2);
        bg.y = 0;
      } else {
        bg.width = SCENE.w;
        bg.height = SCENE.h;
      }
      this.world.addChild(bg);
    }

    this.drawLabels();
    if (this.visual.bg === 'montage') this.drawMontage();

    const poke = this.currentBeat().kind === 'poke';
    for (const actor of this.visual.actors) {
      this.addActor(actor, poke);
    }
    this.drawLeash();
    if (this.leashSprite) this.world.setChildIndex(this.leashSprite, 1);

    for (const prop of [...this.visual.props, ...this.visual.front]) {
      if (prop.reveal && !this.revealed.has(prop.reveal)) continue;
      this.addProp(prop);
    }

    this.weather = new Container();
    this.world.addChild(this.weather);
    if (this.visual.dream) this.drawDream();

    if (this.visual.layout === 'cover') this.drawCover();
    if (this.visual.layout === 'phone') this.drawPhone();

    const bubble = this.currentBeat().bubble;
    if (bubble) {
      const view = this.views.find((item) => item.id === bubble.who);
      if (view) this.spawnBubble(view, bubble.text, true);
    }
  }

  drawStrips() {
    const names = this.visual.strips ?? [];
    const shown = this.visual.panels || 0;
    const band = Math.floor(SCENE.h / Math.max(1, names.length));
    names.forEach((name, index) => {
      const sprite = new Sprite(backgroundTexture(name));
      sprite.eventMode = 'none';
      sprite.roundPixels = true;
      sprite.position.set(0, index * band);
      sprite.width = SCENE.w;
      sprite.height = band;
      this.world.addChild(sprite);
      if (index >= shown) {
        const cover = new Graphics();
        cover.eventMode = 'none';
        cover.rect(0, index * band, SCENE.w, band).fill(0x1c1216);
        this.world.addChild(cover);
      }
    });
    if (shown >= 2) {
      const label = this.makeText(fill('{brand}'), 16, CREAM, { align: 'center' });
      label.anchor.set(0.5, 0);
      const node = this.outline(label, fill('{brand}'), CREAM);
      node.position.set(SCENE.w / 2, band + 8);
      this.world.addChild(node);
    }
  }

  drawColumns() {
    const names = this.visual.columns ?? [];
    const count = Math.max(1, names.length);
    const w = Math.floor(SCENE.w / count);
    names.forEach((name, index) => {
      const column = new Container();
      column.eventMode = 'none';
      column.position.set(index * w, 0);
      const sprite = new Sprite(backgroundTexture(name));
      sprite.eventMode = 'none';
      sprite.roundPixels = true;
      const texW = sprite.texture.width || 1;
      const texH = sprite.texture.height || 1;
      const scale = Math.max(w / texW, SCENE.h / texH);
      sprite.scale.set(scale);
      const shownW = texW * scale;
      const shownH = texH * scale;
      sprite.position.set(index === 0 ? 0 : Math.round((w - shownW) / 2), Math.round((SCENE.h - shownH) / 2));
      const mask = new Graphics();
      mask.eventMode = 'none';
      mask.rect(0, 0, w, SCENE.h).fill(0xffffff);
      sprite.mask = mask;
      column.addChild(sprite, mask);
      this.world.addChild(column);
      if (index > 0) {
        const line = new Graphics();
        line.eventMode = 'none';
        line.rect(index * w - 1, 0, 2, SCENE.h).fill(0x1c1216);
        this.world.addChild(line);
      }
    });
  }

  drawLetter() {
    const shade = new Graphics();
    shade.eventMode = 'none';
    shade.rect(0, 0, SCENE.w, SCENE.h).fill(0x3a1428);
    this.world.addChild(shade);
    const letter = new Sprite(propTexture('letter'));
    letter.anchor.set(0.5);
    letter.roundPixels = true;
    letter.eventMode = 'none';
    letter.position.set(SCENE.w / 2, Math.round(SCENE.h * 0.42));
    this.letter = letter;
    this.world.addChild(letter);
  }

  addActor(actor, poke) {
    const name = spriteName(actor.id, actor.mood);
    const texture = spriteTexture(name);
    const scale = actor.scale ?? 1;
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5, 1);
    sprite.scale.set(scale);
    sprite.roundPixels = true;
    const y = actor.y == null ? FOOT : placeY(actor.y);
    sprite.position.set(actor.x, y);
    sprite.eventMode = 'none';

    let shadow = null;
    if (!actor.roam) {
      shadow = new Graphics();
      shadow.ellipse(0, -2, Math.max(16, texture.width * scale * 0.36), 6)
        .fill({ color: 0x1a1014, alpha: 0.28 });
      shadow.position.set(actor.x, y);
      shadow.eventMode = 'none';
      this.world.addChild(shadow);
    }
    this.world.addChild(sprite);

    const view = {
      id: actor.id,
      actor,
      sprite,
      shadow,
      baseX: actor.x,
      baseY: y,
      dir: 1,
      phase: actor.x * 0.01,
      hop: 0,
      shake: 0,
      bark: 0,
      baseTexture: texture,
      arrow: null,
      drops: [],
      tag: null,
    };
    if (actor.tag) {
      const front = this.makeText(actor.tag, 16, CREAM, { align: 'center' });
      front.anchor.set(0.5, 1);
      view.tag = this.outline(front, actor.tag, CREAM);
      this.world.addChild(view.tag);
    }

    if (poke && actor.lines?.length) {
      sprite.eventMode = 'static';
      sprite.cursor = 'pointer';
      sprite.on('pointertap', (event) => {
        event.stopPropagation();
        this.onPoke(view);
      });
      const arrow = new Sprite(spriteTexture('arrow'));
      arrow.anchor.set(0.5, 1);
      arrow.scale.set(3);
      arrow.roundPixels = true;
      arrow.eventMode = 'none';
      view.arrow = arrow;
      this.world.addChild(arrow);
    }

    if (actor.mood === 'sweat') {
      view.drops = [0, 1].map((index) => {
        const drop = new Sprite(propTexture('drop'));
        drop.anchor.set(0.5, 0);
        drop.scale.set(1);
        drop.roundPixels = true;
        drop.eventMode = 'none';
        drop.phase = index;
        this.world.addChild(drop);
        return drop;
      });
    }

    this.views.push(view);
  }

  addProp(prop) {
    const sprite = new Sprite(propTexture(prop.id));
    sprite.anchor.set(0.5, 1);
    sprite.scale.set(prop.scale ?? 1);
    sprite.roundPixels = true;
    sprite.eventMode = 'none';
    sprite.position.set(prop.x, prop.y == null ? FOOT : placeY(prop.y));
    this.world.addChild(sprite);
  }

  drawLeash() {
    if (!this.visual.leash) return;
    const [fromId, toId] = this.visual.leash;
    const from = this.views.find((view) => view.id === fromId);
    const to = this.views.find((view) => view.id === toId);
    if (!from || !to) return;
    const leash = new Sprite(propTexture('leash'));
    leash.anchor.set(0, 0.5);
    leash.roundPixels = true;
    leash.eventMode = 'none';
    this.leashSprite = leash;
    this.leashEnds = [from, to];
    this.placeLeash();
    this.world.addChild(leash);
  }

  placeLeash() {
    const leash = this.leashSprite;
    const [from, to] = this.leashEnds ?? [];
    if (!leash || !from || !to) return;
    const toward = Math.sign(to.baseX - from.baseX) || 1;
    const x1 = from.baseX + toward * from.sprite.width * 0.46;
    const y1 = from.baseY - from.sprite.height * 0.58;
    const x2 = to.baseX - toward * to.sprite.width * 0.42;
    const y2 = to.baseY - to.sprite.height * 0.72;
    const dx = x2 - x1;
    const dy = y2 - y1;
    leash.position.set(Math.round(x1), Math.round(y1));
    leash.rotation = Math.atan2(dy, dx);
    leash.width = Math.max(8, Math.round(Math.hypot(dx, dy)));
    leash.height = 12;
  }

  drawLabels() {
    for (const label of this.visual.labels) {
      const content = fill(label.text);
      const text = this.makeText(content, label.size ?? 16, label.color ?? CREAM, { align: 'center' });
      text.anchor.set(0.5, 0);
      const max = label.max ?? 220;
      while (text.width > max && text.style.fontSize > 8) text.style.fontSize -= 8;
      const node = label.stroke ? this.outline(text, content, label.color ?? CREAM) : text;
      node.position.set(label.x, placeY(label.y));
      node.eventMode = 'none';
      this.world.addChild(node);
    }
  }

  drawCover() {
    const nika = this.fitLine(NAMES.nika, 32, CREAM, 340);
    nika.position.set(SCENE.w / 2, 18);
    const link = this.fitLine('и', 16, 0xf0b8c8, 120);
    link.position.set(SCENE.w / 2, 58);
    const denis = this.fitLine(NAMES.denis, 32, CREAM, 340);
    denis.position.set(SCENE.w / 2, 84);
    this.world.addChild(denis, link, nika);
    if (NAMES.years) {
      const years = this.fitLine(NAMES.years, 20, 0xffe1a8, 300);
      years.position.set(SCENE.w / 2, 156);
      this.world.addChild(years);
    }
  }

  drawPhone() {
    const shade = new Graphics();
    shade.eventMode = 'none';
    shade.rect(0, 0, SCENE.w, SCENE.h).fill(0x100c0e);
    this.world.addChild(shade);

    const x = 78;
    const y = 16;
    const w = 228;
    const h = 496;
    const phone = new Graphics();
    phone.eventMode = 'none';
    phone.rect(x + 8, y, w - 16, h).fill(0x1a1c22);
    phone.rect(x, y + 10, w, h - 20).fill(0x1a1c22);
    phone.rect(x - 4, y + 78, 4, 36).fill(0x2c3038);
    phone.rect(x - 4, y + 124, 4, 22).fill(0x2c3038);
    phone.rect(x + w, y + 96, 4, 48).fill(0x2c3038);
    phone.rect(x + 12, y + 36, w - 24, h - 58).fill(0xe7eef2);
    phone.rect(x + w / 2 - 18, y + 12, 28, 5).fill(0x3a3e48);
    phone.rect(x + w / 2 + 16, y + 10, 8, 8).fill(0x3a3e48);
    phone.rect(x + w / 2 - 22, y + h - 18, 44, 5).fill(0x3a3e48);
    this.world.addChild(phone);

    let top = y + 52;
    const right = x + w - 22;
    for (const message of this.visual.messages ?? []) {
      const mine = message.who === 'denis';
      const text = this.makeText(fill(message.text), 8, INK, {
        wrap: true,
        wrapWidth: 168,
      });
      const bw = Math.max(36, text.width + 12);
      const bh = text.height + 12;
      const bx = mine ? right - bw : x + 22;
      const bubble = new Graphics();
      bubble.eventMode = 'none';
      bubble.rect(bx, top, bw, bh).fill(mine ? 0xf7c3d0 : PAPER);
      text.position.set(bx + 6, top + 6);
      this.world.addChild(bubble, text);
      top += bh + 8;
    }
  }

  fitLine(content, size, color, max) {
    const text = this.makeText(content, size, color, { align: 'center' });
    text.anchor.set(0.5, 0);
    while (text.width > max && text.style.fontSize > 8) text.style.fontSize -= 8;
    return this.outline(text, content, color);
  }

  drawDream() {
    const dream = new Container();
    dream.eventMode = 'none';
    const x = 10;
    const y = 8;
    const w = SCENE.w - 20;
    const roster = [
      { id: 'denis', h: 72 },
      { id: 'nika', h: 72 },
      { id: 'kid1', h: 60 },
      { id: 'kid2', h: 60 },
      { id: 'barney', h: 52 },
      { id: 'hopper', h: 46 },
      { id: 'misha', h: 46 },
      { id: 'porsche', h: 64, prop: true },
      { id: 'house', h: 80, prop: true },
    ];
    const gap = 4;
    const nodes = roster.map((item) => {
      const mini = new Sprite(item.prop ? propTexture(item.id) : spriteTexture(item.id));
      mini.anchor.set(0.5, 1);
      mini.scale.set(item.h / mini.texture.height);
      mini.roundPixels = true;
      mini.eventMode = 'none';
      return mini;
    });
    const widthOf = (list) => list.reduce((sum, node) => sum + node.width, 0) + gap * (list.length - 1);
    const limit = w - 28;
    const fit = Math.min(1, limit / widthOf(nodes));
    if (fit < 1) {
      for (const node of nodes) node.scale.set(node.scale.x * fit);
    }
    const tallest = Math.max(...nodes.map((node) => node.height));
    const pad = 16;
    const h = Math.round(tallest + pad * 2);
    const g = new Graphics();
    g.rect(x, y, w, h).fill(LINE);
    g.rect(x + 4, y + 4, w - 8, h - 8).fill(PAPER);
    g.roundRect(x + 28, y - 6, 70, 28, 8).fill(PAPER);
    g.roundRect(x + 210, y - 4, 90, 26, 8).fill(PAPER);
    g.rect(w / 2 - 8, y + h, 16, 8).fill(LINE);
    g.rect(w / 2 - 4, y + h + 8, 8, 8).fill(LINE);
    dream.addChild(g);
    let cursor = Math.round((SCENE.w - widthOf(nodes)) / 2);
    const baseline = Math.round(y + pad + tallest);
    for (const node of nodes) {
      node.position.set(Math.round(cursor + node.width / 2), baseline);
      cursor += Math.round(node.width) + gap;
      dream.addChild(node);
    }
    this.dream = dream;
    this.dreamBase = 0;
    this.world.addChild(dream);
  }

  drawMontage() {
    const sy = SCENE.h / 456;
    const cellAt = (index) => {
      const cell = MONTAGE[index];
      return { x: cell.x, y: cell.y * sy, w: cell.w, h: cell.h * sy };
    };
    MONTAGE_CAPTIONS.forEach((caption, index) => {
      const cell = cellAt(index);
      const text = this.makeText(caption, 16, INK, { align: 'center' });
      text.anchor.set(0.5, 1);
      text.position.set(cell.x + cell.w / 2, cell.y + cell.h - 8);
      text.eventMode = 'none';
      this.world.addChild(text);
    });
  }

  mountDialog() {
    for (const child of this.dialog.removeChildren()) child.destroy({ children: true });
    this.arrow = null;

    const box = new Graphics();
    box.eventMode = 'none';
    box.rect(0, 0, DIALOG.w, DIALOG.h).fill(LINE);
    box.rect(4, 4, DIALOG.w - 8, DIALOG.h - 8).fill(PAPER);
    this.dialog.addChild(box);

    const beat = this.currentBeat();
    const spoken = this.spokenLine(beat);
    this.drawBadge(spoken.who);

    const hasChoices = beat.kind === 'choice' && !this.showReply;
    const hasRestart = beat.kind === 'end';
    const footer = hasChoices ? 78 : hasRestart ? 72 : 24;
    const body = this.makeText(fill(spoken.text), 16, INK, {
      align: 'center',
      wrap: true,
      wrapWidth: DIALOG.w - 64,
    });
    while (body.height > DIALOG.h - footer - 24 && body.style.fontSize > 8) body.style.fontSize -= 8;
    body.anchor.set(0.5);
    body.position.set(DIALOG.w / 2, 14 + (DIALOG.h - footer - 14) / 2);
    body.eventMode = 'none';
    this.dialog.addChild(body);

    if (beat.kind === 'choice' && !this.showReply) this.drawChoices(beat);
    if (beat.kind === 'end') this.drawRestart();
    if (beat.kind !== 'end' && !(beat.kind === 'choice' && !this.showReply)) {
      this.arrow = new Sprite(spriteTexture('arrow-right'));
      this.arrow.anchor.set(0.5, 0.5);
      this.arrow.scale.set(3);
      this.arrow.roundPixels = true;
      this.arrow.eventMode = 'none';
      this.arrow.position.set(DIALOG.w - 28, DIALOG.h - 28);
      this.dialog.addChild(this.arrow);
    }
  }

  spokenLine(beat) {
    if (beat.kind === 'choice' && this.showReply && this.chosen) {
      return { who: this.chosen.who, text: this.chosen.text };
    }
    if (beat.kind === 'poke' && this.pokeDone()) {
      return { who: 'narrator', text: 'Все сказали своё.' };
    }
    return { who: beat.who ?? 'narrator', text: beat.text ?? '' };
  }

  drawBadge(who) {
    const name = speakerName(who);
    if (!name) return;
    const label = this.makeText(name, 16, CREAM);
    const width = label.width + 18;
    const height = label.height + 8;
    const badge = new Graphics();
    badge.eventMode = 'none';
    badge.rect(0, 0, width, height).fill(SPEAKER_COLOR[who] ?? MUTED);
    label.position.set(9, 4);
    label.eventMode = 'none';
    const wrap = new Container();
    wrap.position.set(16, -height + 10);
    wrap.eventMode = 'none';
    wrap.addChild(badge, label);
    this.dialog.addChild(wrap);
  }

  drawChoices(beat) {
    if (beat.cycle) {
      this.drawCycle(beat);
      return;
    }
    const gap = 10;
    const width = (DIALOG.w - 40 - gap) / 2;
    const height = 58;
    beat.options.forEach((option, index) => {
      const button = new Container();
      button.eventMode = 'static';
      button.cursor = 'pointer';
      const face = new Graphics();
      face.rect(0, 0, width, height).fill(LINE);
      face.rect(3, 3, width - 6, height - 6).fill(index === 0 ? 0xf7c3d0 : PAPER_DEEP);
      const label = this.makeText(fill(option.label), 18, INK, {
        align: 'center',
        wrap: true,
        wrapWidth: width - 16,
      });
      label.anchor.set(0.5);
      label.position.set(width / 2, height / 2);
      label.eventMode = 'none';
      button.addChild(face, label);
      button.position.set(16 + index * (width + gap), DIALOG.h - height - 16);
      button.on('pointertap', (event) => {
        event.stopPropagation();
        this.choose(option);
      });
      this.dialog.addChild(button);
    });
  }

  drawCycle(beat) {
    const width = DIALOG.w - 48;
    const height = 58;
    const labelText = beat.cycle[this.choiceStep] ?? beat.cycle[beat.cycle.length - 1];
    const button = new Container();
    button.eventMode = 'static';
    button.cursor = 'pointer';
    const face = new Graphics();
    face.rect(0, 0, width, height).fill(LINE);
    face.rect(3, 3, width - 6, height - 6).fill(0xf7c3d0);
    const label = this.makeText(labelText, 16, INK, { align: 'center' });
    label.anchor.set(0.5);
    label.position.set(width / 2, height / 2);
    label.eventMode = 'none';
    button.addChild(face, label);
    button.position.set(24, DIALOG.h - height - 16);
    button.on('pointertap', (event) => {
      event.stopPropagation();
      if (this.choiceStep < beat.cycle.length - 1) {
        this.choiceStep += 1;
        this.mountDialog();
        return;
      }
      this.choose({ who: 'nika', text: 'Всё ок.' });
    });
    this.dialog.addChild(button);
  }

  drawRestart() {
    const width = DIALOG.w - 48;
    const height = 52;
    const button = new Container();
    button.eventMode = 'static';
    button.cursor = 'pointer';
    const face = new Graphics();
    face.rect(0, 0, width, height).fill(LINE);
    face.rect(3, 3, width - 6, height - 6).fill(0xf7c3d0);
    const label = this.makeText(this.currentBeat().button ?? 'сначала', 16, INK);
    label.anchor.set(0.5);
    label.position.set(width / 2, height / 2);
    label.eventMode = 'none';
    button.addChild(face, label);
    button.position.set(24, DIALOG.h - height - 16);
    button.on('pointertap', (event) => {
      event.stopPropagation();
      if (this.currentBeat().button) this.jumpBy(1);
      else this.jumpBy(-this.index);
    });
    this.dialog.addChild(button);
  }

  updateChrome() {
    const chapter = this.chapters[this.index];
    this.placeText.style.fontSize = 16;
    this.placeText.text = fill(chapter.place ?? '');
    while (this.placeText.width > 260 && this.placeText.style.fontSize > 8) {
      this.placeText.style.fontSize -= 8;
    }
    this.counterText.text = String(this.index + 1).padStart(2, '0');
    const progress = (this.index + 1) / this.chapters.length;
    this.bar.clear();
    this.bar.rect(8, 40, W - 16, 4).fill(0x3a2a30);
    this.bar.rect(8, 40, Math.max(4, (W - 16) * progress), 4).fill(0xe23d38);
  }

  pokeDone() {
    const actors = this.visual.actors.filter((actor) => actor.lines?.length);
    if (!actors.length) return true;
    return actors.every((actor) => this.poked.has(actor.id));
  }

  onPoke(view) {
    const lines = view.actor.lines ?? [];
    if (!lines.length) return;
    const cursor = this.lineCursor.get(view.id) ?? 0;
    const text = lines[cursor % lines.length];
    this.lineCursor.set(view.id, cursor + 1);
    this.poked.add(view.id);
    view.hop = 220;
    if (view.id === 'hopper') {
      view.shake = 420;
      view.bark = 520;
      view.sprite.texture = spriteTexture('hopper-bark');
    }
    this.spawnBubble(view, text);
    this.mountDialog();
  }

  clearBubbles() {
    for (const bubble of this.bubbles) bubble.node.destroy({ children: true });
    this.bubbles = [];
  }

  spawnBubble(view, text, hold = false) {
    this.clearBubbles();
    const label = this.makeText(fill(text), 16, INK, {
      align: 'center',
      wrap: true,
      wrapWidth: 168,
    });
    const pad = 8;
    const w = Math.ceil(label.width + pad * 2);
    const h = Math.ceil(label.height + pad * 2);
    let x = view.baseX - w / 2;
    x = Math.max(6, Math.min(SCENE.w - w - 6, x));
    const head = view.sprite.height;
    let y = view.baseY - head - h - 14;
    if (y < 6) y = 6;
    const tail = Math.max(12, Math.min(w - 12, view.baseX - x));
    const g = new Graphics();
    g.rect(0, 0, w, h).fill(LINE);
    g.rect(2, 2, w - 4, h - 4).fill(PAPER);
    g.rect(tail - 4, h, 8, 2).fill(LINE);
    g.rect(tail - 2, h + 2, 4, 2).fill(LINE);
    g.rect(tail - 1, h + 4, 2, 2).fill(LINE);
    label.position.set(pad, pad);
    const node = new Container();
    node.position.set(x, y);
    node.eventMode = 'none';
    node.addChild(g, label);
    this.world.addChild(node);
    this.bubbles.push({ node, life: hold ? 1e9 : 2600, hold });
  }

  choose(option) {
    if (this.showReply) return;
    this.chosen = option;
    this.showReply = true;
    this.spawnHearts(SCENE.w / 2, FOOT - 70);
    this.mountDialog();
  }

  spawnHearts(x, y) {
    for (let i = 0; i < 8; i += 1) {
      const heart = new Sprite(spriteTexture('heart'));
      heart.anchor.set(0.5);
      heart.scale.set(3);
      heart.roundPixels = true;
      heart.eventMode = 'none';
      heart.position.set(x + (Math.random() - 0.5) * 50, y);
      this.world.addChild(heart);
      this.hearts.push({
        node: heart,
        vx: (Math.random() - 0.5) * 0.08,
        vy: -0.08 - Math.random() * 0.06,
        life: 900 + Math.random() * 500,
      });
    }
  }

  goNext() {
    if (this.fading) return;
    const beat = this.currentBeat();
    if (beat.kind === 'end') return;
    if (beat.kind === 'choice' && !this.showReply) {
      this.nudge = 1;
      return;
    }
    if (beat.kind === 'poke' && !this.pokeDone()) {
      this.nudge = 1;
      return;
    }
    if (this.beat < this.chapters[this.index].beats.length - 1) {
      const next = this.beat + 1;
      if (this.chapters[this.index].beats[next].fade) {
        this.pendingBeat = next;
        this.fading = 'out-beat';
        return;
      }
      this.beat += 1;
      this.onBeat();
      return;
    }
    this.jumpBy(1);
  }

  back() {
    if (this.fading) return;
    if (this.beat > 0) {
      this.beat -= 1;
      this.onBeat();
      return;
    }
    this.jumpBy(-1);
  }

  jumpBy(delta) {
    const next = this.index + delta;
    if (this.fading || next < 0 || next >= this.chapters.length || next === this.index) return;
    this.pendingIndex = next;
    this.fading = 'out';
  }

  debugGo(index) {
    this.fading = null;
    this.fade.alpha = 0;
    this.index = index;
    this.enter();
  }

  tick(delta) {
    const dt = Math.min(50, delta);
    this.time += dt;

    if (this.fading === 'out') {
      this.fade.alpha = Math.min(1, this.fade.alpha + dt / 140);
      if (this.fade.alpha >= 1) {
        this.index = this.pendingIndex;
        this.enter();
        this.fading = 'in';
      }
    } else if (this.fading === 'out-beat') {
      this.fade.alpha = Math.min(1, this.fade.alpha + dt / 200);
      if (this.fade.alpha >= 1) {
        this.beat = this.pendingBeat;
        this.onBeat();
        this.fadeHold = 180;
        this.fading = 'hold-beat';
      }
    } else if (this.fading === 'hold-beat') {
      this.fadeHold -= dt;
      if (this.fadeHold <= 0) this.fading = 'in';
    } else if (this.fading === 'in') {
      this.fade.alpha = Math.max(0, this.fade.alpha - dt / 180);
      if (this.fade.alpha <= 0) this.fading = null;
    }

    if (this.nudge > 0) {
      this.dialog.x = DIALOG.x + Math.sin(this.nudge * 28) * 4;
      this.nudge -= dt / 280;
      if (this.nudge <= 0) {
        this.nudge = 0;
        this.dialog.x = DIALOG.x;
      }
    }

    for (const view of this.views) {
      if (view.actor.roam && !reduceMotion) {
        const roam = view.actor.roam;
        view.baseX += view.dir * roam.speed * dt;
        if (view.baseX <= roam.min) {
          view.baseX = roam.min;
          view.dir = 1;
        } else if (view.baseX >= roam.max) {
          view.baseX = roam.max;
          view.dir = -1;
        }
        const size = Math.abs(view.sprite.scale.y) || 1;
        view.sprite.scale.x = size * view.dir;
      }
      const bob = reduceMotion ? 0 : Math.round(Math.sin(this.time / 280 + view.phase) * 1);
      const gallop = view.actor.roam && !reduceMotion ? Math.round(Math.abs(Math.sin(this.time / 90 + view.phase)) * 4) : 0;
      const hop = view.hop > 0 ? -4 : 0;
      const shake = view.shake > 0 && Math.floor(this.time / 40) % 2 === 0 ? 1 : 0;
      view.sprite.position.set(view.baseX + shake, view.baseY + bob + hop - gallop);
      if (view.shadow) view.shadow.position.set(view.baseX, view.baseY);
      if (view.tag) view.tag.position.set(view.baseX, view.baseY - view.sprite.height - gallop - 2);
      if (view.hop > 0) view.hop -= dt;
      if (view.shake > 0) view.shake -= dt;
      if (view.bark > 0) {
        view.bark -= dt;
        if (view.bark <= 0) view.sprite.texture = view.baseTexture;
      }
      if (view.arrow) {
        const height = view.sprite.height;
        view.arrow.visible = !this.poked.has(view.id);
        view.arrow.position.set(
          view.baseX,
          view.baseY - height - 8 - (Math.floor(this.time / 180) % 2 === 0 ? 0 : 4),
        );
      }
      view.drops.forEach((drop, index) => {
        const cycle = 1100;
        const t = reduceMotion ? 0.15 : ((this.time + index * 550) % cycle) / cycle;
        const fall = Math.round(t * 36);
        drop.visible = true;
        drop.alpha = 1 - t;
        drop.position.set(
          Math.round(view.sprite.x - 6 + index * 12),
          Math.round(view.sprite.y - view.sprite.height + 10 + fall),
        );
      });
    }
    this.placeLeash();

    if (this.arrow) {
      const beat = this.currentBeat();
      const ready = beat.kind === 'poke' ? this.pokeDone() : beat.kind !== 'choice' || this.showReply;
      this.arrow.visible = ready && (reduceMotion || Math.floor(this.time / 350) % 2 === 0);
    }

    if (this.dream && !reduceMotion) {
      this.dream.y = this.dreamBase + Math.round(Math.sin(this.time / 480));
    }

    if (this.letter && !reduceMotion) {
      const pulse = 1 + Math.sin(this.time / 220) * 0.08;
      this.letter.scale.set(pulse);
    }

    this.bubbles = this.bubbles.filter((bubble) => {
      if (bubble.hold) return true;
      bubble.life -= dt;
      bubble.node.alpha = Math.max(0, Math.min(1, bubble.life / 400));
      if (bubble.life > 0) return true;
      bubble.node.destroy({ children: true });
      return false;
    });

    this.hearts = this.hearts.filter((heart) => {
      heart.life -= dt;
      heart.node.x += heart.vx * dt;
      heart.node.y += heart.vy * dt;
      heart.node.alpha = Math.max(0, heart.life / 400);
      if (heart.life > 0) return true;
      heart.node.destroy();
      return false;
    });

    if (this.visual?.bg === 'wait-room' && this.weather) {
      if (Math.random() < dt / 70) {
        const drop = new Sprite(spriteTexture('drop'));
        drop.scale.set(2);
        drop.roundPixels = true;
        drop.eventMode = 'none';
        drop.position.set(Math.random() * SCENE.w, -8);
        this.weather.addChild(drop);
        this.rain.push({ node: drop, speed: 0.25 + Math.random() * 0.15 });
      }
      this.rain = this.rain.filter((drop) => {
        drop.node.y += drop.speed * dt;
        if (drop.node.y < SCENE.h) return true;
        drop.node.destroy();
        return false;
      });
    }
  }
}
