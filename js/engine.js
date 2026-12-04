// Game engine: rendering, input, tile maps, path-finding, actors, dialogs and scenes.
//
// Scenes are plain data + async scripts (see js/scenes/*.js). A scene provides:
//   map:     array of strings, one char per 16x16 tile
//   tiles:   char -> tile type ('wall' or a floor type known to drawFloor)
//   objects: furniture / items / doors, each optionally with an async interact()
//   start:   {x, y, dir} for Lena
//   hints:   lines Lena says when you tap her and she "thinks"
//   onEnter: async script that runs when the scene starts
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});
  const { rect } = G.px;

  const W = 320;
  const H = 180;
  const T = 16;
  G.W = W; G.H = H; G.T = T;

  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  // Tile types Lena can't walk on. Everything else is floor.
  const SOLID_TILES = new Set(['wall', 'railing', 'outside']);

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ============================================================== Actor ===
  /**
   * Lena. Moves tile-by-tile along a path, plays "actions" (wave, jump, ...)
   * when tapped, and can show a small emote icon above her head.
   */
  class Actor {
    constructor(game, frames) {
      this.game = game;
      this.frames = frames;
      this.tx = 0; this.ty = 0; // tile position (last reached tile)
      this.x = 0; this.y = 0;   // pixel position (top-left of tile)
      this.dir = 'down';
      this.path = [];
      this.speed = 72; // px / second
      this.walkT = 0;
      this.action = null;
      this.emote = null;
      this.visible = true;
      this._arrive = null;
    }

    place(tx, ty, dir) {
      this.tx = tx; this.ty = ty;
      this.x = tx * T; this.y = ty * T;
      if (dir) this.dir = dir;
      this.stop();
    }

    get walking() { return this.path.length > 0; }
    get busy() { return this.walking || !!this.action; }

    stop() {
      this.path = [];
      const r = this._arrive;
      this._arrive = null;
      if (r) r(false);
    }

    /** Walk to a tile. Resolves true on arrival, false if no path / interrupted. */
    walkTo(tx, ty) {
      const path = this.game.findPath(this.tx, this.ty, tx, ty);
      this.stop();
      if (!path) return Promise.resolve(false);
      if (path.length === 0) return Promise.resolve(true);
      this.cancelAction();
      this.path = path;
      return new Promise((res) => { this._arrive = res; });
    }

    face(dir) { this.dir = dir; }

    faceTowards(o) {
      if (this.ty < o.y) this.dir = 'down';
      else if (this.ty >= o.y + o.h) this.dir = 'up';
      else if (this.tx < o.x) this.dir = 'right';
      else this.dir = 'left';
    }

    /** Play a named action from ACTIONS. Resolves when it finishes. */
    play(name) {
      this.cancelAction();
      const def = ACTIONS[name];
      return new Promise((resolve) => {
        this.action = { name, def, t: 0, resolve };
        if (def.start) def.start(this);
      });
    }

    cancelAction() {
      if (!this.action) return;
      const a = this.action;
      this.action = null;
      this.emote = null;
      a.resolve();
    }

    showEmote(icon, seconds) {
      this.emote = { icon, until: this.game.time + seconds };
    }

    update(dt) {
      let moving = false;
      let step = this.speed * dt;
      while (step > 0 && this.path.length) {
        moving = true;
        const n = this.path[0];
        const gx = n.x * T;
        const gy = n.y * T;
        const dx = gx - this.x;
        const dy = gy - this.y;
        if (dx > 0) this.dir = 'right';
        else if (dx < 0) this.dir = 'left';
        else if (dy > 0) this.dir = 'down';
        else if (dy < 0) this.dir = 'up';
        const dist = Math.abs(dx) + Math.abs(dy);
        if (dist <= step) {
          this.x = gx; this.y = gy;
          this.tx = n.x; this.ty = n.y;
          this.path.shift();
          step -= dist;
          if (!this.path.length) {
            const r = this._arrive;
            this._arrive = null;
            if (r) r(true);
          }
        } else {
          this.x += Math.sign(dx) * step;
          this.y += Math.sign(dy) * step;
          step = 0;
        }
      }
      this.walkT = moving ? this.walkT + dt : 0;

      if (this.action) {
        const a = this.action;
        a.t += dt;
        if (a.t >= a.def.dur) {
          this.action = null;
          if (a.def.end) a.def.end(this);
          a.resolve();
        }
      }
      if (this.emote && this.game.time > this.emote.until) this.emote = null;
    }

    draw(ctx, cam) {
      if (!this.visible) return;
      let frame;
      let dy = 0;
      let dir = this.dir;
      let squash = 0;
      if (this.action) {
        const r = this.action.def.render(this.action.t, this) || {};
        if (r.dir) dir = r.dir;
        dy = r.dy || 0;
        squash = r.squash || 0;
        frame = r.frame ? this.frames[r.frame] : null;
      }
      if (!frame) {
        const set = this.frames[dir];
        if (this.walkT > 0) {
          const phase = Math.floor(this.walkT * 8) % 4;
          frame = [set.stepA, set.stand, set.stepB, set.stand][phase];
        } else {
          frame = set.stand;
        }
      }
      const px = Math.round(this.x - cam.x);
      const py = Math.round(this.y - cam.y);
      // Shadow (shrinks when jumping).
      const sw = Math.max(6, 10 + Math.round(dy / 2));
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(px + 8 - sw / 2, py + 12, sw, 3);
      ctx.fillRect(px + 8 - sw / 2 + 1, py + 11, sw - 2, 5);
      // Sprite is drawn 4px higher than its tile so the head overlaps the tile above (3/4 view).
      if (squash) {
        ctx.drawImage(frame, px - squash, py - 4 + dy + squash * 2, 16 + squash * 2, 16 - squash * 2);
      } else {
        ctx.drawImage(frame, px, py - 4 + dy);
      }
      if (this.emote) {
        const icon = G.sprites.emote[this.emote.icon];
        const bx = px + 3;
        const by = py - 17 + dy;
        rect(ctx, '#2b1b24', bx, by, 11, 10);
        rect(ctx, '#ffffff', bx + 1, by + 1, 9, 8);
        rect(ctx, '#2b1b24', bx + 4, by + 10, 3, 1);
        rect(ctx, '#2b1b24', bx + 5, by + 11, 1, 1);
        ctx.drawImage(icon, bx + 2, by + 1);
      }
    }

    /** Screen-space (game pixels) hit box for taps. */
    hit(gx, gy, cam) {
      const px = this.x - cam.x;
      const py = this.y - cam.y;
      return gx >= px + 1 && gx < px + 15 && gy >= py - 5 && gy < py + 16;
    }
  }

  // Actions Lena performs when tapped. render(t) returns frame/offset overrides.
  const ACTIONS = {
    wave: {
      dur: 1.3,
      start: (a) => { a.game.bubble('Hi there!'); G.audio.click(); },
      render: (t) => ({ frame: Math.floor(t * 6) % 2 ? 'waveA' : 'waveB' }),
    },
    jump: {
      dur: 0.9,
      start: () => { G.audio.jump(); setTimeout(() => G.audio.jump(), 450); },
      render: (t) => {
        const p = (t % 0.45) / 0.45;
        return { dir: 'down', dy: -Math.round(Math.sin(p * Math.PI) * 9), squash: p < 0.08 || p > 0.92 ? 1 : 0 };
      },
    },
    spin: {
      dur: 1.0,
      start: (a) => { a.game.bubble('Ta-da!'); G.audio.tone(500, 0.3, { slideTo: 1000, vol: 0.03 }); },
      render: (t) => ({ dir: t > 0.85 ? 'down' : ['down', 'right', 'up', 'left'][Math.floor(t * 14) % 4] }),
    },
    dance: {
      dur: 1.6,
      start: (a) => { a.showEmote('note', 1.6); G.audio.dance(); },
      render: (t) => {
        const beat = Math.floor(t * 5);
        return { dir: beat % 2 ? 'left' : 'right', dy: beat % 2 ? -2 : 0 };
      },
    },
    happy: {
      dur: 1.5,
      start: (a) => { a.showEmote('heart', 1.5); a.game.bubble('Merry Christmas!'); G.audio.item(); },
      render: (t) => ({ frame: 'happy', dy: t < 0.3 ? -Math.round(Math.sin((t / 0.3) * Math.PI) * 4) : 0 }),
    },
    think: {
      dur: 2.2,
      start: (a) => { a.showEmote('question', 2.2); a.game.giveHint(); },
      render: (t) => ({ dir: t < 0.6 ? 'left' : t < 1.2 ? 'right' : 'down' }),
    },
    sneeze: {
      dur: 1.3,
      start: (a) => a.showEmote('dots', 0.7),
      render: (t, a) => {
        if (t < 0.7) return { dir: 'down', squash: t > 0.5 ? 1 : 0 };
        if (!a._sneezed) { a._sneezed = true; G.audio.sneeze(); a.game.bubble('Achoo!'); }
        return { dir: 'down', dy: t < 0.85 ? -3 : 0 };
      },
      end: (a) => { a._sneezed = false; },
    },
    found: {
      dur: 1.6,
      start: (a) => { a.showEmote('sparkle', 1.6); },
      render: (t) => ({ frame: 'happy', dy: -Math.round(Math.abs(Math.sin(t * 6)) * 3) }),
    },
    shrug: {
      dur: 0.9,
      start: (a) => a.showEmote('dots', 0.9),
      render: (t) => ({ dir: 'down', dy: t > 0.3 && t < 0.6 ? -1 : 0 }),
    },
  };

  // Order of moves when you keep tapping Lena. 'think' gives a hint.
  const TAP_CYCLE = ['wave', 'jump', 'think', 'spin', 'dance', 'think', 'happy', 'sneeze'];

  // ============================================================= Engine ===
  class Engine {
    constructor() {
      this.canvas = document.getElementById('screen');
      this.ctx = this.canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.stage = document.getElementById('stage');
      this.ui = {
        dialog: document.getElementById('dialog'),
        dialogName: document.getElementById('dialog-name'),
        dialogText: document.getElementById('dialog-text'),
        bubble: document.getElementById('bubble'),
        fade: document.getElementById('fade'),
        card: document.getElementById('card'),
        cardTitle: document.getElementById('card-title'),
        cardText: document.getElementById('card-text'),
        cardBtn: document.getElementById('card-btn'),
        itemView: document.getElementById('item-view'),
        itemPic: document.getElementById('item-pic'),
        itemTitle: document.getElementById('item-title'),
        itemText: document.getElementById('item-text'),
      };
      this.scale = 1;
      this.time = 0;
      this.locks = 0;
      this.scene = null;
      this.sceneId = null;
      this.lena = new Actor(this, G.sprites.lena);
      this.cam = { x: 0, y: 0 };
      this.marker = null;
      this.tapIndex = 0;
      this.hintIndex = 0;
      this.idle = 0;
      this.idleHinted = false;
      this.dialogState = null;
      this.bubbleUntil = 0;
      this.fadeAlpha = 0;
      this.snow = [];
      this.paused = true; // until the title screen is dismissed
      // Found items, shown top-left. Each: {id, icon, title, text, note?}.
      this.items = [];
      this.flying = [];   // items animating towards their HUD slot
      this.modal = false; // a scene close-up (e.g. mailboxes) is capturing input

      for (let i = 0; i < 70; i++) {
        this.snow.push({ x: Math.random() * W, y: Math.random() * H, s: 0.4 + Math.random() * 0.8, w: Math.random() * 6 });
      }

      this._bindInput();
      this._resize();
      window.addEventListener('resize', () => this._resize());
      window.addEventListener('orientationchange', () => setTimeout(() => this._resize(), 200));

      this._last = performance.now();
      requestAnimationFrame((t) => this._frame(t));
    }

    // ------------------------------------------------------------ layout --
    _resize() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let s = Math.min(vw / W, vh / H);
      // Prefer whole-number scaling (crisper pixels) unless it wastes too much space.
      if (s >= 2 && Math.floor(s) / s >= 0.85) s = Math.floor(s);
      this.scale = s;
      this.stage.style.width = `${Math.floor(W * s)}px`;
      this.stage.style.height = `${Math.floor(H * s)}px`;
      this.stage.style.setProperty('--px', `${s}px`);
    }

    // ------------------------------------------------------------- input --
    _bindInput() {
      const toGame = (e) => {
        const r = this.canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - r.left) * W) / r.width,
          y: ((e.clientY - r.top) * H) / r.height,
        };
      };
      this.stage.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        G.audio.unlock();
        if (this._itemViewClose) { this._itemViewClose(); return; }
        if (this.dialogState) { this._advanceDialog(); return; }
        if (e.target !== this.canvas) return;
        const p = toGame(e);
        this.onTap(p.x, p.y);
      });
      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.scene || !this.scene.map) return;
        const p = toGame(e);
        const hot = this.modal || this._slotAt(p.x, p.y) >= 0 ||
          this.lena.hit(p.x, p.y, this.cam) || !!this._objectAt(p.x, p.y);
        this.canvas.style.cursor = hot ? 'pointer' : 'default';
      });
      window.addEventListener('keydown', (e) => this._onKey(e));
    }

    _onKey(e) {
      const key = e.key;
      if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        G.audio.unlock();
        if (this._itemViewClose) { this._itemViewClose(); return; }
        if (this.dialogState) { this._advanceDialog(); return; }
        if (this.canControl() && !this.modal) this._interactFacing();
        return;
      }
      const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
      const dir = map[key];
      if (!dir || !this.canControl() || this.modal || this.lena.walking) return;
      e.preventDefault();
      this.idle = 0;
      const nx = this.lena.tx + DIRS[dir].x;
      const ny = this.lena.ty + DIRS[dir].y;
      this.lena.cancelAction();
      if (this.walkable(nx, ny)) this.lena.walkTo(nx, ny);
      else { this.lena.face(dir); }
    }

    canControl() {
      return !this.paused && this.locks === 0 && !this.dialogState && !this._itemViewClose && this.scene && this.scene.map;
    }

    onTap(gx, gy) {
      if (!this.canControl()) return;
      this.idle = 0;
      if (this.modal) {
        if (this.scene.handleTap) this.scene.handleTap(this, gx, gy);
        return;
      }
      const slot = this._slotAt(gx, gy);
      if (slot >= 0) { G.audio.click(); this.showItem(this.items[slot]); return; }
      if (this.lena.hit(gx, gy, this.cam)) { this.tapLena(); return; }
      const obj = this._objectAt(gx, gy);
      if (obj) { this.goInteract(obj); return; }
      const tx = Math.floor((gx + this.cam.x) / T);
      const ty = Math.floor((gy + this.cam.y) / T);
      if (this.walkable(tx, ty)) {
        this.marker = { x: tx, y: ty, t: 0 };
        this.lena.walkTo(tx, ty);
      } else if (this.scene.onBlockedTap) {
        this.scene.onBlockedTap(this, this.tileAt(tx, ty), tx, ty);
      } else {
        G.audio.bump();
      }
    }

    tapLena() {
      this.lena.stop();
      const name = TAP_CYCLE[this.tapIndex % TAP_CYCLE.length];
      this.tapIndex++;
      this.lena.play(name);
    }

    giveHint() {
      const hints = (this.scene && this.scene.currentHints && this.scene.currentHints(this)) || (this.scene && this.scene.hints) || [];
      if (!hints.length) return;
      const text = hints[Math.min(this.hintIndex, hints.length - 1)];
      this.hintIndex++;
      this.bubble(text, 3.2);
    }

    _interactFacing() {
      const d = DIRS[this.lena.dir];
      const o = this._objectAtTile(this.lena.tx + d.x, this.lena.ty + d.y);
      if (o && o.interact) this._runInteract(o);
    }

    async goInteract(o) {
      const l = this.lena;
      if (!this._adjacent(l.tx, l.ty, o)) {
        const target = this._nearestAdjacent(o);
        if (!target) { G.audio.bump(); return; }
        this.marker = { x: target.x, y: target.y, t: 0 };
        const ok = await l.walkTo(target.x, target.y);
        if (!ok) return; // interrupted by another tap
      }
      this._runInteract(o);
    }

    async _runInteract(o) {
      this.lena.stop();
      this.lena.cancelAction();
      this.lena.faceTowards(o);
      await this.run(() => o.interact(this, o));
    }

    _adjacent(tx, ty, o) {
      const inX = tx >= o.x && tx < o.x + o.w;
      const inY = ty >= o.y && ty < o.y + o.h;
      return (inX && (ty === o.y - 1 || ty === o.y + o.h)) || (inY && (tx === o.x - 1 || tx === o.x + o.w));
    }

    _nearestAdjacent(o) {
      const dist = this._distances(this.lena.tx, this.lena.ty);
      let best = null;
      for (let y = o.y - 1; y <= o.y + o.h; y++) {
        for (let x = o.x - 1; x <= o.x + o.w; x++) {
          if (!this._adjacent(x, y, o)) continue;
          const d = dist.get(`${x},${y}`);
          if (d === undefined) continue;
          if (!best || d < best.d) best = { x, y, d };
        }
      }
      return best;
    }

    // --------------------------------------------------------- world map --
    tileAt(x, y) {
      const s = this.scene;
      if (!s || !s.map || y < 0 || y >= s.map.length || x < 0 || x >= s.map[0].length) return 'wall';
      return s.tiles[s.map[y][x]] || 'wall';
    }

    _objectAtTile(x, y) {
      if (!this.scene || !this.scene.objects) return null;
      return this.scene.objects.find((o) => !o.hidden && o.layer !== 'floor' && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h) || null;
    }

    /** Topmost interactable object under a screen point (uses the drawn height too). */
    _objectAt(gx, gy) {
      if (!this.scene || !this.scene.objects) return null;
      const wx = gx + this.cam.x;
      const wy = gy + this.cam.y;
      let best = null;
      for (const o of this.scene.objects) {
        if (o.hidden || !o.interact) continue;
        const top = o.y * T - (o.tall || 0);
        const bottom = (o.y + o.h) * T;
        if (wx >= o.x * T && wx < (o.x + o.w) * T && wy >= top && wy < bottom) {
          if (!best || bottom > (best.y + best.h) * T) best = o;
        }
      }
      return best;
    }

    walkable(x, y) {
      const o = this._objectAtTile(x, y);
      if (o) return !!o.walkable;
      const t = this.tileAt(x, y);
      return !SOLID_TILES.has(t) && !(this.scene && this.scene.solidTiles && this.scene.solidTiles.has(t));
    }

    _distances(sx, sy) {
      const dist = new Map([[`${sx},${sy}`, 0]]);
      const q = [[sx, sy]];
      while (q.length) {
        const [x, y] = q.shift();
        const d = dist.get(`${x},${y}`);
        for (const k in DIRS) {
          const nx = x + DIRS[k].x;
          const ny = y + DIRS[k].y;
          const key = `${nx},${ny}`;
          if (dist.has(key) || !this.walkable(nx, ny)) continue;
          dist.set(key, d + 1);
          q.push([nx, ny]);
        }
      }
      return dist;
    }

    /** BFS path from (sx,sy) to (tx,ty), excluding the start tile. null if unreachable. */
    findPath(sx, sy, tx, ty) {
      if (sx === tx && sy === ty) return [];
      if (!this.walkable(tx, ty)) return null;
      const prev = new Map([[`${sx},${sy}`, null]]);
      const q = [[sx, sy]];
      while (q.length) {
        const [x, y] = q.shift();
        if (x === tx && y === ty) break;
        for (const k in DIRS) {
          const nx = x + DIRS[k].x;
          const ny = y + DIRS[k].y;
          const key = `${nx},${ny}`;
          if (prev.has(key) || !this.walkable(nx, ny)) continue;
          prev.set(key, [x, y]);
          q.push([nx, ny]);
        }
      }
      if (!prev.has(`${tx},${ty}`)) return null;
      const path = [];
      let cur = [tx, ty];
      while (cur && !(cur[0] === sx && cur[1] === sy)) {
        path.unshift({ x: cur[0], y: cur[1] });
        cur = prev.get(`${cur[0]},${cur[1]}`);
      }
      return path;
    }

    // ------------------------------------------------------------ scenes --
    async goto(id, { fade = true } = {}) {
      const factory = G.scenes[id];
      if (!factory) throw new Error(`Unknown scene ${id}`);
      if (fade) await this.fadeTo(1);
      this.hideBubble();
      this.ui.card.classList.add('hidden');
      this.scene = factory();
      this.sceneId = id;
      this.hintIndex = 0;
      this.tapIndex = 0;
      this.idle = 0;
      this.idleHinted = false;
      this.marker = null;
      this.modal = false;
      this.lena.visible = true;
      this.lena.cancelAction();
      if (this.scene.start) this.lena.place(this.scene.start.x, this.scene.start.y, this.scene.start.dir);
      this._prerender();
      this._updateCamera(true);
      if (fade) await this.fadeTo(0);
      if (this.scene.onEnter) await this.run(() => this.scene.onEnter(this));
    }

    _prerender() {
      const s = this.scene;
      this.bg = null;
      if (!s.map) return;
      const c = document.createElement('canvas');
      c.width = s.map[0].length * T;
      c.height = s.map.length * T;
      const ctx = c.getContext('2d');
      for (let y = 0; y < s.map.length; y++) {
        for (let x = 0; x < s.map[0].length; x++) {
          const t = this.tileAt(x, y);
          if (t === 'wall') {
            const below = this.tileAt(x, y + 1);
            (s.drawWall || G.tiles.wall)(ctx, x * T, y * T, below !== 'wall', x, y);
          } else {
            (G.tiles[t] || G.tiles.wood)(ctx, x * T, y * T, x, y, this);
          }
        }
      }
      // Floor-level decorations (rugs, mats, windows on walls) are baked into the background.
      for (const o of s.objects || []) {
        if (o.layer === 'floor' && o.draw) o.draw(ctx, o.x * T, o.y * T, o, this);
      }
      this.bg = c;
    }

    _updateCamera(snap) {
      const s = this.scene;
      if (!s || !s.map) { this.cam.x = 0; this.cam.y = 0; return; }
      const mw = s.map[0].length * T;
      const mh = s.map.length * T;
      const want = (size, view, center) => {
        if (size <= view) return -Math.floor((view - size) / 2);
        return Math.max(0, Math.min(size - view, center - view / 2));
      };
      const tx = want(mw, W, this.lena.x + 8);
      const ty = want(mh, H, this.lena.y + 8);
      if (snap) { this.cam.x = tx; this.cam.y = ty; return; }
      this.cam.x += (tx - this.cam.x) * 0.15;
      this.cam.y += (ty - this.cam.y) * 0.15;
    }

    // ----------------------------------------------------------- scripts --
    /** Runs an async script while blocking player input. */
    async run(fn) {
      this.locks++;
      try { await fn(); } finally { this.locks--; }
    }

    wait(ms) { return wait(ms); }

    fadeTo(target, ms = 450) {
      const from = this.fadeAlpha;
      const start = performance.now();
      return new Promise((res) => {
        const step = () => {
          const p = Math.min(1, (performance.now() - start) / ms);
          this.fadeAlpha = from + (target - from) * p;
          this.ui.fade.style.opacity = String(this.fadeAlpha);
          if (p < 1) requestAnimationFrame(step); else res();
        };
        step();
      });
    }

    /**
     * Shows dialog lines one by one; resolves when the player has read them all.
     * Each line is a string (spoken by Lena) or {name, text}.
     */
    say(lines) {
      if (!Array.isArray(lines)) lines = [lines];
      this.hideBubble();
      return new Promise((resolve) => {
        this.dialogState = { lines, i: -1, resolve, shown: 0, text: '', typing: false };
        this.ui.dialog.classList.remove('hidden');
        this._nextLine();
      });
    }

    _nextLine() {
      const st = this.dialogState;
      st.i++;
      if (st.i >= st.lines.length) {
        this.ui.dialog.classList.add('hidden');
        this.dialogState = null;
        st.resolve();
        return;
      }
      const line = st.lines[st.i];
      const obj = typeof line === 'string' ? { name: 'Lena', text: line } : line;
      this.ui.dialogName.textContent = G.t(obj.name || '');
      st.text = G.t(obj.text);
      st.shown = 0;
      st.typing = true;
      this.ui.dialog.classList.add('typing');
      this.ui.dialogText.textContent = '';
    }

    _advanceDialog() {
      const st = this.dialogState;
      if (!st) return;
      if (st.typing) {
        st.shown = st.text.length;
      } else {
        G.audio.click();
        this._nextLine();
      }
    }

    _updateDialog(dt) {
      const st = this.dialogState;
      if (!st || !st.typing) return;
      const before = Math.floor(st.shown);
      st.shown = Math.min(st.text.length, st.shown + dt * 45);
      const now = Math.floor(st.shown);
      if (now !== before && now % 2 === 0) G.audio.blip();
      this.ui.dialogText.textContent = st.text.slice(0, now);
      if (now >= st.text.length) {
        st.typing = false;
        this.ui.dialog.classList.remove('typing');
      }
    }

    /** Small non-blocking speech bubble above Lena. */
    bubble(text, seconds = 2.2) {
      this.ui.bubble.textContent = G.t(text);
      this.ui.bubble.classList.remove('hidden');
      // Restart the pop animation.
      this.ui.bubble.style.animation = 'none';
      void this.ui.bubble.offsetWidth;
      this.ui.bubble.style.animation = '';
      this.bubbleUntil = this.time + seconds;
      this._bubbleW = this.ui.bubble.offsetWidth; // measure once, not every frame
      this._positionBubble();
    }

    hideBubble() {
      this.ui.bubble.classList.add('hidden');
      this.bubbleUntil = 0;
    }

    _positionBubble() {
      const b = this.ui.bubble;
      const s = this.scale;
      let x = (this.lena.x - this.cam.x + 8) * s;
      const y = (this.lena.y - this.cam.y - (this.lena.emote ? 19 : 6)) * s;
      // Keep it on screen.
      const half = (this._bubbleW || 0) / 2 + 4;
      x = Math.max(half, Math.min(W * s - half, x));
      b.style.left = `${x}px`;
      b.style.top = `${y}px`;
    }

    showCard({ title, text, button, onClick }) {
      // Re-translated whenever the language changes while the card is open.
      this._card = { title, text, button };
      this._applyCardText();
      this.ui.cardBtn.onclick = () => { G.audio.click(); onClick(); };
      this.ui.card.classList.remove('hidden');
    }

    _applyCardText() {
      if (!this._card) return;
      this.ui.cardTitle.textContent = G.t(this._card.title);
      this.ui.cardText.textContent = G.t(this._card.text);
      this.ui.cardBtn.textContent = G.t(this._card.button);
    }

    // -------------------------------------------------------------- loop --
    _frame(now) {
      const dt = Math.min(0.05, (now - this._last) / 1000);
      this._last = now;
      this.time += dt;
      this._update(dt);
      this._draw();
      requestAnimationFrame((t) => this._frame(t));
    }

    _update(dt) {
      for (const f of this.snow) {
        f.y += f.s * 18 * dt;
        f.x += Math.sin(this.time * 1.5 + f.w) * 6 * dt;
        if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
      }
      if (this.paused || !this.scene) return;
      if (this.flying.length) {
        for (const f of this.flying) f.t += dt;
        this.flying = this.flying.filter((f) => f.t < f.dur);
      }
      this.lena.update(dt);
      if (this.scene.update) this.scene.update(this, dt);
      this._updateCamera(false);
      this._updateDialog(dt);
      if (this.marker) { this.marker.t += dt; if (this.marker.t > 0.6 || !this.lena.walking) this.marker = null; }
      if (this.bubbleUntil) {
        if (this.time > this.bubbleUntil) this.hideBubble(); else this._positionBubble();
      }
      // Gentle nudge if the player seems stuck.
      if (this.canControl() && !this.modal && !this.lena.busy) {
        this.idle += dt;
        if (this.idle > 14 && !this.idleHinted) {
          this.idleHinted = true;
          this.lena.showEmote('question', 2.5);
          this.bubble('Psst! Tap me for a hint.', 3);
        }
      } else {
        this.idle = 0;
      }
    }

    _draw() {
      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = false;
      const s = this.scene;
      if (this.paused || !s) {
        this._drawNight(ctx);
        return;
      }
      if (s.draw) { s.draw(ctx, this); }
      if (!s.map) return;

      ctx.fillStyle = '#0b0918';
      ctx.fillRect(0, 0, W, H);
      const cx = Math.round(this.cam.x);
      const cy = Math.round(this.cam.y);
      ctx.drawImage(this.bg, -cx, -cy);

      if (this.marker) {
        const m = this.marker;
        const a = 1 - m.t / 0.6;
        ctx.fillStyle = `rgba(255,255,255,${0.6 * a})`;
        ctx.fillRect(m.x * T - cx + 5, m.y * T - cy + 7, 6, 2);
        ctx.fillRect(m.x * T - cx + 7, m.y * T - cy + 5, 2, 6);
      }

      // Depth-sort objects and Lena by their bottom edge. Objects don't move, so
      // their order is computed once per scene; Lena is merged in while drawing
      // (no per-frame allocations -> no garbage-collector hiccups).
      if (!this._sorted || this._sortedFor !== s) {
        this._sorted = (s.objects || []).filter((o) => o.layer !== 'floor' && o.draw)
          .sort((a, b) => ((a.y + a.h) * T + (a.z || 0)) - ((b.y + b.h) * T + (b.z || 0)));
        this._sortedFor = s;
      }
      const lz = this.lena.y + T + 0.5;
      let lenaDrawn = false;
      this._camPt = this._camPt || { x: 0, y: 0 };
      this._camPt.x = cx;
      this._camPt.y = cy;
      for (const o of this._sorted) {
        if (!lenaDrawn && (o.y + o.h) * T + (o.z || 0) > lz) {
          this.lena.draw(ctx, this._camPt);
          lenaDrawn = true;
        }
        if (!o.hidden) o.draw(ctx, o.x * T - cx, o.y * T - cy, o, this);
      }
      if (!lenaDrawn) this.lena.draw(ctx, this._camPt);

      if (s.drawOverlay) s.drawOverlay(ctx, this);
      this._drawHud(ctx);
    }

    // -------------------------------------------------------------- items --
    _slotPos(i) { return { x: 3 + i * 20, y: 3 }; }

    _slotAt(gx, gy) {
      if (!this.scene || !this.scene.map) return -1;
      for (let i = 0; i < this.items.length; i++) {
        const p = this._slotPos(i);
        if (gx >= p.x && gx < p.x + 17 && gy >= p.y && gy < p.y + 14) return i;
      }
      return -1;
    }

    worldToScreen(wx, wy) { return { x: wx - this.cam.x, y: wy - this.cam.y }; }

    /** Adds an item to the top-left HUD; it flies there from `from` (screen coords). */
    addItem(item, from) {
      if (this.hasItem(item.id)) return;
      this.items.push(item);
      if (from) this.flying.push({ item, sx: from.x, sy: from.y, t: 0, dur: 0.9 });
    }

    hasItem(id) { return this.items.some((i) => i.id === id); }
    removeItem(id) { this.items = this.items.filter((i) => i.id !== id); }
    clearItems() { this.items = []; this.flying = []; }

    /** Opens the "inspect item" card. Resolves when the player closes it. */
    showItem(item) {
      const v = this.ui;
      v.itemPic.replaceChildren();
      if (item.note) {
        const paper = document.createElement('div');
        paper.className = 'paper';
        paper.textContent = item.note;
        v.itemPic.appendChild(paper);
      } else if (item.icon) {
        const c = document.createElement('canvas');
        c.width = item.icon.width;
        c.height = item.icon.height;
        c.getContext('2d').drawImage(item.icon, 0, 0);
        c.className = 'pixel-icon';
        v.itemPic.appendChild(c);
      }
      v.itemTitle.textContent = G.t(item.title);
      v.itemText.textContent = G.t(item.text);
      v.itemView.classList.remove('hidden');
      this.hideBubble();
      return new Promise((resolve) => {
        // Ignore the click that opened it.
        setTimeout(() => {
          this._itemViewClose = () => {
            G.audio.click();
            v.itemView.classList.add('hidden');
            this._itemViewClose = null;
            resolve();
          };
        }, 150);
      });
    }

    _drawHud(ctx) {
      for (let i = 0; i < this.items.length; i++) {
        const item = this.items[i];
        const p = this._slotPos(i);
        const fly = this.flying.find((f) => f.item === item);
        rect(ctx, 'rgba(20,17,42,0.7)', p.x, p.y, 17, 14);
        const edge = fly ? 'rgba(255,233,168,0.4)' : '#ffe9a8';
        rect(ctx, edge, p.x, p.y, 17, 1);
        rect(ctx, edge, p.x, p.y + 13, 17, 1);
        rect(ctx, edge, p.x, p.y, 1, 14);
        rect(ctx, edge, p.x + 16, p.y, 1, 14);
        const icon = item.icon;
        if (!icon) continue;
        const ix = p.x + Math.floor((17 - icon.width) / 2);
        const iy = p.y + Math.floor((14 - icon.height) / 2);
        if (fly) {
          // Fly along an arc, growing then shrinking into the slot.
          const k = fly.t / fly.dur;
          const e = 1 - Math.pow(1 - k, 3);
          const x = fly.sx + (ix - fly.sx) * e;
          const y = fly.sy + (iy - fly.sy) * e - Math.sin(k * Math.PI) * 30;
          const sc = 1 + Math.sin(k * Math.PI) * 1.5;
          ctx.drawImage(icon, Math.round(x - (icon.width * (sc - 1)) / 2), Math.round(y - (icon.height * (sc - 1)) / 2),
            Math.round(icon.width * sc), Math.round(icon.height * sc));
        } else {
          ctx.drawImage(icon, ix, iy);
        }
      }
    }


    _drawNight(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#14112a');
      g.addColorStop(1, '#2b2350');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      this.drawSnow(ctx);
      // Snowy ground.
      rect(ctx, '#e8eef7', 0, H - 18, W, 18);
      rect(ctx, '#c9d4e6', 0, H - 18, W, 2);
    }

    drawSnow(ctx) {
      ctx.fillStyle = '#ffffff';
      for (const f of this.snow) ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s > 0.9 ? 2 : 1, f.s > 0.9 ? 2 : 1);
    }
  }

  // ======================================================== Floor tiles ===
  G.tiles = {
    wood(ctx, x, y, tx, ty) {
      // Wide vertical planks (two per tile) with staggered end joints.
      for (let p = 0; p < 2; p++) {
        const px = x + p * 8;
        const n = tx * 2 + p;
        const tone = (n * 7 + 3) % 3;
        rect(ctx, ['#c8925a', '#c08a52', '#cc9862'][tone], px, y, 8, T);
        rect(ctx, '#a8703f', px, y, 1, T);                 // gap between planks
        rect(ctx, '#d4a26c', px + 1, y, 1, T);             // light edge
        rect(ctx, '#b88049', px + 4, y + ((n * 5) % 7) + 2, 1, 5); // grain
        const joint = (n * 37 + 11) % 48;               // plank end every 3 tiles
        const jy = joint - (ty % 3) * T;
        if (jy >= 0 && jy < T) rect(ctx, '#a8703f', px, y + jy, 8, 1);
      }
    },
    kitchen(ctx, x, y) {
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 2; i++) rect(ctx, (i + j) % 2 ? '#cfc6ae' : '#ece5d3', x + i * 8, y + j * 8, 8, 8);
      }
    },
    bath(ctx, x, y) {
      // Black square tiles.
      rect(ctx, '#3a3a46', x, y, T, T);
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 2; i++) {
          rect(ctx, '#1d1d24', x + i * 8, y + j * 8, 7, 7);
          rect(ctx, '#2a2a34', x + i * 8, y + j * 8, 7, 1);
        }
      }
    },
    wall(ctx, x, y, face) {
      if (face) {
        // Visible wall face (wallpaper with trim and skirting board).
        rect(ctx, '#e9d8b8', x, y, T, T);
        for (let i = 2; i < T; i += 4) rect(ctx, '#e0cba6', x + i, y + 3, 1, 10);
        rect(ctx, '#5b4a6b', x, y, T, 3);
        rect(ctx, '#8a6e55', x, y + 13, T, 3);
        rect(ctx, '#6f5643', x, y + 15, T, 1);
      } else {
        rect(ctx, '#5b4a6b', x, y, T, T);
        rect(ctx, '#4a3b59', x, y + T - 1, T, 1);
      }
    },
  };

  G.Engine = Engine;
  G.ACTIONS = ACTIONS;
  G.scenes = G.scenes || {};
})();
