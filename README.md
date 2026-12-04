# Lena's Little Quest

A tiny pixel-art browser game (English). Lena has to find her key, leave the
apartment, and later walk to the metro, ride the train... and finally lead the
player to a real-life present.

## Run

Just open `index.html` in a browser (works from `file://`, no build step, no
dependencies). For hosting, upload the whole folder as static files.

Dev shortcut: `index.html?scene=apartment` skips the title screen.

## Controls

- Click / tap the floor: Lena walks there.
- Click / tap furniture: Lena walks up and searches it.
- Click / tap Lena: she does a move (wave, jump, spin, dance, ...); every few
  taps she "thinks" and gives a hint.
- Keyboard: arrows / WASD to move, Space / Enter to interact and skip text.

## Structure

```
index.html              page + UI overlays (dialog, bubble, title, cards)
css/style.css           UI styling; scales with the game (--px = 1 game pixel)
js/pixel.js             sprite-from-text helpers
js/sprites.js           Lena (4 directions + walk/wave/happy frames), emotes, key
js/audio.js             8-bit sound effects via WebAudio (no files)
js/i18n.js              RU/EN localization: English text -> Russian dictionary (G.t)
js/engine.js            loop, input, camera, BFS path-finding, actor, actions, dialogs, scenes
js/scenes/apartment.js  scene 1 (real floor plan): map, furniture, key, hints
js/scenes/lobby.js      scene 2: building lobby, mailbox close-up, note No. 2
js/scenes/street.js     scene 3: street outside, the owl with note No. 3
js/scenes/finale.js     final screen (all notes found)
js/main.js              boot, title screen, toolbar
```

The game renders at 320x180 (16x16 tiles) and is scaled up with crisp pixels.

### Editing the apartment

- `MAP` in `js/scenes/apartment.js`: one char per tile
  (`#` wall, `.` wood, `,` kitchen, `;` bathroom, `=` balcony deck,
  `r` railing, `x` outside, `b` balcony doorway, `D` front door).
- `objects`: furniture with tile position/size, art and the lines Lena says.
- `KEY_IN`: id of the object that hides the key.
- `currentHints()`: hints, from vague to explicit.

### Adding a scene

Create `js/scenes/<name>.js` registering `G.scenes.<name> = () => ({ map, tiles,
objects, start, onEnter, ... })`, add a `<script>` tag in `index.html`, and
switch to it with `await g.goto('<name>')`. Scene scripts are async:
`await g.say([...])`, `await g.lena.walkTo(x, y)`, `await g.lena.play('jump')`,
`await g.wait(ms)`.

Found items: `g.addItem({id, icon, title, text, note?}, fromScreenXY)` flies the
item to the top-left HUD; clicking it opens an inspect card (`note` renders as a
handwritten paper). Close-ups (like the mailboxes) set `g.modal = true` and
handle taps in the scene's `handleTap()` / draw in `drawOverlay()`.

## Localization

Scene files contain English text only. `js/i18n.js` maps each English line to
Russian; the engine translates dialogs, bubbles, item cards and the end card at
display time, and static page text uses `data-i18n`. When adding a new line,
add its Russian translation to the `RU` dictionary (untranslated lines fall back
to English). The RU/EN button (top-right) switches language; the choice is
remembered in localStorage.
