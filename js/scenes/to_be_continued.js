// Temporary end screen until the next scenes (street, metro, train) are built.
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});
  const { rect: R } = G.px;

  G.scenes.toBeContinued = function create() {
    return {
      id: 'toBeContinued',
      draw(ctx, g) {
        g._drawNight(ctx);
        // A tiny Lena standing in the snow, waving.
        const frame = Math.floor(g.time * 3) % 2 ? G.sprites.lena.waveA : G.sprites.lena.waveB;
        R(ctx, 'rgba(0,0,0,0.2)', 150, G.H - 14, 20, 3);
        ctx.drawImage(frame, 152, G.H - 30);
      },
      async onEnter(g) {
        g.showCard({
          title: 'To be continued...',
          text: 'Lena found Note №2 and stepped outside! Next stop: the street and the metro.',
          button: 'Play again',
          onClick: () => g.goto('apartment'),
        });
      },
    };
  };
})();
