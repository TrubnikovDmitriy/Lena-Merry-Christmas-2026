// Scene 2: the building lobby. Lena comes down in the lift and has to find
// note No. 2 in mailbox No. 59, then leave through the street exit.
//
// Layout (from the sketch, rotated so the lifts are at the top and the street
// exit at the bottom): a long corridor with two lifts on the top wall and the
// mailboxes on the bottom wall; a small entrance hall below the corridor with
// parcel lockers on both sides, narrowing down to the street doors.
//
// Map legend:  # wall   . floor   E street exit (in the wall)
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});
  const { rect: R, digits } = G.px;
  const T = G.T;

  //          0         1         2
  //          0123456789012345678901234567
  const MAP = [
    '############################', //  0
    '############################', //  1  top wall: lifts, notice board
    '#..........................#', //  2  corridor
    '#..........................#', //  3
    '#..........................#', //  4
    '#########..#################', //  5  bottom wall: hall entrance, mailboxes
    '#####........###############', //  6  entrance hall
    '#####........###############', //  7
    '#####........###############', //  8
    '#####........###############', //  9
    '########....################', // 10  narrow part
    '########....################', // 11
    '#########EE#################', // 12  street doors
  ];

  // Mailbox close-up: 8 x 4 boxes, numbered from FIRST_BOX.
  const OUR_BOX = 59;
  const FIRST_BOX = 41;
  const BOX = { cols: 8, rows: 4, w: 30, h: 20, gx: 4, gy: 3, x0: 26, y0: 15 };
  const PANEL = { x: 20, y: 9, w: 280, h: 102 };
  const CLOSE = { x: 154, y: 114, w: 12, h: 12 }; // below the panel (top-right is the toolbar)

  const MAILBOX_LINES = {
    58: 'No. 58 — our neighbours. They get SO many magazines.',
    60: 'No. 60. So close! But not ours.',
    49: 'No. 49... is that a postcard from Spain? None of my business!',
    66: 'No. 66 is taped shut. Very mysterious...',
    72: 'Somebody stuffed a whole pizza menu into No. 72.',
    41: 'No. 41. Nope.',
    50: 'No. 50. Fifty is a nice number. Still not ours.',
    69: "No. 69. Ha. No. Moving on.",
  };
  const GENERIC_LINES = [
    "That's someone else's mailbox!",
    'Not ours. Reading other people\'s mail is a crime... and rude.',
    'Wrong number! Our box is 59.',
    "I don't even have a key for that one.",
    'Nope. I would remember a mailbox like this.',
  ];

  // --------------------------------------------------------------- art ---
  const art = {
    lift(c, x, y, o, g) {
      const k = o.openK || 0;
      R(c, '#4a5160', x - 4, y - 11, 24, 27);   // steel frame
      R(c, '#8a94a3', x - 3, y - 10, 22, 26);
      R(c, '#1b1b20', x + 3, y - 9, 10, 7);     // floor indicator
      digits(c, o.here ? '0' : String(o.floor), x + 5, y - 8, '#ffb04a');
      R(c, o.here ? '#f2c94c' : '#555', x + 10, y - 7, 2, 3);
      R(c, '#e8e2c8', x, y - 1, 16, 17);         // lit cabin inside
      R(c, '#d0c9ab', x, y + 12, 16, 4);
      const half = Math.round(8 * (1 - k));
      R(c, '#b8c0cc', x, y - 1, half, 17);       // sliding doors
      R(c, '#b8c0cc', x + 16 - half, y - 1, half, 17);
      if (half > 0) {
        R(c, '#9aa3ad', x + half - 1, y - 1, 1, 17);
        R(c, '#9aa3ad', x + 16 - half, y - 1, 1, 17);
        R(c, '#d4dae2', x + 1, y, 2, 15);
      }
      R(c, '#d9d4ca', x + 18, y + 4, 2, 5);      // call button
      R(c, g && o.here ? '#ffb04a' : '#8a94a3', x + 18, y + 5, 2, 1);
    },
    mailboxes(c, x, y, o) {
      // A bank of mailboxes on the corridor wall.
      const w = o.w * T;
      R(c, '#3a404c', x, y - 3, w, 19);
      R(c, '#7a828c', x + 1, y - 2, w - 2, 17);
      const n = Math.floor((w - 2) / 8);
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < 2; j++) {
          const bx = x + 2 + i * 8;
          const by = y - 1 + j * 8;
          R(c, '#a9b1bb', bx, by, 7, 7);
          R(c, '#c4ccd6', bx, by, 7, 1);
          R(c, '#4a5160', bx + 1, by + 4, 5, 1);
          R(c, '#fdf6e3', bx + 1, by + 2, 2, 1);
        }
      }
    },
    parcelLockers(c, x, y, o) {
      // Parcel lockers against a side wall of the entrance hall.
      const h = o.h * T;
      const left = o.side === 'left';
      const bx = left ? x : x + 3;
      R(c, 'rgba(0,0,0,0.18)', bx + (left ? 2 : -2), y + 2, 13, h - 1);
      R(c, '#c9961f', bx, y - 6, 13, h + 5);     // yellow body
      R(c, '#f2c94c', bx + 1, y - 5, 11, h + 3);
      const face = left ? bx + 8 : bx + 1;       // doors face into the hall
      R(c, '#d8b440', face, y - 5, 4, h + 3);
      for (let i = 0; i < o.h * 2; i++) {
        const dy = y - 4 + i * 8;
        R(c, '#e0e4ea', left ? bx + 2 : bx + 5, dy, 6, 7);
        R(c, '#b8c0cc', left ? bx + 2 : bx + 5, dy + 6, 6, 1);
        R(c, '#4a5160', left ? bx + 7 : bx + 5, dy + 3, 1, 1);
      }
      if (o.screen) {
        // Little touchscreen.
        R(c, '#2b2b35', left ? bx + 2 : bx + 5, y + h / 2 - 6, 6, 6);
        R(c, '#8fd3ff', left ? bx + 3 : bx + 6, y + h / 2 - 5, 4, 4);
      }
    },
    noticeBoard(c, x, y) {
      R(c, '#6b4126', x + 1, y - 6, 30, 19);
      R(c, '#c8925a', x + 2, y - 5, 28, 17);
      R(c, '#fdf6e3', x + 4, y - 3, 7, 8);
      R(c, '#ffd0d8', x + 13, y - 4, 6, 6);
      R(c, '#cfe9ef', x + 21, y - 2, 7, 9);
      R(c, '#fff1a8', x + 12, y + 4, 8, 6);
      R(c, '#d6334a', x + 7, y - 3, 1, 1);
      R(c, '#3f6fb5', x + 16, y - 4, 1, 1);
      R(c, '#2e7d4f', x + 24, y - 2, 1, 1);
    },
    extinguisher(c, x, y) {
      R(c, '#d6334a', x + 4, y - 6, 8, 5);       // sign
      R(c, '#ffffff', x + 7, y - 5, 2, 3);
      R(c, '#2b1b24', x + 6, y, 4, 2);
      R(c, '#b0283c', x + 5, y + 2, 6, 12);
      R(c, '#d6334a', x + 6, y + 2, 4, 12);
      R(c, '#2b1b24', x + 9, y + 3, 3, 1);
    },
    radiator(c, x, y, o) {
      const w = o.w * T;
      R(c, '#c4ccd6', x + 1, y + 3, w - 2, 12);
      for (let i = 3; i < w - 2; i += 3) R(c, '#9aa3ad', x + i, y + 4, 1, 10);
    },
    recycling(c, x, y) {
      R(c, 'rgba(0,0,0,0.18)', x + 3, y + 4, 12, 12);
      R(c, '#2f5a9a', x + 3, y + 2, 10, 12);
      R(c, '#3f6fb5', x + 2, y + 1, 12, 3);
      R(c, '#fdf6e3', x + 5, y - 1, 4, 3);      // flyers sticking out
      R(c, '#f2c94c', x + 8, y - 2, 4, 3);
      R(c, '#ffffff', x + 6, y + 7, 4, 3);      // recycle sign
    },
    intercom(c, x, y) {
      R(c, '#4a5160', x + 4, y + 1, 8, 12);
      R(c, '#8a94a3', x + 5, y + 2, 6, 10);
      R(c, '#1b1b20', x + 6, y + 3, 4, 3);
      for (let i = 0; i < 3; i++) R(c, '#d9d4ca', x + 6 + (i % 2) * 2, y + 7 + i, 1, 1);
    },
    exitDoor(c, x, y, o) {
      const w = o.w * T;
      R(c, '#3d4656', x, y, w, T);
      R(c, '#1d2a55', x + 2, y + 1, w - 4, T - 1);   // night street behind the glass
      R(c, '#ffffff', x + 6, y + 5, 1, 1);
      R(c, '#ffffff', x + 20, y + 9, 1, 1);
      R(c, '#ffffff', x + 13, y + 12, 1, 1);
      const k = o.openK || 0;
      const half = Math.round((w / 2 - 2) * (1 - k));
      R(c, 'rgba(159,196,220,0.85)', x + 2, y + 1, half, T - 1);
      R(c, 'rgba(159,196,220,0.85)', x + w - 2 - half, y + 1, half, T - 1);
      if (half > 2) {
        R(c, '#3d4656', x + 1 + half, y + 1, 1, T - 1);
        R(c, '#3d4656', x + w - 2 - half, y + 1, 1, T - 1);
      }
    },
    // ---- floor-level decorations
    doormat(c, x, y, o) {
      const w = o.w * T;
      R(c, '#3a3a46', x + 2, y + 3, w - 4, 11);
      R(c, '#55556a', x + 3, y + 4, w - 6, 9);
    },
    hallDoorway(c, x, y, o) {
      // Open glass doors between the corridor and the entrance hall.
      const w = o.w * T;
      R(c, '#3d4656', x, y, 2, T);
      R(c, '#3d4656', x + w - 2, y, 2, T);
      R(c, 'rgba(159,196,220,0.8)', x + 2, y, 3, T);
      R(c, 'rgba(159,196,220,0.8)', x + w - 5, y, 3, T);
      R(c, '#9aa3ad', x + 5, y + 7, w - 10, 2);
    },
    fireDoor(c, x, y) {
      // Fire door across the corridor, propped open against the walls.
      R(c, '#9aa3ad', x + 7, y, 2, 3 * T);
      R(c, '#8a5a33', x + 9, y, 13, 3);
      R(c, '#8a5a33', x + 9, y + 3 * T - 3, 13, 3);
      R(c, '#2e7d4f', x + 18, y + 1, 3, 1);
    },
    firePost(c, x, y) {
      R(c, '#4a5160', x + 5, y + 2, 6, 14);
      R(c, '#2e7d4f', x + 6, y + 3, 4, 3);   // green exit sign
      R(c, '#ffffff', x + 7, y + 4, 2, 1);
    },
  };

  G.tiles.lobby = function (ctx, x, y, tx, ty) {
    R(ctx, (tx + ty) % 2 ? '#d9d4ca' : '#d1ccc1', x, y, T, T);
    R(ctx, '#bdb7ab', x, y + 15, T, 1);
    R(ctx, '#bdb7ab', x + 15, y, 1, T);
    const s = ((tx * 7919) ^ (ty * 104729)) >>> 0;
    R(ctx, '#c4beb2', x + (s % 13) + 1, y + ((s >> 4) % 13) + 1, 1, 1);
    R(ctx, '#e4e0d8', x + ((s >> 8) % 13) + 1, y + ((s >> 12) % 13) + 1, 1, 1);
  };

  function drawWall(ctx, x, y, face) {
    if (face) {
      R(ctx, '#c9d3dc', x, y, T, T);
      R(ctx, '#bcc7d1', x, y + 8, T, 1);
      R(ctx, '#4a5566', x, y, T, 3);
      R(ctx, '#6a7380', x, y + 13, T, 3);
      R(ctx, '#58616e', x, y + 15, T, 1);
    } else {
      R(ctx, '#3d4656', x, y, T, T);
      R(ctx, '#323a48', x, y + T - 1, T, 1);
    }
  }

  // ------------------------------------------------------------- scene ---
  function create() {
    const state = { found: false, boxOpen: false, lineIndex: 0 };

    // Searchable thing; `lines` is an array of dialogs that cycle on each click.
    function thing(id, name, x, y, w, h, draw, lines, extra) {
      let i = 0;
      return Object.assign({
        id, name, x, y, w, h, draw,
        interact: async (g, o) => {
          const pick = typeof lines === 'function' ? lines(o) : lines;
          const dialog = pick[i % pick.length];
          i++;
          G.audio.search();
          g.lena.play('shrug');
          await g.say(dialog);
        },
      }, extra || {});
    }
    const decor = (id, x, y, draw, w = 1, h = 1) => ({ id, layer: 'floor', x, y, w, h, draw });

    const lift1 = thing('lift1', 'Lift', 4, 1, 1, 1, art.lift, [
      ['I just came down from there!'],
      ['Going back up? Nope. The next clue must be down here.'],
      ['The lift is cozy, but adventure awaits!'],
    ], { here: true, floor: 0, tall: 11 });
    const lift2 = thing('lift2', 'Lift', 7, 1, 1, 1, art.lift, [
      ['The other lift. It only goes back home anyway.'],
      ['Floor 7... someone is going up. Not me!'],
    ], { floor: 7, tall: 11 });

    const exit = {
      id: 'exit', name: 'Street exit', x: 9, y: 12, w: 2, h: 1, draw: art.exitDoor, openK: 0,
      interact: async (g, o) => {
        if (!state.found) {
          G.audio.bump();
          g.lena.play('shrug');
          const lines = [
            "Not yet! I should find the next clue first.",
            'The street can wait. Something tells me the clue is still in this building.',
            "Brr, it's cold out there. Let's find the clue first, then go.",
          ];
          await g.say(lines[state.lineIndex++ % lines.length]);
          return;
        }
        await g.say("Note in my pocket. Time to go outside!");
        G.audio.tone(500, 0.2, { slideTo: 300, vol: 0.03 });
        await tween(g, 500, (k) => { o.openK = k; });
        o.walkable = true;
        await g.lena.walkTo(9, 12);
        g.lena.visible = false;
        await g.wait(300);
        await g.goto('toBeContinued');
      },
    };

    const mailboxes = {
      id: 'mailboxes', name: 'Mailboxes', x: 14, y: 5, w: 11, h: 1, draw: art.mailboxes, tall: 3,
      interact: async (g) => {
        if (state.found) {
          await g.say('I already checked our mailbox. Nothing else in there.');
          return;
        }
        G.audio.click();
        await g.say('So many mailboxes! Which one is ours...?');
        g.modal = true;
      },
    };

    const objects = [
      decor('hallDoor', 9, 5, art.hallDoorway, 2, 1),
      decor('fireDoor', 13, 2, art.fireDoor, 1, 3),
      decor('firePost', 13, 1, art.firePost),
      decor('mat', 9, 11, art.doormat, 2, 1),

      lift1,
      lift2,
      thing('notice', 'Notice board', 16, 1, 2, 1, art.noticeBoard, [
        ["'Lift maintenance on Tuesday.' 'Lost: grey cat, answers to Biscuit.'", 'Nothing about secret notes, sadly.'],
        ["'Yoga in the courtyard, Sundays 10am.' Maybe in summer..."],
      ], { tall: 6 }),
      thing('extinguisher', 'Fire extinguisher', 11, 1, 1, 1, art.extinguisher, [
        ['A fire extinguisher. Hopefully nobody will ever need it.'],
      ], { tall: 6 }),
      thing('radiator', 'Radiator', 21, 1, 2, 1, art.radiator, [
        ['A warm radiator. I could stay here forever...', '...but no! Clues to find!'],
      ]),
      thing('plant', 'Plant', 1, 2, 1, 1, G.apartmentArt.plant, [
        ['A big lobby plant. Somebody waters it every Monday.'],
        ['No note in the pot. I checked. Carefully.'],
      ], { tall: 6 }),
      mailboxes,
      thing('recycling', 'Recycling bin', 25, 4, 1, 1, art.recycling, [
        ['Full of pizza flyers. The clue is not in here... I hope!'],
      ], { tall: 2 }),
      thing('parcel1', 'Parcel lockers', 5, 6, 1, 4, art.parcelLockers, [
        ['This locker wants a pickup code. I don\'t have one.'],
        ['Clues don\'t come in parcels. Or do they? ...No.'],
      ], { side: 'left', screen: true, tall: 6 }),
      thing('parcel2', 'Parcel lockers', 12, 6, 1, 3, art.parcelLockers, [
        ['The parcel lockers. Nothing for me today.'],
        ['Did I order something at 2 AM again? ...No notification. Phew.'],
      ], { side: 'right', tall: 6 }),
      thing('intercom', 'Intercom', 11, 12, 1, 1, art.intercom, [
        ["The intercom. Nobody's buzzing. Good, no distractions."],
      ]),
      exit,
    ];

    // ---- mailbox close-up
    function boxRect(n) {
      const i = n - FIRST_BOX;
      const col = i % BOX.cols;
      const row = Math.floor(i / BOX.cols);
      return { x: BOX.x0 + col * (BOX.w + BOX.gx), y: BOX.y0 + row * (BOX.h + BOX.gy), w: BOX.w, h: BOX.h };
    }
    const inside = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

    function drawCloseup(ctx, g) {
      ctx.fillStyle = 'rgba(11,9,24,0.78)';
      ctx.fillRect(0, 0, G.W, G.H);
      R(ctx, '#3a404c', PANEL.x, PANEL.y, PANEL.w, PANEL.h);
      R(ctx, '#6a727c', PANEL.x + 2, PANEL.y + 2, PANEL.w - 4, PANEL.h - 4);
      for (let n = FIRST_BOX; n < FIRST_BOX + BOX.cols * BOX.rows; n++) {
        const b = boxRect(n);
        const open = n === OUR_BOX && state.boxOpen;
        R(ctx, '#3a404c', b.x, b.y, b.w, b.h);
        if (open) {
          R(ctx, '#20242c', b.x + 1, b.y + 1, b.w - 2, b.h - 2);
          R(ctx, '#c4ccd6', b.x - 3, b.y, 3, b.h);   // door swung open
          continue;
        }
        R(ctx, '#aab2bc', b.x + 1, b.y + 1, b.w - 2, b.h - 2);
        R(ctx, '#c4ccd6', b.x + 1, b.y + 1, b.w - 2, 1);
        R(ctx, '#fdf6e3', b.x + 3, b.y + 3, 11, 7);  // number plate
        digits(ctx, n, b.x + 4, b.y + 4, '#2b1b24');
        R(ctx, '#3a3f4a', b.x + 8, b.y + 13, 14, 2); // letter slot
        R(ctx, '#3a3f4a', b.x + 24, b.y + 6, 2, 3);  // keyhole
      }
      // Close button.
      R(ctx, '#2b1b24', CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h);
      R(ctx, '#d6334a', CLOSE.x + 1, CLOSE.y + 1, CLOSE.w - 2, CLOSE.h - 2);
      for (let i = 0; i < 6; i++) {
        R(ctx, '#ffffff', CLOSE.x + 3 + i, CLOSE.y + 3 + i, 1, 1);
        R(ctx, '#ffffff', CLOSE.x + 8 - i, CLOSE.y + 3 + i, 1, 1);
      }
    }

    async function openOurBox(g, b) {
      state.boxOpen = true;
      G.audio.unlockDoor();
      await g.wait(350);
      state.found = true;
      G.audio.item();
      const note = {
        id: 'note2',
        icon: G.sprites.note2,
        note: '№2',
        title: 'Note №2',
        text: 'Found in mailbox No. 59, in the lobby of our building.',
      };
      g.addItem(note, { x: b.x + 10, y: b.y + 5 });
      await g.wait(1000);
      g.modal = false;
      g.lena.face('down');
      g.lena.play('found');
      await g.say('Our mailbox! And there is something inside...');
      await g.showItem(note);
      await g.say([
        "A note. No words, just a number: two.",
        'Note number two! The adventure continues...',
        { name: '', text: 'You found Note №2! Click it in the top-left corner to look at it again.' },
      ]);
    }

    return {
      id: 'lobby',
      map: MAP,
      tiles: { '#': 'wall', 'E': 'wall', '.': 'lobby' },
      drawWall,
      start: { x: 4, y: 1, dir: 'down' },
      objects,
      state,

      currentHints() {
        if (state.found) return ['Time to go outside! The exit is through the little hall at the bottom.'];
        return [
          'Ground floor... Where would someone leave a clue for me?',
          'Hmm... maybe something came in the post?',
          'Our mailbox is number 59!',
          'The mailboxes are on the corridor wall, to the right.',
        ];
      },

      handleTap(g, gx, gy) {
        if (inside(CLOSE, gx, gy) || !inside(PANEL, gx, gy)) {
          G.audio.click();
          g.modal = false;
          return;
        }
        for (let n = FIRST_BOX; n < FIRST_BOX + BOX.cols * BOX.rows; n++) {
          const b = boxRect(n);
          if (!inside(b, gx, gy)) continue;
          if (n === OUR_BOX) {
            if (!state.found) g.run(() => openOurBox(g, b));
            return;
          }
          G.audio.bump();
          const line = MAILBOX_LINES[n] || `No. ${n}. ${GENERIC_LINES[state.lineIndex++ % GENERIC_LINES.length]}`;
          g.run(() => g.say(line));
          return;
        }
      },

      drawOverlay(ctx, g) {
        if (g.modal) drawCloseup(ctx, g);
      },

      async onEnter(g) {
        // Lena arrives by lift.
        g.lena.visible = false;
        lift1.openK = 0;
        await g.wait(500);
        G.audio.tone(988, 0.25, { type: 'sine', vol: 0.05 });
        G.audio.tone(784, 0.4, { type: 'sine', vol: 0.05, when: 0.25 });
        await g.wait(400);
        await tween(g, 500, (k) => { lift1.openK = k; });
        g.lena.visible = true;
        await g.lena.walkTo(4, 3);
        await tween(g, 500, (k) => { lift1.openK = 1 - k; });
        g.lena.showEmote('exclaim', 1);
        await g.say([
          'Ground floor!',
          'OK... the next clue should be somewhere around here.',
        ]);
      },
    };
  }

  /** Animates fn(k) for k = 0..1 over `ms`. */
  async function tween(g, ms, fn) {
    const start = performance.now();
    for (;;) {
      const k = Math.min(1, (performance.now() - start) / ms);
      fn(k);
      if (k >= 1) return;
      await g.wait(16);
    }
  }

  G.scenes.lobby = create;
})();
