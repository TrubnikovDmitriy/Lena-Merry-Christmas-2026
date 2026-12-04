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

  // Tiny 3x5 pixel font for digits (house numbers, mailboxes, floors).
  const DIGITS = {
    0: ['111', '101', '101', '101', '111'],
    1: ['010', '110', '010', '010', '111'],
    2: ['111', '001', '111', '100', '111'],
    3: ['111', '001', '111', '001', '111'],
    4: ['101', '101', '111', '001', '001'],
    5: ['111', '100', '111', '001', '111'],
    6: ['111', '100', '111', '101', '111'],
    7: ['111', '001', '010', '010', '010'],
    8: ['111', '101', '111', '101', '111'],
    9: ['111', '101', '111', '001', '111'],
  };

  /** Draws a number with the 3x5 font; returns the width in pixels. */
  function digits(ctx, text, x, y, color, scale = 1) {
    ctx.fillStyle = color;
    let cx = Math.round(x);
    for (const ch of String(text)) {
      const g = DIGITS[ch];
      if (g) {
        g.forEach((row, j) => {
          for (let i = 0; i < 3; i++) {
            if (row[i] === '1') ctx.fillRect(cx + i * scale, Math.round(y) + j * scale, scale, scale);
          }
        });
      }
      cx += 4 * scale;
    }
    return cx - Math.round(x) - scale;
  }

  G.px = { sprite, mirror, edit, rect, digits };
})();
