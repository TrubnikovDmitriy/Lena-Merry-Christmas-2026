// Scene 3: the street outside the building. Find note No. 3, taped to the owl
// statue that Lena really doesn't like.
//
// Layout (from the satellite photo, rotated so the lobby exit faces down):
// the building is along the top with the lobby doors in its facade, the wide
// pavement runs left-right below it, then the road and a snowy verge. To the
// left of the building is the forecourt with parked cars, planters, a bench and
// the owl (at the corner by the pavement), then the big car park.
//
// Map legend:
//   h hedge   R roof   F building facade   _ car park / forecourt
//   = pavement   r road   g grass verge
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});
  const { rect: R } = G.px;
  const T = G.T;

  //          0         1         2         3
  //          0123456789012345678901234567890123456789
  const MAP = [
    'hhhhhhhhhhhhhhhhhhhhRRRRRRRRRRRRRRRRRRRR', //  0
    'h___________________RRRRRRRRRRRRRRRRRRRR', //  1  car park | roof
    'h___________________RRRRRRRRRRRRRRRRRRRR', //  2
    'h___________________FFFFFFFFFFFFFFFFFFFF', //  3  facade with the lobby doors
    'h___________________====================', //  4
    '========================================', //  5  pavement
    '========================================', //  6
    '========================================', //  7
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr', //  8  road
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr', //  9
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr', // 10
    'gggggggggggggggggggggggggggggggggggggggg', // 11  verge
    'gggggggggggggggggggggggggggggggggggggggg', // 12
  ];
  const DOOR_X = 29;
  const OWL = { x: 14, y: 4 };

  const hash = (a, b, i) => ((a * 73856093) ^ (b * 19349663) ^ (i * 83492791)) >>> 0;

  // ---------------------------------------------------------------- tiles ---
  const tiles = {
    hedge(ctx, x, y, tx, ty) {
      R(ctx, '#24452c', x, y, T, T);
      for (let i = 0; i < 5; i++) {
        const s = hash(tx, ty, i);
        R(ctx, i % 2 ? '#2f5a38' : '#1c3823', x + (s % 13), y + ((s >> 4) % 13), 4, 3);
      }
      R(ctx, '#ffffff', x + 2, y + 1, 5, 1);   // snow on top
      R(ctx, '#e8eef7', x + 9, y + 2, 4, 1);
    },
    roof(ctx, x, y, tx, ty) {
      R(ctx, '#7c818c', x, y, T, T);
      R(ctx, '#6e737e', x, y + 15, T, 1);
      if (tx >= 24 && tx <= 34 && ty <= 2) {    // solar panels, like on the photo
        R(ctx, '#27365e', x + 1, y + 2, 14, 11);
        R(ctx, '#3a4c80', x + 1, y + 2, 14, 1);
        R(ctx, '#1d2a4a', x + 8, y + 2, 1, 11);
        R(ctx, '#1d2a4a', x + 1, y + 7, 14, 1);
      }
      if (hash(tx, ty, 3) % 4 === 0) R(ctx, '#e8eef7', x + 3, y + 12, 6, 2);
    },
    facade(ctx, x, y, tx) {
      R(ctx, '#3d424e', x, y, T, T);           // dark brick
      R(ctx, '#e8eef7', x, y, T, 2);           // snow on the ledge
      R(ctx, '#2b2f38', x, y + 2, T, 1);
      // Big lit shop windows.
      R(ctx, '#232730', x + 1, y + 4, 14, 11);
      R(ctx, '#f2d68a', x + 2, y + 5, 12, 9);
      R(ctx, '#ffe9b0', x + 3, y + 6, 4, 2);
      R(ctx, '#d9b860', x + 8, y + 5, 1, 9);
      // String of Christmas lights.
      const cols = ['#d6334a', '#2e7d4f', '#f2c94c', '#3f6fb5'];
      R(ctx, cols[tx % 4], x + 2, y + 3, 1, 1);
      R(ctx, cols[(tx + 2) % 4], x + 10, y + 3, 1, 1);
    },
    lot(ctx, x, y, tx, ty) {
      R(ctx, '#5b5e67', x, y, T, T);
      for (let i = 0; i < 6; i++) {
        const s = hash(tx, ty, i);
        R(ctx, i % 2 ? '#686b74' : '#50535b', x + (s % 16), y + ((s >> 5) % 16), 1, 1);
      }
    },
    pavement(ctx, x, y, tx, ty) {
      // Grey block paving.
      R(ctx, '#a9abb0', x, y, T, T);
      for (let j = 0; j < 4; j++) {
        const off = (ty * 4 + j) % 2 ? 4 : 0;
        R(ctx, '#95979d', x, y + j * 4 + 3, T, 1);
        for (let i = off; i < T; i += 8) R(ctx, '#95979d', x + i, y + j * 4, 1, 3);
      }
      const s = hash(tx, ty, 9);
      if (s % 6 === 0) R(ctx, '#f4f6fa', x + (s % 10), y + ((s >> 4) % 10), 4, 2); // snow
    },
    road(ctx, x, y, tx, ty) {
      R(ctx, '#363941', x, y, T, T);
      const s = hash(tx, ty, 5);
      R(ctx, '#41444d', x + (s % 15), y + ((s >> 4) % 15), 1, 1);
      if (ty === 8) { R(ctx, '#c9cbd0', x, y, T, 2); R(ctx, '#8a8c92', x, y + 2, T, 1); } // kerb
      if (ty === 10) R(ctx, '#c9cbd0', x, y + 14, T, 2);
      if (ty === 9 && tx % 2 === 0) R(ctx, '#e8e2c8', x + 3, y + 7, 10, 2); // centre line
    },
    verge(ctx, x, y, tx, ty) {
      R(ctx, '#4b6e48', x, y, T, T);
      for (let i = 0; i < 4; i++) {
        const s = hash(tx, ty, i + 7);
        R(ctx, '#ffffff', x + (s % 13), y + ((s >> 4) % 13), 3, 2); // snow patches
      }
      R(ctx, '#5a8256', x + (hash(tx, ty, 1) % 14), y + 6, 2, 1);
    },
  };

  // ------------------------------------------------------------------ art ---
  function disc(c, color, cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) {
      const half = Math.round(Math.sqrt(r * r - dy * dy));
      R(c, color, cx - half, cy + dy, half * 2, 1);
    }
  }

  const art = {
    owl(c, x, y, o, g) {
      // The owl statue: blue body, pink face, HUGE eyes that follow you.
      R(c, 'rgba(0,0,0,0.25)', x + 1, y + 12, 15, 4);
      R(c, '#1b1b22', x + 2, y + 10, 12, 4);          // black log
      R(c, '#2b2b35', x + 2, y + 10, 12, 1);
      R(c, '#3a3fc4', x + 3, y - 6, 10, 17);          // body
      R(c, '#8fd0e0', x + 1, y - 4, 3, 12);           // wings
      R(c, '#8fd0e0', x + 12, y - 4, 3, 12);
      R(c, '#5aa8c0', x + 2, y - 1, 1, 6);
      R(c, '#5aa8c0', x + 13, y - 1, 1, 6);
      for (let i = 0; i < 3; i++) R(c, '#a24fc4', x + 4 + i * 3, y - 4, 2, 2); // chest feathers
      R(c, '#7a4fb5', x + 5, y - 1, 6, 3);
      R(c, '#b8c0ff', x + 5, y + 4, 1, 1);
      R(c, '#b8c0ff', x + 10, y + 6, 1, 1);
      R(c, '#e04fa8', x + 2, y - 15, 12, 10);         // pink face
      R(c, '#3a3fc4', x + 3, y - 17, 10, 3);          // blue head top
      R(c, '#3a3fc4', x + 2, y - 18, 2, 3);           // ears
      R(c, '#3a3fc4', x + 12, y - 18, 2, 3);
      // Eyes (follow Lena).
      let dx = 0;
      let dy = 0;
      if (g) {
        const lx = g.lena.x - o.x * T;
        const ly = g.lena.y - o.y * T;
        dx = lx < -8 ? -1 : lx > 8 ? 1 : 0;
        dy = ly < -8 ? -1 : ly > 8 ? 1 : 0;
      }
      const blink = g && Math.floor(g.time * 10) % 47 === 0;
      for (const ex of [x + 5, x + 11]) {
        disc(c, '#ffffff', ex, y - 11, 3);
        if (blink) { R(c, '#e04fa8', ex - 3, y - 12, 7, 2); continue; }
        R(c, '#2b2b35', ex - 1 + dx, y - 12 + dy, 2, 2);
      }
      R(c, '#f2c94c', x + 7, y - 9, 2, 3);            // beak
      R(c, '#e04fa8', x + 5, y + 9, 2, 2);            // feet
      R(c, '#e04fa8', x + 9, y + 9, 2, 2);
      if (!o.noteTaken) {                              // the note, taped to its chest
        R(c, '#fdf6e3', x + 5, y, 6, 5);
        R(c, '#cfc6ae', x + 5, y + 4, 6, 1);
        R(c, '#f2e6b0', x + 7, y - 1, 2, 2);          // tape
      }
    },
    car(c, x, y, o) {
      // Parked car seen from above, 2 tiles wide.
      const col = o.color;
      const front = o.facing === 'left' ? x + 2 : x + 22;
      R(c, 'rgba(0,0,0,0.25)', x + 2, y + 4, 30, 12);
      R(c, '#1b1b22', x + 4, y + 1, 4, 2);            // wheels
      R(c, '#1b1b22', x + 24, y + 1, 4, 2);
      R(c, '#1b1b22', x + 4, y + 13, 4, 2);
      R(c, '#1b1b22', x + 24, y + 13, 4, 2);
      R(c, col.dark, x + 1, y + 2, 30, 12);
      R(c, col.body, x + 2, y + 3, 28, 10);
      R(c, col.light, x + 2, y + 3, 28, 1);
      R(c, '#2a3346', o.facing === 'left' ? x + 8 : x + 20, y + 4, 4, 8); // windscreen
      R(c, '#2a3346', o.facing === 'left' ? x + 22 : x + 9, y + 4, 2, 8); // rear window
      R(c, col.body, x + 12, y + 4, 8, 8);            // roof
      R(c, '#ffffff', x + 12, y + 5, 8, 3);           // snow on the roof
      R(c, '#fff1a8', front, y + 3, 1, 2);            // lights
      R(c, '#fff1a8', front, y + 11, 1, 2);
    },
    planter(c, x, y) {
      R(c, 'rgba(0,0,0,0.25)', x + 1, y + 10, 15, 6);
      R(c, '#6b4126', x + 1, y + 3, 14, 12);          // wooden box
      R(c, '#8a5a33', x + 1, y + 3, 14, 2);
      R(c, '#5a3520', x + 1, y + 9, 14, 1);
      R(c, '#5e3520', x + 7, y - 4, 2, 8);            // trunk
      disc(c, '#1f5e38', x + 8, y - 9, 7);            // leaves
      disc(c, '#2e7d4f', x + 7, y - 10, 5);
      R(c, '#ffffff', x + 4, y - 15, 6, 2);           // snow
    },
    bench(c, x, y, o) {
      const w = o.w * T;
      R(c, 'rgba(0,0,0,0.2)', x + 1, y + 9, w - 2, 5);
      R(c, '#5a3520', x + 2, y + 2, w - 4, 2);
      R(c, '#8a5a33', x + 1, y + 4, w - 2, 3);        // seat slats
      R(c, '#9c6a40', x + 1, y + 7, w - 2, 3);
      R(c, '#b0aa9c', x + 3, y + 10, 3, 4);           // concrete feet
      R(c, '#b0aa9c', x + w - 6, y + 10, 3, 4);
      R(c, '#ffffff', x + 5, y + 4, 8, 1);            // a bit of snow
    },
    aboard(c, x, y) {
      // Yellow A-board sign.
      R(c, 'rgba(0,0,0,0.2)', x + 3, y + 12, 11, 3);
      R(c, '#c8b878', x + 3, y + 1, 10, 13);
      R(c, '#f2e66a', x + 4, y + 2, 8, 10);
      R(c, '#5a5a3a', x + 5, y + 4, 6, 1);
      R(c, '#5a5a3a', x + 5, y + 6, 5, 1);
      R(c, '#5a5a3a', x + 5, y + 8, 6, 1);
      R(c, '#2b2b35', x + 9, y + 10, 2, 1);
    },
    coffeeBoard(c, x, y) {
      R(c, 'rgba(0,0,0,0.2)', x + 3, y + 12, 11, 3);
      R(c, '#3a2a24', x + 3, y + 1, 10, 13);
      R(c, '#24201c', x + 4, y + 2, 8, 10);
      R(c, '#f4f1ea', x + 6, y + 4, 4, 3);            // a little white cup
      R(c, '#f4f1ea', x + 10, y + 5, 1, 1);
      R(c, '#e08a3a', x + 5, y + 9, 6, 1);
    },
    lamp(c, x, y) {
      R(c, 'rgba(0,0,0,0.25)', x + 5, y + 12, 6, 3);
      R(c, '#2b2f38', x + 7, y - 16, 2, 29);          // pole
      R(c, '#2b2f38', x + 5, y - 18, 6, 3);           // head
      R(c, '#fff1a8', x + 6, y - 15, 4, 1);
      R(c, '#ffffff', x + 5, y - 19, 6, 1);           // snow cap
    },
    meter(c, x, y) {
      R(c, 'rgba(0,0,0,0.2)', x + 5, y + 12, 6, 3);
      R(c, '#55585f', x + 7, y + 3, 2, 11);
      R(c, '#2e5a9a', x + 4, y - 6, 8, 10);
      R(c, '#8fd3ff', x + 5, y - 5, 6, 3);
      R(c, '#f2c94c', x + 6, y, 4, 1);
      R(c, '#ffffff', x + 4, y - 7, 8, 1);
    },
    bin(c, x, y) {
      R(c, 'rgba(0,0,0,0.2)', x + 3, y + 11, 11, 4);
      R(c, '#2f3a33', x + 3, y + 1, 10, 13);
      R(c, '#3e4a42', x + 2, y, 12, 3);
      R(c, '#ffffff', x + 3, y - 1, 9, 1);
      R(c, '#c9b458', x + 6, y + 6, 4, 1);
    },
    bikeRack(c, x, y, o) {
      const w = o.w * T;
      for (let i = 3; i < w - 2; i += 9) {
        R(c, '#8a8f99', x + i, y + 3, 1, 10);
        R(c, '#8a8f99', x + i + 6, y + 3, 1, 10);
        R(c, '#8a8f99', x + i, y + 3, 7, 1);
      }
      R(c, '#d6334a', x + 4, y + 7, 12, 2);           // a lonely red bike
      R(c, '#1b1b22', x + 2, y + 6, 3, 4);
      R(c, '#1b1b22', x + 15, y + 6, 3, 4);
    },
    shrubBed(c, x, y, o) {
      const w = o.w * T;
      R(c, '#55585f', x + 1, y + 3, w - 2, 12);
      R(c, '#3a2a24', x + 2, y + 4, w - 4, 10);
      for (let i = 4; i < w - 4; i += 6) {
        disc(c, '#2f5a38', x + i + 2, y + 8, 3);
        R(c, '#ffffff', x + i + 1, y + 5, 3, 1);
      }
    },
    facadeSign(c, x, y, o) {
      // Sign on the building facade.
      const w = o.w * T;
      R(c, '#1b1b22', x + 1, y + 4, w - 2, 8);
      if (o.kind === 'arc') {
        R(c, '#f2e66a', x + 4, y + 6, 3, 4);      // "arc" letters, schematic
        R(c, '#f2e66a', x + 9, y + 6, 2, 4);
        R(c, '#f2e66a', x + 13, y + 6, 3, 4);
        R(c, '#f4f1ea', x + 19, y + 7, w - 23, 2);
      } else {
        R(c, '#8fd3ff', x + 3, y + 6, 4, 4);       // robot face
        R(c, '#1b1b22', x + 4, y + 7, 1, 1);
        R(c, '#1b1b22', x + 6, y + 7, 1, 1);
        R(c, '#d6334a', x + 9, y + 7, w - 12, 2);  // "closed" stripe
      }
    },
    lobbyDoor(c, x, y, o) {
      const w = o.w * T;
      R(c, '#2b2f38', x, y, w, T);
      R(c, '#e8eef7', x, y, w, 2);
      const k = o.openK || 0;
      R(c, '#f2d68a', x + 2, y + 3, w - 4, 13);   // warm lobby light inside
      const half = Math.round((w / 2 - 2) * (1 - k));
      R(c, 'rgba(159,196,220,0.85)', x + 2, y + 3, half, 13);
      R(c, 'rgba(159,196,220,0.85)', x + w - 2 - half, y + 3, half, 13);
      if (half > 2) {
        R(c, '#2b2f38', x + 1 + half, y + 3, 1, 13);
        R(c, '#2b2f38', x + w - 2 - half, y + 3, 1, 13);
      }
    },
    bayLines(c, x, y, o) {
      // White parking-bay lines (floor decoration).
      for (let j = 0; j <= o.h; j++) R(c, '#e8e8e0', x, y + j * T, o.w * T, 1);
      R(c, '#e8e8e0', x, y, 1, o.h * T);
    },
  };

  const CAR_COLORS = {
    red: { body: '#c8414a', dark: '#8a2a32', light: '#e06a70' },
    silver: { body: '#b8bcc4', dark: '#80848c', light: '#d8dce2' },
    blue: { body: '#3f6fb5', dark: '#2a4a80', light: '#6a92cc' },
    black: { body: '#33363e', dark: '#1b1d22', light: '#4a4e58' },
    white: { body: '#e8eaee', dark: '#a8acb4', light: '#ffffff' },
    grey: { body: '#7c818c', dark: '#555a64', light: '#9aa0aa' },
  };

  // --------------------------------------------------------------- scene ---
  function create() {
    const state = { found: false, metOwl: false, cars: [], nextCar: 2 };

    function thing(id, name, x, y, w, h, draw, lines, extra) {
      let i = 0;
      return Object.assign({
        id, name, x, y, w, h, draw,
        interact: async (g) => {
          const dialog = lines[i % lines.length];
          i++;
          G.audio.search();
          g.lena.play('shrug');
          await g.say(dialog);
        },
      }, extra || {});
    }
    const decor = (id, x, y, draw, w = 1, h = 1, extra = {}) => Object.assign({ id, layer: 'floor', x, y, w, h, draw }, extra);
    const car = (id, x, y, color, facing, lines) =>
      thing(id, 'Car', x, y, 2, 1, art.car, lines, { color: CAR_COLORS[color], facing, tall: 2 });

    const lobbyDoor = {
      id: 'lobbyDoor', name: 'Lobby doors', x: DOOR_X, y: 3, w: 2, h: 1, draw: art.lobbyDoor, openK: 0,
      interact: async (g) => {
        if (state.found) {
          await g.say('To the parcel locker!');
          await goBackInside(g);
          return;
        }
        g.lena.play('shrug');
        await g.say(['I just came from there!', "No going back. Note number three is out here somewhere."][Math.floor(Math.random() * 2)]);
      },
    };

    const owl = {
      id: 'owl', name: 'Owl statue', x: OWL.x, y: OWL.y, w: 1, h: 1, draw: art.owl, tall: 19, noteTaken: false,
      interact: async (g, o) => {
        if (state.found) {
          const bye = [
            'Bye, owl. Never change. ...Actually, please change.',
            "Stop staring at me. I've got what I came for.",
            'I still think you look like a disco ball that hatched.',
          ];
          g.lena.play('shrug');
          await g.say(bye[Math.floor(Math.random() * bye.length)]);
          return;
        }
        g.lena.showEmote('exclaim', 1.2);
        G.audio.bump();
        await g.say([
          'Ugh. THIS owl.',
          'Those enormous eyes... it is staring right into my soul.',
          'And who thought pink and blue was a good idea for an owl?!',
          "Wait... there's something taped to its chest. Is that... a note?!",
          "Fine. I'll do it. Don't. Look. At. Me. Owl.",
        ]);
        G.audio.search();
        await g.wait(400);
        o.noteTaken = true;
        state.found = true;
        G.audio.item();
        const note = {
          id: 'note3',
          icon: G.sprites.note3,
          note: '№3',
          title: 'Note №3',
          text: 'Found taped to the owl statue outside our building. Brrr.',
        };
        g.addItem(note, g.worldToScreen(o.x * T + 8, o.y * T - 2));
        g.lena.play('found');
        await g.wait(1000);
        await g.showItem(note);
        await g.say([
          'Note number three! Got it!',
          "...and I touched the owl. I need to wash my hands. Twice.",
          'One, two, three. All three notes are in my hands now!',
          'Wait... that parcel locker in the lobby wanted a code. I bet these notes are the key!',
          'Back inside!',
        ]);
        await goBackInside(g);
      },
    };

    async function goBackInside(g) {
      await g.lena.walkTo(DOOR_X, 4);
      G.audio.tone(500, 0.2, { slideTo: 300, vol: 0.03 });
      for (let k = 0; k <= 1; k += 0.1) { lobbyDoor.openK = k; await g.wait(40); }
      lobbyDoor.openK = 1;
      lobbyDoor.walkable = true;
      await g.lena.walkTo(DOOR_X, 3);
      g.lena.visible = false;
      await g.wait(300);
      await g.goto('lobby');
    }

    const objects = [
      // Car park markings.
      decor('bays1', 2, 1, art.bayLines, 2, 3),
      decor('bays2', 6, 1, art.bayLines, 2, 3),
      decor('bays3', 10, 1, art.bayLines, 2, 3),

      car('car1', 2, 1, 'red', 'right', [["Not my car. I don't even have a car."], ['Someone drew a smiley face in the frost on the windscreen.']]),
      car('car2', 2, 3, 'silver', 'right', [['A silver car with a very frosty windscreen. Good luck to its owner!']]),
      car('car3', 6, 2, 'blue', 'right', [["There's a tiny Christmas tree air freshener inside. Cute!"]]),
      car('car4', 10, 1, 'black', 'right', [['A shiny black car. It looks expensive. Better not touch.']]),
      car('car5', 10, 3, 'white', 'right', [['A white car... in the snow. It\'s basically camouflaged.']]),
      car('car6', 18, 1, 'grey', 'left', [['A grey hatchback, parked right by the owl. Brave choice.']]),
      car('car7', 18, 2, 'black', 'left', [["The owl's eyes are reflected in the window. Creepy."]]),

      thing('meter', 'Parking meter', 13, 1, 1, 1, art.meter, [
        ["'Pay & Display'. That much for one hour?! I'll stick to walking."],
      ], { tall: 8 }),
      thing('bench', 'Bench', 15, 3, 2, 1, art.bench, [
        ['A wooden bench. Way too cold to sit down today.'],
        ['From here you get a perfect view of... the owl. No thank you.'],
      ]),
      thing('planter', 'Planter', 17, 3, 1, 1, art.planter, [
        ['A little tree in a big wooden box. It looks cold.'],
      ], { tall: 16 }),
      thing('planter2', 'Planter', 19, 3, 1, 1, art.planter, [
        ['Another tree in a box. They keep the owl company. Poor trees.'],
      ], { tall: 16 }),
      owl,
      thing('aboard', 'Sign', 16, 4, 1, 1, art.aboard, [
        ["'This way to your new local workspace.' Thanks, but I'm on a mission!"],
      ]),

      thing('bigatron', 'Sign', 21, 3, 2, 1, art.facadeSign, [
        ["'BIGATRON AI — temporarily closed.' Even robots need a Christmas break."],
      ], { kind: 'robot' }),
      thing('arcSign', 'Sign', 24, 3, 3, 1, art.facadeSign, [
        ['ARC Tottenham. Home, sweet home!'],
      ], { kind: 'arc' }),
      lobbyDoor,
      thing('shrubs1', 'Shrubs', 22, 4, 2, 1, art.shrubBed, [['Winter shrubs. They look like they want to go back inside too.']]),
      thing('shrubs2', 'Shrubs', 33, 4, 2, 1, art.shrubBed, [['More shrubs, wearing little snow hats.']]),
      thing('bin', 'Bin', 31, 4, 1, 1, art.bin, [['A bin. It smells like... Christmas? No. It smells like a bin.']]),
      thing('bikes', 'Bike rack', 36, 4, 2, 1, art.bikeRack, [['Somebody locked a red bike here. It looks very lonely in the snow.']]),
      thing('coffee', 'Coffee sign', 38, 5, 1, 1, art.coffeeBoard, [
        ['Dear Coco Coffee! Mmm... First the note, then a hot chocolate.'],
      ]),

      thing('lamp1', 'Street lamp', 6, 7, 1, 1, art.lamp, [['A street lamp. Nice and cozy light.']], { tall: 19 }),
      thing('lamp2', 'Street lamp', 18, 7, 1, 1, art.lamp, [['Another street lamp. This one buzzes a little.']], { tall: 19 }),
      thing('lamp3', 'Street lamp', 27, 7, 1, 1, art.lamp, [['The snowflakes look like stars under the lamp.']], { tall: 19 }),
      thing('lamp4', 'Street lamp', 36, 7, 1, 1, art.lamp, [['A street lamp with a little snow hat.']], { tall: 19 }),
    ];
    const lamps = objects.filter((o) => o.id.startsWith('lamp'));

    return {
      id: 'street',
      map: MAP,
      tiles: { h: 'hedge', R: 'roof', F: 'facade', _: 'lot', '=': 'pavement', r: 'road', g: 'verge' },
      solidTiles: new Set(['hedge', 'roof', 'facade', 'road', 'verge']),
      start: { x: DOOR_X, y: 3, dir: 'down' },
      objects,
      state,

      currentHints() {
        if (state.found) return ['Back to the lobby! The parcel locker wanted a code...'];
        return [
          'Brr! Fresh air! Now, where could note number three be?',
          'Hmm... somewhere by the car park? Please, please not the owl.',
          "I have a terrible feeling it's the owl...",
          'Fine. FINE. Check the owl. Left of the building, by the bench.',
        ];
      },

      onBlockedTap(g, tile) {
        const lines = {
          road: "Careful! That's the road. I'll stay on the pavement.",
          verge: "It's all snowy over there. I'll stay on the pavement.",
          hedge: 'Just a snowy hedge.',
          roof: 'That is the roof of our building. Even I can\'t climb that.',
          facade: "That's our building!",
        };
        G.audio.bump();
        if (lines[tile]) g.bubble(lines[tile], 2.4);
      },

      update(g, dt) {
        // Lena reacts the first time she gets close to the owl.
        if (!state.metOwl && !state.found && g.locks === 0) {
          const d = Math.abs(g.lena.tx - OWL.x) + Math.abs(g.lena.ty - OWL.y);
          if (d <= 4) {
            state.metOwl = true;
            g.lena.showEmote('exclaim', 1.5);
            g.bubble("Oh no. The owl. Don't look at me...", 3);
          }
        }
        // Cars driving by on the road.
        state.nextCar -= dt;
        if (state.nextCar <= 0) {
          state.nextCar = 4 + Math.random() * 6;
          const right = Math.random() < 0.5;
          const colors = Object.keys(CAR_COLORS);
          state.cars.push({
            x: right ? -40 : MAP[0].length * T + 8,
            y: right ? 9 * T + 4 : 8 * T + 1,
            v: (right ? 1 : -1) * (40 + Math.random() * 25),
            o: { color: CAR_COLORS[colors[Math.floor(Math.random() * colors.length)]], facing: right ? 'right' : 'left' },
          });
        }
        for (const c of state.cars) c.x += c.v * dt;
        if (state.cars.length) state.cars = state.cars.filter((c) => c.x > -50 && c.x < MAP[0].length * T + 50);
      },

      drawOverlay(ctx, g) {
        const cx = Math.round(g.cam.x);
        const cy = Math.round(g.cam.y);
        for (const c of state.cars) art.car(ctx, Math.round(c.x) - cx, c.y - cy, c.o);
        // Evening light: a soft blue tint, then warm pools under the lamps.
        ctx.fillStyle = 'rgba(20, 28, 70, 0.28)';
        ctx.fillRect(0, 0, G.W, G.H);
        for (const l of lamps) {
          const lx = l.x * T + 8 - cx;
          const ly = l.y * T + 2 - cy;
          for (let r = 22; r > 6; r -= 8) disc(ctx, 'rgba(255, 230, 150, 0.08)', lx, ly, r);
        }
        g.drawSnow(ctx);
      },

      async onEnter(g) {
        g.lena.visible = false;
        lobbyDoor.openK = 0;
        await g.wait(400);
        G.audio.tone(500, 0.2, { slideTo: 300, vol: 0.03 });
        for (let k = 0; k <= 1; k += 0.1) { lobbyDoor.openK = k; await g.wait(40); }
        lobbyDoor.openK = 1;
        g.lena.visible = true;
        await g.lena.walkTo(DOOR_X, 5);
        for (let k = 1; k >= 0; k -= 0.1) { lobbyDoor.openK = k; await g.wait(40); }
        lobbyDoor.openK = 0;
        g.lena.showEmote('exclaim', 1);
        await g.say([
          "Brrr! It's chilly out here!",
          'OK... note number three must be somewhere around the building.',
        ]);
      },
    };
  }

  Object.assign(G.tiles, tiles);
  G.scenes.street = create;
})();
