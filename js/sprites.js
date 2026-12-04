// Character + icon sprites, drawn as text so they are easy to tweak.
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});
  const { sprite, mirror, edit } = G.px;

  // ---------------------------------------------------------------- Lena ---
  // Dark red hair, green Christmas sweater.
  const LENA_PAL = {
    o: '#2b1b24', // outline
    h: '#7d1a2c', // hair (dark red)
    H: '#a8323f', // hair highlight
    s: '#f5c9a6', // skin
    e: '#2b1b24', // eyes
    m: '#c4575a', // mouth
    g: '#2e7d4f', // sweater
    w: '#f4f1ea', // sweater snowflakes
    k: '#2f2d4a', // skirt / tights
    b: '#5a3b2a', // shoes
  };

  const FRONT = [
    '................',
    '.....oooooo.....',
    '....ohhHHhho....',
    '...ohhhhhhhho...',
    '...ohhhhhhhho...',
    '...ohhsssshho...',
    '...ohsessesho...',
    '...ohssssssho...',
    '..ohhssmmsshho..',
    '..ohggggggggho..',
    '.oggggwggwggggo.',
    '.osggggggggggso.',
    '...okkkkkkkko...',
  ];
  const BACK = [
    '................',
    '.....oooooo.....',
    '....ohhhhhho....',
    '...ohhhHHhhho...',
    '...ohhhhhhhho...',
    '...ohhhhhhhho...',
    '...ohhhhhhhho...',
    '...ohhhhhhhho...',
    '..ohhhhhhhhhho..',
    '..ohhhhhhhhhho..',
    '.ogggghhhhggggo.',
    '.osggggggggggso.',
    '...okkkkkkkko...',
  ];
  const SIDE = [
    '................',
    '.....ooooo......',
    '....ohhhHHo.....',
    '...ohhhhhhho....',
    '...ohhhhhhhho...',
    '...ohhhhhssso...',
    '...ohhhhhsesso..',
    '...ohhhhhsssso..',
    '...ohhhhhssmo...',
    '...ohhhhgggo....',
    '....oggggggo....',
    '....oggsgggo....',
    '....okkkkkko....',
  ];

  const LEGS_FB = {
    stand: ['....oko..oko....', '....obo..obo....', '................'],
    stepA: ['....oko..obo....', '....obo.........', '................'],
    stepB: ['....obo..oko....', '.........obo....', '................'],
  };
  const LEGS_SIDE = {
    stand: ['.....okko.......', '.....obbbo......', '................'],
    stepA: ['....oko.oko.....', '....obo.obbo....', '................'],
    stepB: ['.....okko.......', '.....obbbo......', '................'],
  };

  function build(body, legs, name) {
    return {
      stand: sprite(body.concat(legs.stand), LENA_PAL, name),
      stepA: sprite(body.concat(legs.stepA), LENA_PAL, name),
      stepB: sprite(body.concat(legs.stepB), LENA_PAL, name),
    };
  }

  const down = build(FRONT, LEGS_FB, 'lena-down');
  const up = build(BACK, LEGS_FB, 'lena-up');
  const right = build(SIDE, LEGS_SIDE, 'lena-right');
  const left = {
    stand: mirror(right.stand),
    stepA: mirror(right.stepA),
    stepB: mirror(right.stepB),
  };

  // Waving: right arm (viewer's right) raised, two hand positions.
  const frontFull = FRONT.concat(LEGS_FB.stand);
  const waveBase = [
    [13, 11, 'g'], [14, 11, 'o'], [14, 10, 'o'],
    [13, 9, 'g'], [14, 9, 'g'], [14, 8, 'g'],
  ];
  const waveA = sprite(edit(frontFull, waveBase.concat([[14, 7, 's'], [14, 6, 's'], [15, 7, 'o'], [15, 6, 'o']])), LENA_PAL, 'wave-a');
  const waveB = sprite(edit(frontFull, waveBase.concat([[15, 7, 's'], [15, 6, 's'], [13, 7, 'o'], [14, 7, 'o']])), LENA_PAL, 'wave-b');
  // Happy: eyes closed (^ ^) and both arms up.
  const happy = sprite(edit(frontFull, [
    [6, 6, 's'], [9, 6, 's'], [6, 5, 'e'], [9, 5, 'e'], [5, 6, 'e'], [10, 6, 'e'],
    [1, 11, 'o'], [2, 11, 'g'], [14, 11, 'o'], [13, 11, 'g'],
    [1, 9, 's'], [14, 9, 's'], [1, 10, 'g'], [14, 10, 'g'], [0, 9, 'o'], [15, 9, 'o'],
  ]), LENA_PAL, 'happy');

  G.sprites = {
    lena: { down, up, left, right, waveA, waveB, happy },
  };

  // --------------------------------------------------------------- Icons ---
  const ICON_PAL = { r: '#d6334a', k: '#2b1b24', y: '#f2c94c', Y: '#fff1a8', o: '#7a5a12', b: '#3f6fb5', w: '#ffffff' };

  G.sprites.emote = {
    heart: sprite([
      '.rr.rr.',
      'rrrrrrr',
      'rrrrrrr',
      '.rrrrr.',
      '..rrr..',
      '...r...',
      '.......',
    ], ICON_PAL, 'heart'),
    note: sprite([
      '..kkkkk',
      '..k...k',
      '..k...k',
      '..k...k',
      'kkk.kkk',
      'kkk.kkk',
      '.......',
    ], ICON_PAL, 'note'),
    question: sprite([
      '.kkkk..',
      'kk..kk.',
      '....kk.',
      '...kk..',
      '..kk...',
      '.......',
      '..kk...',
    ], ICON_PAL, 'question'),
    exclaim: sprite([
      '..kk...',
      '..kk...',
      '..kk...',
      '..kk...',
      '.......',
      '..kk...',
      '.......',
    ], ICON_PAL, 'exclaim'),
    sparkle: sprite([
      '...y...',
      '...y...',
      '.y.Y.y.',
      'yyYYYyy',
      '.y.Y.y.',
      '...y...',
      '...y...',
    ], ICON_PAL, 'sparkle'),
    dots: sprite([
      '.......',
      '.......',
      '.......',
      'k.k.k..',
      '.......',
      '.......',
      '.......',
    ], ICON_PAL, 'dots'),
  };

  G.sprites.key = sprite([
    '.ooo......',
    'oyYyoooooo',
    'oy.yyyyyyo',
    'oyyyoyoyoo',
    '.ooo.o.o..',
  ], ICON_PAL, 'key');

  // Small paper notes with a number on them (HUD icons).
  G.sprites.note1 = sprite([
    'ooooooooo',
    'opppppppo',
    'opppkpppo',
    'oppkkpppo',
    'opppkpppo',
    'opppkpppo',
    'oppkkkppo',
    'opppppppo',
    'oppppppoo',
    'oooooooo.',
  ], { o: '#8a7a5a', p: '#fdf6e3', k: '#2b1b24' }, 'note1');
  G.sprites.note3 = sprite([
    'ooooooooo',
    'opppppppo',
    'oppkkkppo',
    'oppppkppo',
    'opppkkppo',
    'oppppkppo',
    'oppkkkppo',
    'opppppppo',
    'oppppppoo',
    'oooooooo.',
  ], { o: '#8a7a5a', p: '#fdf6e3', k: '#2b1b24' }, 'note3');
  G.sprites.note2 = sprite([
    'ooooooooo',
    'opppppppo',
    'oppkkkppo',
    'oppppkppo',
    'oppkkkppo',
    'oppkppppo',
    'oppkkkppo',
    'opppppppo',
    'oppppppoo',
    'oooooooo.',
  ], { o: '#8a7a5a', p: '#fdf6e3', k: '#2b1b24' }, 'note2');
})();
