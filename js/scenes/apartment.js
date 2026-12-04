// Scene 1: Lena's apartment. Find the key, then leave through the front door.
//
// Layout follows the real floor plan: bedroom (top-left), balcony (top),
// kitchen/living (right), bathroom + hallway (bottom), front door bottom-left.
//
// Map legend:
//   #  wall               .  wooden floor        ,  wooden floor (kitchen)
//   ;  bathroom tiles     =  balcony deck        r  balcony railing
//   x  outside (street far below)                D  front door (in the wall)
//   b  balcony doorway
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});
  const { rect: R } = G.px;
  const T = G.T;

  //          0         1
  //          01234567890123456789
  const MAP = [
    'xxxxrrrrrrrrrrrrrrrr', //  0  balcony railing
    'xxxxr==============r', //  1  balcony
    'xxxxr==============r', //  2
    'xxxxr==============r', //  3
    '###########b########', //  4  outer wall, balcony door
    '#........#.........#', //  5  bedroom | living room
    '#........#.........#', //  6
    '#........#.........#', //  7
    '#........#.........#', //  8
    '#........#.........#', //  9
    '#........#.........#', // 10
    '#........#.........#', // 11
    '#........#.........#', // 12
    '#........#.........#', // 13
    '########.#.........#', // 14  bedroom door
    '#..................#', // 15  hallway -> living
    '#..................#', // 16
    '#.....##;###,,,,,,,#', // 17  bathroom door | kitchen
    '#.....#;;;;#,,,,,,,#', // 18
    '#.....#;;;;#,,,,,,,#', // 19
    '#.....#;;;;#,,,,,,,#', // 20
    '#.....#;;;;#,,,,,,,#', // 21
    '####D###############', // 22  front door
  ];

  // Where the key is hidden (object id). Change this to move the key.
  const KEY_IN = 'fridge';
  // Where note No. 1 is hidden (object id).
  const NOTE1_IN = 'bathSink';

  // --------------------------------------------------------- helpers -----
  /** Filled pixel circle. */
  function disc(c, color, cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) {
      const half = Math.round(Math.sqrt(r * r - dy * dy));
      R(c, color, cx - half, cy + dy, half * 2, 1);
    }
  }

  // ------------------------------------------------------ furniture art ---
  // Each draw(ctx, x, y, o, game) gets the top-left pixel of the object's footprint.
  const art = {
    // ---- bedroom
    bed(c, x, y, o) {
      // Double bed, headboard against the bottom wall.
      const w = o.w * T;
      const h = o.h * T;
      R(c, 'rgba(0,0,0,0.18)', x + 2, y + 3, w - 2, h - 2);
      R(c, '#7a4b2a', x + 1, y + 1, w - 2, h - 2);
      R(c, '#f4f1ea', x + 3, y + 2, w - 6, h - 6);
      const bh = Math.round(h * 0.58);
      R(c, '#d8c3a0', x + 2, y + 2, w - 4, bh);         // blanket (beige)
      R(c, '#e8d8bc', x + 2, y + 2, w - 4, 2);
      R(c, '#e8d8bc', x + 2, y + bh - 1, w - 4, 3);       // fold
      for (let i = 0; i < 4; i++) R(c, '#c4ab84', x + 6 + i * 14, y + 8 + (i % 2) * 9, 5, 1);
      R(c, '#ffffff', x + 5, y + h - 20, w / 2 - 8, 10);  // pillows
      R(c, '#ffffff', x + w / 2 + 3, y + h - 20, w / 2 - 8, 10);
      R(c, '#e6e2d8', x + 5, y + h - 12, w / 2 - 8, 2);
      R(c, '#e6e2d8', x + w / 2 + 3, y + h - 12, w / 2 - 8, 2);
      R(c, '#7d1a2c', x + 10, y + 14, 6, 6);              // teddy
      R(c, '#9a2f42', x + 11, y + 12, 2, 2);
      R(c, '#9a2f42', x + 14, y + 12, 2, 2);
      R(c, '#5e3520', x, y + h - 6, w, 7);                // headboard
      R(c, '#7a4b2a', x, y + h - 6, w, 2);
    },
    nightstand(c, x, y) {
      R(c, '#6b4126', x + 2, y + 1, 12, 13);
      R(c, '#7a4b2a', x + 2, y + 1, 12, 3);
      R(c, '#5a3520', x + 3, y + 7, 10, 1);
      R(c, '#e8c04a', x + 7, y + 9, 2, 1);
      R(c, '#555', x + 7, y - 3, 2, 4);
      R(c, '#f7d774', x + 4, y - 8, 8, 6);
      R(c, '#e3b94a', x + 4, y - 3, 8, 1);
    },
    wardrobe(c, x, y, o) {
      const w = o.w * T;
      R(c, '#5e3520', x + 1, y - 16, w - 2, 31);
      R(c, '#8a5a33', x + 2, y - 15, w - 4, 29);
      const doors = o.w;
      const dw = (w - 4) / doors;
      for (let i = 0; i < doors; i++) {
        const dx = x + 2 + i * dw;
        if (i) R(c, '#5e3520', dx, y - 15, 1, 29);
        R(c, '#9c6a40', dx + 2, y - 13, dw - 4, 9);
        R(c, '#e8c04a', dx + (i % 2 ? 2 : dw - 4), y - 3, 2, 3);
      }
    },
    dresser(c, x, y, o) {
      // Chest of drawers against the right wall of the bedroom.
      const h = o.h * T;
      R(c, '#5e3520', x + 3, y - 4, 12, h + 2);
      R(c, '#8a5a33', x + 4, y - 3, 10, h);
      for (let i = 0; i < 4; i++) {
        R(c, '#6b4126', x + 4, y + 4 + i * 6, 10, 1);
        R(c, '#e8c04a', x + 6, y + 1 + i * 6, 1, 2);
      }
      R(c, '#f2c94c', x + 7, y - 8, 5, 6);   // photo frame
      R(c, '#8fd3ff', x + 8, y - 7, 3, 4);
      R(c, '#d6334a', x + 10, y + h - 6, 2, 3); // perfume
    },

    // ---- living room
    desk(c, x, y, o) {
      // Desk against a side wall, seen from above. o.side = wall side.
      const h = o.h * T;
      const w = o.big ? 15 : 12;
      const dx = o.side === 'left' ? x : x + T - w;
      const wall = o.side === 'left' ? dx + 1 : dx + w - 4;
      R(c, 'rgba(0,0,0,0.18)', dx + 1, y + 3, w, h - 2);
      R(c, '#5e3520', dx, y + 1, w, h - 2);
      R(c, '#9c6a40', dx + 1, y + 1, w - 2, h - 4);
      R(c, '#b27d4d', dx + 1, y + 1, w - 2, 2);
      const monitors = [y + h / 2 - 7];
      for (const my of monitors) {
        R(c, '#2b2b35', wall, my, 3, 14);
        R(c, '#8fd3ff', o.side === 'left' ? wall + 2 : wall, my + 1, 1, 12);
      }
      const kx = o.side === 'left' ? dx + 6 : dx + w - 10;
      R(c, '#d8d8e0', kx, y + h / 2 - 5, 3, 10);  // keyboard
      R(c, '#2b2b35', kx + (o.side === 'left' ? 4 : -2), y + h / 2 + 7, 2, 3); // mouse
      R(c, '#d6334a', kx, y + 4, 3, 3);           // mug
      if (o.big) {
        R(c, '#2e7d4f', kx - 1, y + h - 9, 4, 4);  // tiny plant
        R(c, '#a8553a', kx, y + h - 6, 2, 2);
      } else {
        R(c, '#f2c94c', kx + 1, y + h - 8, 3, 4);  // notes
      }
    },
    chair(c, x, y, o) {
      // Office chair, seen from above. o.dy shifts it to line up with the desk.
      const yy = y + (o.dy || 0);
      R(c, 'rgba(0,0,0,0.18)', x + 3, yy + 5, 11, 10);
      disc(c, '#2b2b35', x + 8, yy + 8, 5);
      disc(c, '#4a4a5a', x + 8, yy + 8, 4);
      const back = o.facing === 'left' ? x + 12 : x + 2;
      R(c, '#2b2b35', back, yy + 3, 3, 10);
    },
    sofa(c, x, y, o) {
      // Sofa against the right wall, facing left.
      const h = o.h * T;
      R(c, 'rgba(0,0,0,0.18)', x + 1, y + 3, 15, h - 2);
      R(c, '#2f5e3a', x + 1, y + 1, 15, h - 2);
      R(c, '#3a6e45', x + 10, y + 2, 5, h - 4);          // backrest
      const n = 2;
      const ch = (h - 10) / n;
      for (let i = 0; i < n; i++) {
        R(c, '#4f8a5a', x + 2, y + 5 + i * ch, 8, ch - 1);
        R(c, '#66a370', x + 2, y + 5 + i * ch, 8, 2);
      }
      R(c, '#2f5e3a', x + 1, y + 1, 15, 4);               // armrests
      R(c, '#2f5e3a', x + 1, y + h - 5, 15, 4);
      R(c, '#f2c94c', x + 6, y + 7, 5, 6);                // cushion
      R(c, '#d6334a', x + 6, y + h - 13, 5, 6);
    },
    armchair(c, x, y) {
      // Yellow armchair against the left wall, facing right.
      R(c, 'rgba(0,0,0,0.18)', x + 1, y + 3, 15, 13);
      R(c, '#b8861e', x + 1, y + 1, 14, 14);
      R(c, '#c9961f', x + 1, y + 2, 4, 12);   // back (wall side)
      R(c, '#c9961f', x + 1, y + 1, 14, 3);   // armrests
      R(c, '#c9961f', x + 1, y + 12, 14, 3);
      R(c, '#f2c94c', x + 5, y + 4, 9, 8);    // seat
      R(c, '#ffe08a', x + 5, y + 4, 9, 2);
      R(c, '#f4f1ea', x + 8, y + 6, 4, 5);    // knitted blanket
      R(c, '#d6334a', x + 8, y + 9, 4, 1);
    },
    plantCabinet(c, x, y, o) {
      // Long low cabinet along the bedroom's right wall with plants on top.
      const h = o.h * T;
      R(c, 'rgba(0,0,0,0.18)', x + 3, y + 2, 13, h - 1);
      R(c, '#6b4126', x + 4, y, 12, h);
      R(c, '#b27d4d', x + 7, y, 9, h - 1);     // top surface
      R(c, '#9c6a40', x + 7, y, 1, h - 1);
      for (let i = 0; i < o.h; i++) R(c, '#e8c04a', x + 5, y + i * T + 7, 1, 3);
      const plants = [
        [3, '#3f9a5f', 'tall'], [17, '#2e7d4f', 'bush'], [33, '#4aa86a', 'cactus'], [48, '#2e7d4f', 'tall'],
      ];
      for (const [py, col, kind] of plants) {
        if (py > h - 10) continue;
        R(c, '#a8553a', x + 9, y + py + 4, 6, 5);  // pot
        R(c, '#c86a4a', x + 9, y + py + 4, 6, 1);
        if (kind === 'tall') {
          R(c, col, x + 8, y + py - 6, 2, 10);
          R(c, col, x + 11, y + py - 9, 2, 13);
          R(c, '#2e7d4f', x + 14, y + py - 5, 2, 9);
        } else if (kind === 'bush') {
          R(c, col, x + 8, y + py - 2, 8, 6);
          R(c, '#3f9a5f', x + 9, y + py - 4, 6, 3);
        } else {
          R(c, col, x + 11, y + py - 5, 3, 9);
          R(c, col, x + 9, y + py - 2, 2, 3);
          R(c, '#ff8fa0', x + 11, y + py - 6, 2, 1);
        }
      }
    },

    // ---- kitchen / dining
    roundTable(c, x, y, o, g) {
      const cx = x + o.w * T / 2;
      const cy = y + o.h * T / 2;
      disc(c, 'rgba(0,0,0,0.18)', cx + 1, cy + 3, 13);
      disc(c, '#7a4b2a', cx, cy, 13);
      disc(c, '#9c6a40', cx, cy - 1, 12);
      R(c, '#b27d4d', cx - 7, cy - 10, 8, 2);
      R(c, '#ffffff', cx - 8, cy - 2, 6, 5);   // plate with cookies
      R(c, '#c8925a', cx - 7, cy - 1, 2, 2);
      R(c, '#c8925a', cx - 4, cy, 2, 2);
      R(c, '#f4f1ea', cx + 3, cy - 4, 2, 6);   // candle
      const flick = Math.floor((g ? g.time : 0) * 6) % 2;
      R(c, flick ? '#ffb04a' : '#f2c94c', cx + 3, cy - 6, 2, 2);
      R(c, '#2e7d4f', cx + 1, cy + 2, 6, 2);   // holly
      R(c, '#d6334a', cx + 3, cy + 1, 2, 1);
    },
    diningChair(c, x, y, o) {
      // Chair centred on its (possibly 2-wide) footprint; o.back = 'up' | 'down'.
      const cx = x + o.w * T / 2;
      R(c, 'rgba(0,0,0,0.18)', cx - 5, y + 5, 11, 10);
      R(c, '#7a4b2a', cx - 6, y + 3, 12, 11);
      R(c, '#b27d4d', cx - 5, y + 4, 10, 9);
      R(c, '#d6334a', cx - 3, y + 6, 6, 5);    // seat cushion
      R(c, '#6b4126', cx - 6, o.back === 'up' ? y + 1 : y + 12, 12, 3);
    },
    counter(c, x, y, o) {
      // Kitchen counter. o.wall = 'right' (vertical run) or 'bottom' (horizontal run).
      const w = o.w * T;
      const h = o.h * T;
      if (o.wall === 'right') {
        R(c, '#7a5030', x + 1, y, 15, h);
        R(c, '#d9d2c3', x + 5, y, 11, h);
        R(c, '#bdb4a2', x + 5, y, 1, h);
        for (let i = 0; i < o.h; i++) R(c, '#e8c04a', x + 2, y + i * T + 7, 1, 3);
      } else {
        R(c, '#d9d2c3', x, y + 1, w, 10);
        R(c, '#bdb4a2', x, y + 10, w, 1);
        R(c, '#7a5030', x, y + 11, w, 5);
        for (let i = 0; i < o.w; i++) R(c, '#e8c04a', x + i * T + 7, y + 13, 3, 1);
      }
      for (const [ix, iy, col, iw, ih] of (o.items || [])) R(c, col, x + ix, y + iy, iw, ih);
    },
    stove(c, x, y) {
      art.counter(c, x, y, { w: 1, h: 1, wall: 'right' });
      R(c, '#2e2e35', x + 5, y + 1, 11, 14);
      for (const [bx, by] of [[7, 3], [12, 3], [7, 9], [12, 9]]) {
        R(c, '#55555f', x + bx - 1, y + by, 4, 4);
        R(c, '#1b1b20', x + bx, y + by + 1, 2, 2);
      }
      R(c, '#d6334a', x + 11, y + 2, 5, 5);   // pot
      R(c, '#e8505f', x + 12, y + 3, 3, 1);
    },
    kitchenSink(c, x, y) {
      art.counter(c, x, y, { w: 1, h: 1, wall: 'bottom' });
      R(c, '#9aa7ad', x + 2, y + 2, 12, 8);
      R(c, '#c8d2d8', x + 3, y + 3, 10, 6);
      R(c, '#9aa7ad', x + 7, y + 1, 2, 3);
    },
    fridgeCorner(c, x, y) {
      // Fridge in the kitchen corner, against the bottom wall.
      R(c, 'rgba(0,0,0,0.18)', x + 2, y + 1, 14, 15);
      R(c, '#9aa7ad', x + 1, y - 6, 14, 22);
      R(c, '#f7fafb', x + 2, y - 5, 12, 8);    // top
      R(c, '#e3eaed', x + 2, y + 3, 12, 12);   // front
      R(c, '#9aa7ad', x + 2, y + 3, 12, 1);
      R(c, '#9aa7ad', x + 4, y + 6, 1, 6);     // handle
      R(c, '#d6334a', x + 9, y + 6, 2, 2);     // magnets
      R(c, '#3f6fb5', x + 11, y + 10, 2, 2);
      R(c, '#2e7d4f', x + 7, y + 11, 2, 2);
    },
    fridge(c, x, y) {
      R(c, '#9aa7ad', x + 1, y - 17, 14, 32);
      R(c, '#eef3f5', x + 2, y - 16, 12, 30);
      R(c, '#9aa7ad', x + 2, y - 5, 12, 1);
      R(c, '#9aa7ad', x + 4, y - 13, 1, 5);
      R(c, '#9aa7ad', x + 4, y - 2, 1, 7);
      R(c, '#d6334a', x + 9, y - 14, 2, 2);
      R(c, '#3f6fb5', x + 7, y - 11, 2, 2);
      R(c, '#2e7d4f', x + 9, y + 1, 3, 3);
    },

    // ---- bathroom
    tub(c, x, y, o) {
      const h = o.h * T;
      R(c, '#b8c4cc', x + 1, y + 1, 14, h - 2);
      R(c, '#f7f9fa', x + 2, y + 1, 12, h - 3);
      R(c, '#9fd3e6', x + 4, y + 5, 8, h - 10);
      R(c, '#c4e6f2', x + 5, y + 8, 2, 6);
      R(c, '#c0c8cc', x + 7, y + 2, 2, 2);     // drain / tap
      R(c, '#ffffff', x + 8, y + 18, 3, 3);    // bubbles
      R(c, '#ffffff', x + 5, y + 30, 4, 3);
      R(c, '#ffffff', x + 9, y + 40, 2, 2);
      R(c, '#f2c94c', x + 7, y + 25, 4, 3);    // rubber duck
      R(c, '#f2c94c', x + 9, y + 23, 2, 2);
      R(c, '#e07a3a', x + 11, y + 24, 1, 1);
    },
    toilet(c, x, y) {
      R(c, 'rgba(0,0,0,0.15)', x + 4, y + 3, 10, 13);
      R(c, '#d8e0e4', x + 3, y + 10, 10, 5);   // tank (against bottom wall)
      disc(c, '#d8e0e4', x + 8, y + 6, 5);
      disc(c, '#f7f9fa', x + 8, y + 6, 4);
      disc(c, '#cfe2ea', x + 8, y + 6, 2);
    },
    bathSink(c, x, y) {
      R(c, '#b8c4cc', x + 1, y + 2, 14, 12);
      R(c, '#f7f9fa', x + 2, y + 2, 12, 11);
      R(c, '#cfe2ea', x + 4, y + 4, 8, 6);
      R(c, '#c0c8cc', x + 7, y + 10, 2, 3);
      R(c, '#d6334a', x + 2, y + 12, 2, 2);   // toothbrush cup
    },

    // ---- hallway
    cupboard(c, x, y, o) {
      // Built-in hallway cupboard against the left wall.
      const h = o.h * T;
      R(c, 'rgba(0,0,0,0.18)', x + 1, y + 2, 15, h - 2);
      R(c, '#bfb39a', x, y, 14, h);
      R(c, '#e9e1cf', x, y, 13, h - 1);
      for (let i = 1; i < o.h; i++) R(c, '#bfb39a', x, y + i * T, 13, 1);
      R(c, '#c0a060', x + 10, y + h / 2 - 2, 2, 4);
    },

    hallRadiator(c, x, y) {
      // Small white radiator against the right wall of the hallway, by the front door.
      R(c, 'rgba(0,0,0,0.15)', x + 7, y + 2, 8, 14);
      R(c, '#c8ccd0', x + 8, y + 1, 7, 14);
      R(c, '#f4f4f4', x + 8, y + 1, 6, 13);
      for (let i = 0; i < 4; i++) R(c, '#d8dce0', x + 8, y + 3 + i * 3, 6, 1);
      R(c, '#e8e8e8', x + 8, y, 6, 2);       // top, where the keys usually lie
      R(c, '#b0b4b8', x + 13, y + 14, 2, 2); // valve
    },

    // ---- balcony
    balconyTable(c, x, y) {
      R(c, 'rgba(0,0,0,0.2)', x + 2, y + 3, 14, 13);
      R(c, '#6a6f7a', x + 1, y + 1, 14, 13);
      R(c, '#8a8f99', x + 2, y + 2, 12, 11);
      R(c, '#ffffff', x + 3, y + 3, 9, 4);     // snow on top
      R(c, '#e8eef7', x + 4, y + 7, 6, 2);
    },
    balconyChair(c, x, y, o) {
      R(c, 'rgba(0,0,0,0.2)', x + 3, y + 4, 11, 11);
      disc(c, '#6a6f7a', x + 8, y + 8, 5);
      disc(c, '#8a8f99', x + 8, y + 8, 4);
      disc(c, '#ffffff', x + 7, y + 7, 2);
      const bx = o.back === 'right' ? x + 12 : x + 3;
      if (o.back === 'down') R(c, '#6a6f7a', x + 3, y + 12, 10, 3);
      else R(c, '#6a6f7a', bx, y + 3, 3, 10);
    },
    snowman(c, x, y) {
      R(c, 'rgba(0,0,0,0.15)', x + 2, y + 12, 12, 3);
      disc(c, '#dfe8f2', x + 8, y + 8, 6);
      disc(c, '#ffffff', x + 8, y + 7, 5);
      disc(c, '#ffffff', x + 8, y - 2, 4);
      R(c, '#2b1b24', x + 6, y - 3, 1, 1);
      R(c, '#2b1b24', x + 9, y - 3, 1, 1);
      R(c, '#e07a3a', x + 8, y - 1, 3, 1);     // carrot
      R(c, '#d6334a', x + 4, y + 1, 9, 2);     // scarf
      R(c, '#d6334a', x + 10, y + 3, 2, 3);
      R(c, '#2b1b24', x + 4, y - 7, 9, 2);     // hat
      R(c, '#2b1b24', x + 6, y - 11, 5, 4);
    },

    // ---- floor / wall decorations
    doormat(c, x, y) {
      R(c, '#5a3b2a', x + 1, y + 4, 14, 10);
      R(c, '#7a5a3a', x + 2, y + 5, 12, 8);
      R(c, '#5a3b2a', x + 4, y + 8, 8, 1);
    },
    bathMat(c, x, y) {
      R(c, '#7fb5c9', x + 1, y + 3, 13, 10);
      R(c, '#a4d0df', x + 2, y + 4, 11, 8);
    },
    snowPile(c, x, y) {
      R(c, '#dfe8f2', x + 1, y + 9, 14, 6);
      R(c, '#ffffff', x + 3, y + 7, 9, 6);
      R(c, '#ffffff', x + 6, y + 5, 5, 3);
    },
    tallWindow(c, x, y) {
      // Floor-to-ceiling window: glass over the whole wall face.
      R(c, '#f4f1ea', x, y, T, T);
      R(c, '#1d2a55', x + 1, y + 1, 14, 15);
      R(c, '#26356a', x + 1, y + 1, 14, 5);
      R(c, '#f4f1ea', x + 15, y, 1, T);
      R(c, '#ffffff', x + 4, y + 4, 1, 1);
      R(c, '#ffffff', x + 11, y + 8, 1, 1);
      R(c, '#ffffff', x + 7, y + 12, 1, 1);
      R(c, '#3a4a8a', x + 3, y + 2, 1, 6);     // reflection
      R(c, '#3a4a8a', x + 5, y + 2, 1, 3);
    },
    window(c, x, y) {
      R(c, '#f4f1ea', x + 1, y + 3, 14, 10);
      R(c, '#1d2a55', x + 2, y + 4, 12, 8);
      R(c, '#f4f1ea', x + 7, y + 4, 1, 8);
      R(c, '#ffffff', x + 4, y + 6, 1, 1);
      R(c, '#ffffff', x + 10, y + 5, 1, 1);
      R(c, '#ffffff', x + 12, y + 9, 1, 1);
      R(c, '#ffffff', x + 3, y + 10, 1, 1);
      R(c, '#e8eef7', x + 2, y + 11, 12, 1);
    },
    doorway(c, x, y) {
      // Door frame for an open interior doorway.
      R(c, '#6f5643', x, y, 2, T);
      R(c, '#6f5643', x + 14, y, 2, T);
      R(c, '#8a6e55', x + 2, y + 7, 12, 2);
    },
    balconyDoor(c, x, y) {
      R(c, '#f4f1ea', x, y, 2, T);
      R(c, '#bfe0f0', x + 2, y + 1, 3, 14);   // glass door, opened
      R(c, '#f4f1ea', x + 14, y, 2, T);
    },
    door(c, x, y, o) {
      R(c, '#3a2a35', x, y, T, T);
      if (o.open) {
        R(c, '#0b0918', x + 2, y, 12, T);
        R(c, '#7a4b2a', x + 12, y, 3, T);
      } else {
        R(c, '#7a4b2a', x + 2, y, 12, T);
        R(c, '#8f5c35', x + 3, y + 1, 10, 6);
        R(c, '#8f5c35', x + 3, y + 8, 10, 7);
        R(c, '#f2c94c', x + 11, y + 7, 2, 2);
      }
    },
  };

  // Extra tile types used by this scene.
  const speck = (tx, ty, i) => ((tx * 73856093) ^ (ty * 19349663) ^ (i * 83492791)) >>> 0;
  G.tiles.deck = function (ctx, x, y, tx, ty) {
    R(ctx, '#8d8a94', x, y, T, T);
    for (let i = 0; i < 4; i++) R(ctx, '#7c7984', x + i * 4 + 3, y, 1, T);
    for (let i = 0; i < 4; i++) {
      const s = speck(tx, ty, i);
      R(ctx, '#ffffff', x + (s % 15), y + ((s >> 4) % 15), (s >> 8) % 3 ? 1 : 2, 1);
    }
    if (speck(tx, ty, 9) % 5 === 0) R(ctx, '#e8eef7', x + 2, y + 9, 9, 4); // snow patch
  };
  G.tiles.outside = function (ctx, x, y, tx, ty) {
    R(ctx, '#1a2142', x, y, T, T);
    for (let i = 0; i < 3; i++) {
      const s = speck(tx, ty, i + 20);
      R(ctx, i ? '#3a4a7a' : '#ffffff', x + (s % 16), y + ((s >> 5) % 16), 1, 1);
    }
  };
  G.tiles.railing = function (ctx, x, y, tx, ty, g) {
    G.tiles.deck(ctx, x, y, tx, ty);
    const horizontal = g.tileAt(tx - 1, ty) === 'railing' || g.tileAt(tx + 1, ty) === 'railing';
    if (horizontal) {
      R(ctx, '#1a2142', x, y, T, 6);
      for (let i = 1; i < T; i += 4) R(ctx, '#3a3a4a', x + i, y + 4, 1, 8);
      R(ctx, '#4a4a5a', x, y + 3, T, 2);
      R(ctx, '#ffffff', x, y + 2, T, 1);
    } else {
      const left = g.tileAt(tx - 1, ty) === 'outside';
      const ox = left ? x : x + 10;
      R(ctx, '#1a2142', ox, y, 6, T);
      for (let i = 1; i < T; i += 4) R(ctx, '#3a3a4a', left ? x + 4 : x + 4, y + i, 8, 1);
      R(ctx, '#4a4a5a', left ? x + 3 : x + 11, y, 2, T);
      R(ctx, '#ffffff', left ? x + 3 : x + 11, y, 1, T);
    }
  };

  // ------------------------------------------------------------- scene ---
  function create() {
    const state = { hasKey: false, hasNote: false, searched: new Set() };
    // Which part of the quest we're in; hints restart when it changes.
    const phase = () => (!state.hasNote ? 'note' : !state.hasKey ? 'key' : 'door');

    // Helper to make a searchable piece of furniture.
    function thing(id, name, x, y, w, h, draw, lines, extra) {
      return Object.assign({
        id, name, x, y, w, h, draw,
        interact: async (g, o) => {
          state.searched.add(id);
          if (id === NOTE1_IN && !state.hasNote) {
            await findNote(g, o);
            return;
          }
          if (id === KEY_IN && !state.hasKey) {
            await findKey(g, o);
            return;
          }
          G.audio.search();
          await g.lena.play('shrug');
          await g.say(lines);
        },
      }, extra || {});
    }
    const decor = (id, x, y, draw, w = 1, h = 1) => ({ id, layer: 'floor', x, y, w, h, draw });

    async function findKey(g, o) {
      G.audio.search();
      await g.wait(300);
      state.hasKey = true;
      g.addItem({
        id: 'key',
        icon: G.sprites.key,
        title: 'Apartment key',
        text: 'Found in the fridge. Of course.',
      }, g.worldToScreen(o.x * T + 8, o.y * T - 4));
      G.audio.item();
      g.lena.play('found');
      g.hintIndex = 0;
      await g.say([
        'Why is my key in the fridge?!',
        "I guess that's what happens when you come home hungry...",
        state.hasNote
          ? { name: '', text: 'You got the KEY! Now head to the front door.' }
          : { name: '', text: 'You got the KEY! But something tells Lena there is more to find here...' },
      ]);
    }

    async function findNote(g, o) {
      G.audio.search();
      await g.wait(300);
      state.hasNote = true;
      G.audio.item();
      const note = {
        id: 'note1',
        icon: G.sprites.note1,
        note: '№1',
        title: 'Note №1',
        text: 'Found under the bathroom sink, in our apartment.',
      };
      g.addItem(note, g.worldToScreen(o.x * T + 8, o.y * T));
      g.lena.play('found');
      await g.wait(900);
      await g.say('There is something under the sink...');
      await g.showItem(note);
      g.hintIndex = 0;
      await g.say([
        'A note! No words, just a number: one.',
        'Number one... That sounds like the start of an adventure!',
        { name: '', text: 'You found Note №1! Click it in the top-left corner to look at it again.' },
        state.hasKey ? "Let's go! The front door is in the hallway." : "Time to go out and look for more! ...Wait. Where is my key?",
      ]);
    }

    const door = {
      id: 'door', name: 'Front door', x: 4, y: 22, w: 1, h: 1, open: false,
      draw: art.door,
      interact: async (g, o) => {
        if (!state.hasKey) {
          G.audio.bump();
          await g.lena.play('shrug');
          await g.say(state.hasNote
            ? "It's locked. I can't go out without my key!"
            : "It's locked. And anyway... I have a feeling something is waiting for me here first.");
          return;
        }
        if (!state.hasNote) {
          await g.lena.play('shrug');
          await g.say("Wait! Before I go... I feel like I'm missing something here. Something hidden...");
          return;
        }
        G.audio.unlockDoor();
        await g.wait(350);
        o.open = true;
        o.walkable = true;
        g.removeItem('key');
        await g.say("Click-clack! The door is open. Let's go!");
        await g.lena.walkTo(o.x, o.y);
        g.lena.visible = false;
        await g.wait(300);
        await g.goto('lobby');
      },
    };

    const objects = [
      // ---- decorations baked into the background
      decor('winBed1', 5, 4, art.window),
      decor('winBed2', 6, 4, art.window),
      decor('winBed3', 7, 4, art.window),
      ...[10, 12, 13, 14, 15, 16, 17, 18].map((x) => decor(`winLiv${x}`, x, 4, art.tallWindow)),
      decor('balconyDoor', 11, 4, art.balconyDoor),
      decor('bedroomDoor', 8, 14, art.doorway),
      decor('bathroomDoor', 8, 17, art.doorway),
      decor('mat', 4, 21, art.doormat),
      decor('bathMat', 9, 19, art.bathMat),
      decor('snow1', 10, 3, art.snowPile),
      decor('snow2', 18, 1, art.snowPile),
      decor('snow3', 14, 1, art.snowPile),

      // ---- bedroom
      thing('wardrobe', 'Wardrobe', 1, 5, 3, 1, art.wardrobe,
        ['So many sweaters... but no key.', 'Note to self: I have too many sweaters.'], { tall: 16 }),
      thing('dresser', 'Chest of drawers', 8, 5, 1, 2, art.dresser,
        ['Socks, scarves, a photo of us... no key in the drawers.'], { tall: 8 }),
      thing('bed', 'Bed', 2, 10, 4, 4, art.bed,
        ['I looked under the blanket. Just my teddy bear.', 'He says he has not seen the key.']),
      thing('nightstandL', 'Nightstand', 1, 13, 1, 1, art.nightstand,
        ['A book, a lamp and some hand cream. No key here.'], { tall: 8 }),
      thing('nightstandR', 'Nightstand', 6, 13, 1, 1, art.nightstand,
        ['Phone charger, hair ties... no key.'], { tall: 8 }),

      // ---- living room
      thing('deskSmall', 'Small desk', 10, 8, 1, 2, art.desk,
        ['My little desk. A mug, some notes... no key.'], { side: 'left' }),
      { id: 'chairSmall', x: 11, y: 9, w: 1, h: 1, draw: art.chair, dy: -8, facing: 'right' },
      thing('deskBig', 'Big desk', 18, 5, 1, 3, art.desk,
        ['A big monitor, one keyboard, zero keys.'], { side: 'right', big: true }),
      { id: 'chairBig', x: 17, y: 6, w: 1, h: 1, draw: art.chair, facing: 'left' },
      thing('sofa', 'Sofa', 18, 8, 1, 3, art.sofa,
        ['I checked between the cushions. Found a coin and a hair tie.']),
      thing('armchair', 'Yellow armchair', 10, 11, 1, 1, art.armchair,
        ['My cozy yellow armchair. The blanket is warm, but there is no key.']),
      thing('plantCabinet', 'Plant cabinet', 8, 9, 1, 4, art.plantCabinet,
        ['My plants! Hello, everyone. Have you been watered?', 'No key in the pots. Only soil.'], { tall: 9 }),

      // ---- kitchen
      thing('fridge', 'Fridge', 12, 21, 1, 1, art.fridgeCorner,
        ['Cheese, milk, a sad cucumber. No key.'], { tall: 6 }),
      thing('counterR1', 'Kitchen counter', 18, 15, 1, 3, art.counter,
        ['The kettle and the toaster. No key.'],
        { wall: 'right', items: [[8, 4, '#d6334a', 5, 6], [8, 3, '#2b1b24', 3, 1], [7, 20, '#c0c8cc', 7, 5], [8, 36, '#f4f1ea', 6, 6]] }),
      thing('stove', 'Stove', 18, 18, 1, 1, art.stove,
        ["The stove is off. Good. The key isn't here."]),
      thing('counterR2', 'Kitchen counter', 18, 19, 1, 2, art.counter,
        ['A fruit bowl. Apples, oranges... no key.'],
        { wall: 'right', items: [[7, 6, '#f4f1ea', 8, 7], [8, 7, '#d6334a', 3, 3], [11, 8, '#e07a3a', 3, 3], [8, 22, '#c0605a', 6, 5]] }),
      thing('counterB1', 'Kitchen counter', 16, 21, 3, 1, art.counter,
        ['Cookie jar! Mmm... crumbs, but no key.'],
        { wall: 'bottom', items: [[18, 2, '#c0605a', 6, 6], [19, 1, '#e0c090', 4, 2]] }),
      thing('kitchenSink', 'Sink', 15, 21, 1, 1, art.kitchenSink,
        ['Clean dishes! Well... mostly. No key.']),
      thing('counterB2', 'Kitchen counter', 13, 21, 2, 1, art.counter,
        ['Spices, a cutting board. No key.'],
        { wall: 'bottom', items: [[4, 3, '#b27d4d', 10, 6], [20, 2, '#d6334a', 2, 5], [23, 2, '#2e7d4f', 2, 5]] }),
      thing('table', 'Dining table', 13, 17, 2, 2, art.roundTable,
        ['Cookies and a candle. Cozy! But no key.']),
      { id: 'chairTop', x: 13, y: 16, w: 2, h: 1, draw: art.diningChair, back: 'up' },
      { id: 'chairBottom', x: 13, y: 19, w: 2, h: 1, draw: art.diningChair, back: 'down' },

      // ---- bathroom
      thing('tub', 'Bathtub', 10, 18, 1, 4, art.tub,
        ['Bubbles and a rubber duck. Definitely no key in the bath.']),
      thing('toilet', 'Toilet', 7, 21, 1, 1, art.toilet,
        ["Let's not look too closely in there..."]),
      thing('bathSink', 'Sink', 8, 21, 1, 1, art.bathSink,
        ['Toothbrush, toothpaste... no key.']),

      // ---- hallway
      thing('cupboard1', 'Cupboard', 1, 15, 1, 2, art.cupboard,
        ['The vacuum cleaner and an ironing board. No key.']),
      thing('cupboard2', 'Coat cupboard', 1, 17, 1, 4, art.cupboard,
        ['I checked all the coat pockets. Tissues and a receipt.']),
      thing('hallRadiator', 'Radiator', 5, 21, 1, 1, art.hallRadiator, [
        'My little radiator. This is where my key ALWAYS lives...',
        '...but not today. Where did I put it?!',
      ], { tall: 1 }),
      door,

      // ---- balcony
      thing('balconyTable', 'Balcony table', 6, 1, 1, 1, art.balconyTable,
        ['Brrr! The table is covered in snow. No key under it.']),
      thing('balconyChair1', 'Balcony chair', 7, 1, 1, 1, art.balconyChair,
        ['A snowy chair. Nobody is sitting here today.'], { back: 'right' }),
      thing('balconyChair2', 'Balcony chair', 6, 2, 1, 1, art.balconyChair,
        ['Cold! No key here.'], { back: 'down' }),
      thing('snowman', 'Snowman', 16, 2, 1, 1, art.snowman,
        ['Hi, Mr. Snowman! Have you seen my key?', '...He is giving me a cold stare.'], { tall: 11 }),
    ];

    return {
      id: 'apartment',
      map: MAP,
      tiles: {
        '#': 'wall', 'D': 'wall', '.': 'wood', 'b': 'wood', ',': 'wood', ';': 'bath',
        '=': 'deck', 'r': 'railing', 'x': 'outside',
      },
      start: { x: 4, y: 8, dir: 'down' },
      objects,
      state,

      // Hints get more specific the more Lena "thinks".
      currentHints() {
        if (phase() === 'note') {
          return [
            'Something feels different today... like a little adventure is waiting!',
            'Did I hear a rustle in the bathroom? Near the sink?',
            'Maybe look under the bathroom sink!',
          ];
        }
        if (phase() === 'door') return ['The front door is in the hallway!', "Let's go to the front door, next to the coat cupboard."];
        return [
          'My key is always on the radiator by the door... but not today!',
          'I remember I was SO hungry when I came home...',
          'Maybe something in the kitchen? Something cold...',
          'The fridge! Check the fridge!',
        ];
      },

      // Snow falls over the balcony and outside.
      drawOverlay(ctx, g) {
        const bottom = 4 * T - Math.round(g.cam.y);
        if (bottom <= 0) return;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, G.W, bottom);
        ctx.clip();
        g.drawSnow(ctx);
        ctx.restore();
      },

      async onEnter(g) {
        g.clearItems();
        await g.wait(500);
        g.lena.showEmote('exclaim', 1.2);
        await g.wait(700);
        await g.say([
          'Oh! Good morning!',
          'Hmm... something feels different today. Like a little adventure is waiting for me!',
          { name: '', text: 'Click on the floor to walk. Click on things to search them. And if you get stuck — click on Lena!' },
        ]);
      },
    };
  }

  G.scenes.apartment = create;
  G.apartmentArt = art; // exposed for reuse in later scenes
})();
