// Tiny helpers for pixel-art: building sprites from text, mirroring, rects.
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});

  /**
   * Builds an offscreen canvas from rows of characters. Each char maps to a
   * colour in `pal`; '.' and ' ' are transparent.
   */
  function sprite(rows, pal, name) {
    const h = rows.length;
    const w = rows[0].length;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    rows.forEach((r, j) => {
      if (r.length !== w) {
        throw new Error(`sprite ${name || ''} row ${j}: length ${r.length} != ${w}`);
      }
      for (let i = 0; i < w; i++) {
        const ch = r[i];
        if (ch === '.' || ch === ' ') continue;
        const col = pal[ch];
        if (!col) throw new Error(`sprite ${name || ''}: no colour for '${ch}'`);
        x.fillStyle = col;
        x.fillRect(i, j, 1, 1);
      }
    });
    return c;
  }

  function mirror(src) {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext('2d');
    x.translate(src.width, 0);
    x.scale(-1, 1);
    x.drawImage(src, 0, 0);
    return c;
  }

  /** Returns a copy of `rows` with single characters replaced: edits = [[x, y, ch], ...]. */
  function edit(rows, edits) {
    const out = rows.map((r) => r.split(''));
    for (const [x, y, ch] of edits) out[y][x] = ch;
    return out.map((r) => r.join(''));
  }

  function rect(ctx, color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  G.px = { sprite, mirror, edit, rect };
})();
