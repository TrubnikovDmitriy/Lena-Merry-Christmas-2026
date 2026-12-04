// Final screen: all three notes used, the parcel locker is open. Merry Christmas!
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});
  const { rect: R } = G.px;

  G.scenes.finale = function create() {
    return {
      id: 'finale',
      draw(ctx, g) {
        g._drawNight(ctx);
        // Lena celebrating in the snow, with the three notes bobbing above her.
        const happy = Math.floor(g.time * 2) % 2;
        const hop = happy ? -Math.round(Math.abs(Math.sin(g.time * 6)) * 3) : 0;
        R(ctx, 'rgba(0,0,0,0.2)', 150, G.H - 14, 20, 3);
        ctx.drawImage(happy ? G.sprites.lena.happy : G.sprites.lena.waveA, 152, G.H - 30 + hop);
        ['note1', 'note2', 'note3'].forEach((id, i) => {
          const icon = G.sprites[id];
          const bob = Math.round(Math.sin(g.time * 2 + i) * 2);
          ctx.drawImage(icon, 140 + i * 13, G.H - 48 + bob);
        });
      },
      async onEnter(g) {
        G.audio.item();
        g.showCard({
          title: 'Merry Christmas!',
          text: 'All three notes found, the parcel locker is open, and your present is waiting inside. Merry Christmas, Lena!',
          button: 'Play again',
          onClick: () => g.goto('apartment'),
        });
      },
    };
  };
})();
