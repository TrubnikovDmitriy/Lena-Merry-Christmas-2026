// Minimal 8-bit style sound effects via WebAudio. No audio files needed.
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});

  // ------------------------------------------------------------ the song ---
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freq = (n) => {
    const m = /^([A-G])(#?)(\d)$/.exec(n);
    const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  };
  const EIGHTH = 0.2; // seconds

  // Melody in [note, eighths]. Each bar = 4 eighths.
  const VERSE = [
    ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['G4', 3], ['G4', 0.5], ['G4', 0.5],
    ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['A4', 4],
    ['A4', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['B4', 4],
    ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['E5', 4],
    ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['G4', 4],
    ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['A4', 3], ['A4', 1],
    ['A4', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['G5', 1], ['G5', 1], ['G5', 1], ['G5', 1],
    ['A5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 2], ['G5', 2],
  ];
  const CHORUS_A = [
    ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2],
    ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
    ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
  ];
  const CHORUS = CHORUS_A.concat(
    [['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2]],
    CHORUS_A,
    [['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4]],
  );
  // One chord root per bar: verse (16 bars) + chorus (16 bars).
  const CHORDS = 'C C C F F G G C C C C F F G G C C C C C F C D G C C C C F C G C'.split(' ');
  const BASS = { C: ['C3', 'G2'], F: ['F2', 'C3'], G: ['G2', 'D3'], D: ['D3', 'A2'] };

  const SONG = (() => {
    const melody = [];
    let t = 0;
    for (const [n, d] of VERSE.concat(CHORUS)) {
      melody.push([freq(n), t * EIGHTH, d * EIGHTH]);
      t += d;
    }
    const bass = [];
    const bells = [];
    CHORDS.forEach((c, bar) => {
      const [a, b] = BASS[c];
      bass.push([freq(a), bar * 4 * EIGHTH, 2 * EIGHTH]);
      bass.push([freq(b), (bar * 4 + 2) * EIGHTH, 2 * EIGHTH]);
      for (let i = 0; i < 4; i += 2) bells.push((bar * 4 + i) * EIGHTH);
      bells.push((bar * 4 + 3) * EIGHTH);
    });
    // One time-sorted event list: [startSec, kind, freq, dur].
    const events = [];
    for (const [f, st, d] of melody) {
      events.push([st, 'lead', f, d]);
      events.push([st, 'sparkle', f * 2, d * 0.7]);
    }
    for (const [f, st, d] of bass) events.push([st, 'bass', f, d]);
    for (const st of bells) events.push([st, 'bell', 0, 0]);
    events.sort((a, b) => a[0] - b[0]);
    return { events, length: t * EIGHTH };
  })();
  const VOICES = {
    lead: { type: 'square', vol: 0.022 },
    sparkle: { type: 'triangle', vol: 0.012 },
    bass: { type: 'triangle', vol: 0.06 },
  };
  const LOOKAHEAD = 0.6; // seconds of music queued ahead of the audio clock
  const TICK_MS = 100;   // how often we top up the queue

  const audio = {
    ctx: null,
    sfxMuted: false,   // sound effects
    musicMuted: false, // background music
    musicVolume: 0.55, // music level relative to the original mix

    /** Must be called from a user gesture (browsers block autoplay). */
    unlock() {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        // 'playback' = bigger audio buffers: a bit more latency for sound effects,
        // but far fewer crackles/stutters on slower laptops and phones.
        try {
          this.ctx = new Ctx({ latencyHint: 'playback' });
        } catch (e) {
          this.ctx = new Ctx();
        }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().then(() => { if (this.wantMusic) this.startMusic(); });
      else if (this.wantMusic) this.startMusic();
    },

    tone(freq, dur, { type = 'square', vol = 0.04, when = 0, slideTo = null } = {}) {
      if (this.sfxMuted || !this.ctx) return;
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

    // ----------------------------------------------------- background music --
    // "Jingle Bells" (public domain), as a soft chiptune loop with sleigh bells.
    wantMusic: false,
    musicGain: null,
    _musicTimer: null,

    /**
     * Starts the music loop (as soon as audio is unlocked by a user gesture).
     * Notes are streamed: every TICK_MS we create only the notes that start in
     * the next LOOKAHEAD seconds, so just a handful of audio nodes exist at once.
     */
    startMusic() {
      this.wantMusic = true;
      if (!this.ctx || this.ctx.state !== 'running' || this.musicGain) return;
      const ctx = this.ctx;
      this.musicGain = ctx.createGain();
      this.musicGain.gain.value = this.musicMuted ? 0 : this.musicVolume;
      this.musicGain.connect(ctx.destination);
      // Shared sleigh-bell chain: noise -> highpass -> gain (created once).
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7000;
      this._bellBus = ctx.createGain();
      this._bellBus.gain.value = 0.05;
      hp.connect(this._bellBus).connect(this.musicGain);
      this._bellIn = hp;
      if (!this._noise) {
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.15), ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
        this._noise = buf;
      }
      this._loopStart = ctx.currentTime + 0.1;
      this._next = 0; // index of the next event to schedule
      this._pump();
      this._musicTimer = setInterval(() => this._pump(), TICK_MS);
    },

    _pump() {
      if (!this.musicGain) return;
      const ctx = this.ctx;
      const ev = SONG.events;
      // If the tab was frozen for a while, skip ahead instead of bursting notes.
      if (this._loopStart + SONG.length < ctx.currentTime) {
        const loops = Math.floor((ctx.currentTime - this._loopStart) / SONG.length);
        this._loopStart += loops * SONG.length;
        this._next = 0;
      }
      const horizon = ctx.currentTime + LOOKAHEAD;
      for (;;) {
        if (this._next >= ev.length) {
          this._next = 0;
          this._loopStart += SONG.length;
        }
        const [st, kind, f, d] = ev[this._next];
        const when = this._loopStart + st;
        if (when > horizon) break;
        this._next++;
        if (when < ctx.currentTime) continue; // too late, drop it
        if (kind === 'bell') {
          const src = ctx.createBufferSource();
          src.buffer = this._noise;
          src.connect(this._bellIn);
          src.start(when);
        } else {
          this._voice(f, when, d, VOICES[kind]);
        }
      }
    },

    _voice(freq, start, dur, { type, vol }) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.015);
      g.gain.exponentialRampToValueAtTime(vol * 0.5, start + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.95);
      osc.connect(g).connect(this.musicGain);
      osc.onended = () => g.disconnect();
      osc.start(start);
      osc.stop(start + dur);
    },

    stopMusic() {
      this.wantMusic = false;
      clearInterval(this._musicTimer);
      if (this.musicGain) {
        const g = this.musicGain;
        g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
        setTimeout(() => g.disconnect(), 500);
        this.musicGain = null;
      }
    },

    setSfxMuted(m) { this.sfxMuted = m; },

    setMusicMuted(m) {
      this.musicMuted = m;
      if (this.musicGain) this.musicGain.gain.setTargetAtTime(m ? 0 : this.musicVolume, this.ctx.currentTime, 0.05);
    },
  };

  G.audio = audio;

  // Pause everything while the tab is hidden.
  document.addEventListener('visibilitychange', () => {
    if (!audio.ctx) return;
    if (document.hidden) audio.ctx.suspend();
    else audio.ctx.resume();
  });
})();
