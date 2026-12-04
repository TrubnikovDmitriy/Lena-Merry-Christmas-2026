// Minimal 8-bit style sound effects via WebAudio. No audio files needed.
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});

  const audio = {
    ctx: null,
    muted: false,

    /** Must be called from a user gesture (browsers block autoplay). */
    unlock() {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    },

    tone(freq, dur, { type = 'square', vol = 0.04, when = 0, slideTo = null } = {}) {
      if (this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },

    blip() { this.tone(660 + Math.random() * 80, 0.03, { vol: 0.02 }); },
    click() { this.tone(440, 0.05, { vol: 0.03 }); },
    jump() { this.tone(300, 0.15, { slideTo: 700, vol: 0.03 }); },
    bump() { this.tone(140, 0.08, { type: 'triangle', vol: 0.06 }); },
    search() { this.tone(220, 0.06, { type: 'triangle', vol: 0.05 }); this.tone(260, 0.06, { type: 'triangle', vol: 0.05, when: 0.08 }); },
    unlockDoor() { this.tone(180, 0.06, { vol: 0.05 }); this.tone(120, 0.12, { vol: 0.05, when: 0.08 }); },
    item() {
      // Little "you found it!" jingle.
      [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, { vol: 0.035, when: i * 0.09 }));
    },
    sneeze() { this.tone(900, 0.2, { type: 'sawtooth', slideTo: 200, vol: 0.02 }); },
    dance() { [523, 587, 659, 587].forEach((f, i) => this.tone(f, 0.1, { type: 'triangle', vol: 0.04, when: i * 0.2 })); },
  };

  G.audio = audio;
})();
