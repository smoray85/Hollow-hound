// All music and sound effects are synthesised here, so there are no audio files to load.
// Snd.start() after a tap, Snd.music(track), Snd.heat(0..1), Snd.sfx(name, detail), Snd.vol(kind, 0..1)
window.Snd = (() => {
  const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);

  let IR = null; function engine(ac, bare) {
    const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .18;
    const master = G(.95, comp), compM = ac.createDynamicsCompressor(); compM.threshold.value = -14; compM.ratio.value = 5; compM.attack.value = .012; compM.release.value = .3; const soft = ac.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i - 1024) / 1024 * 1.6; cv[i] = Math.tanh(x * 1.15) * .96; } soft.curve = cv; const pre = G(1 / 1.6, soft); comp.connect(pre); soft.connect(ac.destination); // a soft limiter, so stacked hits get dense instead of crackling
    compM.connect(pre); const mus = G(.76, compM), duck = G(1, mus), fx = G(1, master);
    const len = 2.6 * ac.sampleRate | 0, had = IR?.sampleRate === ac.sampleRate, ir = had ? IR : ac.createBuffer(2, len, ac.sampleRate); IR = ir;
    for (let c = 0; c < 2 && !had; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const e = (1 - i / len) ** 3; lp += (Math.random() * 2 - 1 - lp) * (.15 + .5 * e); d[i] = lp * e; } }
    const conv = ac.createConvolver(); conv.buffer = ir;
    const wetM = G(1, null), wetF = G(1, null), revM = G(.55, null), revF = G(.6, null);
    const conv2 = ac.createConvolver(); conv2.buffer = ir;
    wetM.connect(conv); conv.connect(revM); revM.connect(duck); wetF.connect(conv2); conv2.connect(revF); revF.connect(fx);
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    /* ---- building blocks ---- */
    let loud = 1; const env = (p, t, a, d, g) => { g *= loud; p.setValueAtTime(.0001, t); p.linearRampToValueAtTime(g, t + a); p.exponentialRampToValueAtTime(.0001, t + a + d); };
    const filt = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || .7; b.connect(to); return b; };
    const osc = (type, f, t, a, d, g, to, o = {}) => {
      const s = ac.createOscillator(), v = ac.createGain(); s.type = type; s.frequency.setValueAtTime(f, t);
      if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + (o.ft || a + d)); if (o.det) s.detune.value = o.det;
      if (o.vib) { const l = ac.createOscillator(), lg = G(o.vib, s.detune); l.frequency.value = o.vr || 5.2; l.connect(lg); l.start(t); l.stop(t + a + d + .1); }
      env(v.gain, t, a, d, g); s.connect(v); v.connect(to); s.start(t); s.stop(t + a + d + .05); return s;
    };
    const noise = (t, a, d, g, type, f, f2, q, to) => {
      const s = ac.createBufferSource(); s.buffer = nb; const v = ac.createGain(), b = filt(type, f, q, v);
      b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + d);
      env(v.gain, t, a, d, g); s.connect(b); v.connect(to); s.start(t, Math.random() * 1.2, a + d + .06);
    };

    /* ---- instruments ---- */
    const I = bus => {
      const wet = (g, amt) => { const s = G(amt, wetM); g.connect(s); return g; };
      const dry = G(1, bus), airy = wet(G(1, bus), .9), room = wet(G(1, bus), .35);
      return {
        pad(ns, t, d, g = .05) { const f = filt('lowpass', 500, .6, airy); f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(1150, t + d * .5); f.frequency.linearRampToValueAtTime(420, t + d); for (const n of ns) for (const c of [-8, 7]) { const s = ac.createOscillator(), v = ac.createGain(); s.type = 'sawtooth'; s.frequency.value = hz(n); s.detune.value = c; v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + d * .3); v.gain.setValueAtTime(g, t + d * .75); v.gain.linearRampToValueAtTime(.0001, t + d * 1.12); s.connect(v); v.connect(f); s.start(t); s.stop(t + d * 1.15); } },
        choir(ns, t, d, g = .1) { for (const n of ns) { const v = G(0, airy); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + d * .35); v.gain.linearRampToValueAtTime(.0001, t + d * 1.1); const a = filt('bandpass', 620, 4, v), b = filt('bandpass', 1080, 6, v), s = ac.createOscillator(), l = ac.createOscillator(), lg = G(14, s.detune); s.type = 'sawtooth'; s.frequency.value = hz(n); l.frequency.value = rnd(4.4, 5.6); l.connect(lg); s.connect(a); s.connect(b); for (const q of [s, l]) { q.start(t); q.stop(t + d * 1.12); } } },
        harp(n, t, g = .16) { osc('triangle', hz(n), t, .004, 1.5, g, airy); osc('sine', hz(n + 12), t, .003, .7, g * .45, airy); osc('sine', hz(n + 19), t, .002, .25, g * .2, airy); },
        flute(n, t, d, g = .13) { osc('sine', hz(n), t, .09, d, g, airy, { vib: 16 }); osc('triangle', hz(n), t, .07, d * .9, g * .4, airy, { vib: 16 }); noise(t, .05, d * .5, g * .09, 'bandpass', hz(n + 12), 0, 2, airy); },
        cello(n, t, d, g = .1) { const f = filt('lowpass', 950, 1.2, room); osc('sawtooth', hz(n), t, .14, d, g, f, { vib: 12 }); osc('sawtooth', hz(n), t, .16, d, g * .7, f, { det: 9, vib: 9 }); },
        stac(n, t, g = .13, d = .13) { const f = filt('lowpass', 2300, 1, room); f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(420, t + d); osc('sawtooth', hz(n), t, .006, d, g, f); osc('sawtooth', hz(n), t, .006, d, g * .8, f, { det: 11 }); },
        brass(ns, t, d, g = .1) { const f = filt('lowpass', 300, 1.6, room); f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(1900, t + Math.min(.22, d * .4)); f.frequency.linearRampToValueAtTime(600, t + d); for (const n of ns) for (const c of [-6, 6]) osc('sawtooth', hz(n), t, .05, d, g, f, { det: c }); },
        taiko(t, g = .8, p = 1) { osc('sine', 150 * p, t, .002, .42, g, room, { f2: 50 * p, ft: .16 }); osc('triangle', 240 * p, t, .001, .12, g * .5, room, { f2: 90 * p }); noise(t, .001, .07, g * .5, 'lowpass', 1500, 300, .7, room); },
        rim(t, g = .2) { noise(t, .001, .045, g, 'bandpass', 2100, 1500, 3, room); osc('triangle', 430, t, .001, .05, g * .6, room); },
        shake(t, g = .05) { noise(t, .012, .05, g, 'highpass', 5200, 0, .7, dry); },
        box(n, t, g = .12) { osc('sine', hz(n), t, .002, 1.3, g, airy); osc('sine', hz(n) * 3.01, t, .001, .35, g * .28, airy); osc('sine', hz(n) * 5.6, t, .001, .1, g * .16, airy); },
        pluck(n, t, g = .14) { const f = filt('lowpass', 3200, 1.4, room); f.frequency.setValueAtTime(3400, t); f.frequency.exponentialRampToValueAtTime(420, t + .45); osc('sawtooth', hz(n), t, .002, .55, g * .7, f); osc('triangle', hz(n), t, .002, .75, g * .7, room); },
        organ(ns, t, d, g = .04) { for (const n of ns) for (const [r, a] of [[1, 1], [2, .6], [3, .3], [4, .3]]) osc('sine', hz(n) * r, t, .07, d, g * a, airy); },
        mar(n, t, g = .2) { osc('sine', hz(n), t, .002, .42, g, room); osc('sine', hz(n) * 3.93, t, .001, .09, g * .4, room); },
        neon(n, t, d, g = .06) { const f = filt('lowpass', 1800, 3, room); f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(700, t + d + .1); osc('square', hz(n), t, .008, d, g, f); osc('sawtooth', hz(n), t, .008, d, g * .7, f, { det: 9 }); },
        whistle(n, t, d, g = .08) { osc('sine', hz(n), t, .06, d, g, airy, { vib: 22, vr: 5.6 }); noise(t, .03, d * .6, g * .1, 'bandpass', hz(n), 0, 9, airy); },
        accord(ns, t, d, g = .05) { const f = filt('lowpass', 2100, .8, room); for (const n of ns) for (const c of [-9, 9]) osc('square', hz(n), t, .04, d, g * .7, f, { det: c }); },
        glass(n, t, d, g = .08) { osc('sine', hz(n), t, .12, d + .5, g, airy, { vib: 7, vr: 3.4 }); osc('sine', hz(n) * 2.003, t, .2, d * .8, g * .3, airy); },
        reed(n, t, d, g = .07) { const f = filt('bandpass', 1050, .9, room); osc('sawtooth', hz(n), t, .07, d, g * 1.5, f, { vib: 14, vr: 5 }); osc('square', hz(n), t, .07, d, g * .6, f); },
        tick(t, g = .1, p = 1) { noise(t, .001, .025, g, 'bandpass', 2400 * p, 0, 7, dry); osc('sine', 1500 * p, t, .001, .02, g * .4, dry); },
        bell(n, t, g = .2) { for (const [r, a, d] of [[.5, .7, 5], [1, 1, 4], [1.19, .6, 2.8], [1.5, .4, 2.4], [2, .5, 2], [2.74, .3, 1.2], [4.1, .15, .6]]) osc('sine', hz(n) * r, t, .003, d, g * a * .5, airy); },
        sub(n, t, d, g = .16) { osc('sine', hz(n), t, .05, d, g, dry); osc('triangle', hz(n + 12), t, .05, d, g * .35, dry); }
      };
    };

    /* ---- the score: one shared melody, "the hound's theme", changes with each place ---- */
    const THEME = [[0, 62, 6], [6, 65, 2], [8, 64, 4], [12, 62, 4], [16, 57, 12], [32, 62, 6], [38, 65, 2], [40, 69, 4], [44, 67, 4], [48, 65, 4], [52, 64, 12], [64, 70, 6], [70, 69, 2], [72, 67, 4], [76, 65, 4], [80, 69, 8], [88, 65, 8], [96, 67, 6], [102, 65, 2], [104, 64, 4], [108, 61, 4], [112, 62, 16]];
    const at = (s, shift = 0) => THEME.filter(n => n[0] === s).map(n => [n[1] + shift, n[2]]);
    const m = (r, k = 'm') => ({ m: [0, 3, 7], M: [0, 4, 7], s: [0, 5, 7], d: [0, 3, 6] }[k].map(x => x + r));
    const DM = [m(50), m(50), m(46, 'M'), m(48, 'M'), m(43), m(50), m(45, 'M'), m(50)], DMAJ = [m(50, 'M'), m(45, 'M'), m(47), m(43, 'M'), m(43, 'M'), m(50, 'M'), m(45, 'M'), m(50, 'M')];
    const arp = [0, 2, 1, 2, 0, 1, 2, 1], up = (c, i) => c[i % 3] + 12 * (i / 3 | 0);
    // each track: bpm, chords (one a bar) and play(instruments, bar, step in bar, time, seconds per step, combat instruments)
    const TR = {
      title: { bpm: 66, ch: DM, play(i, b, s, t, q, c) { if (!s) { i.pad(c.map(n => n + 12), t, q * 16, .035); i.sub(c[0] - 12, t, q * 15, .13); if (b % 2 === 0) i.taiko(t, .4, .8); } if (s % 4 === 0) i.harp(up(c, arp[s / 2]) + 12, t, .1); for (const [n, l] of at(b % 8 * 16 + s)) i.flute(n + 12, t, l * q * 1.2, .13); } },
      wood: { bpm: 70, ch: DM, play(i, b, s, t, q, c) { if (!s) { i.pad(c.map(n => n + 12), t, q * 16, .03); i.sub(c[0] - 12, t, q * 14, .12); } if (s % 2 === 0 && hashy(b, s) > .3) i.harp(up(c, arp[s / 2 % 8]) + 12, t, .085); if (b % 16 > 7) for (const [n, l] of at(b % 8 * 16 + s)) i.cello(n, t, l * q * 1.15, .085); } },
      vill: { bpm: 80, ch: [m(53, 'M'), m(48, 'M'), m(50), m(46, 'M'), m(53, 'M'), m(48, 'M'), m(46, 'M'), m(48, 'M')], play(i, b, s, t, q, c) { if (!s) { i.pad(c.map(n => n + 12), t, q * 16, .025); i.cello(c[0] - 12, t, q * 14, .09); } if (s % 2 === 0) i.harp(up(c, [0, 1, 2, 3, 4, 3, 2, 1][s / 2]) + 12, t, s % 8 ? .08 : .12); const L = [[77, 4], [76, 2], [72, 6], [0], [74, 4], [77, 2], [70, 6], [0]]; if (b % 8 > 3 && s === 0) { const n = L[(b % 4) * 2]; i.flute(n[0], t, n[1] * q * 2, .1); } if (b % 8 > 3 && s === 8) { const n = L[(b % 4) * 2 + 1]; if (n[0]) i.flute(n[0], t, n[1] * q * 1.4, .1); } } },
      mire: { bpm: 58, ch: [m(52), m(53, 'M'), m(52), m(48), m(52), m(53, 'M'), m(50, 'd'), m(47, 'M')], play(i, b, s, t, q, c) { if (!s) { i.choir(c.map(n => n + 12), t, q * 16, .085); i.sub(c[0] - 24, t, q * 15, .17); } if (s === 8) i.cello(c[0] - 12, t, q * 7, .08); if (hashy(b, s) > .8) i.harp(c[s % 3] + 24 + (s % 5 ? 0 : 12), t, .075); if (b % 2 && s === 12) i.taiko(t, .3, .7); } },
      ruin: { bpm: 64, ch: [m(48), m(44, 'M'), m(41), m(43, 'M'), m(48), m(51, 'M'), m(44, 'M'), m(43, 'M')], play(i, b, s, t, q, c) { if (!s) { i.pad(c.map(n => n + 12), t, q * 16, .034); i.sub(c[0] - 12, t, q * 15, .14); if (b % 2 === 0) i.bell(60, t, .13); } if (b % 8 > 3) for (const [n, l] of at((b % 8 - 4) * 16 + s, -2)) i.cello(n, t, l * q * 1.1, .09); if (s % 8 === 4) i.taiko(t, .22, .75); } },
      hall: { bpm: 54, ch: [m(49), m(45, 'M'), m(42), m(44, 'M'), m(49), m(50, 'M'), m(45, 'M'), m(44, 'M')], play(i, b, s, t, q, c) { if (!s) { i.choir(c.map(n => n + 12), t, q * 16, .1); i.pad([c[0], c[2]], t, q * 16, .035); i.sub(c[0] - 12, t, q * 15, .15); } if (s === 0 || s === 2) i.taiko(t, s ? .3 : .45, .62); if (b % 4 > 1 && s % 4 === 0) i.harp(c[s / 4 % 3] + 24, t, .07); } },
      raid: { bpm: 138, ch: [m(50), m(50), m(46, 'M'), m(48, 'M')], play: war },
      mireB: { bpm: 126, ch: [m(52), m(52), m(53, 'M'), m(47, 'M')], play: war },
      bellB: { bpm: 140, ch: [m(48), m(48), m(44, 'M'), m(43, 'M')], bell: 1, play: war },
      kingB: { bpm: 148, ch: [m(49), m(45, 'M'), m(50, 'M'), m(44, 'M')], king: 1, play: war },
      dawn: { bpm: 76, ch: DMAJ, play(i, b, s, t, q, c) { if (!s) { i.pad(c.map(n => n + 12), t, q * 16, .04); i.cello(c[0] - 12, t, q * 15, .11); i.choir([c[0] + 12, c[1] + 12], t, q * 16, .05); } if (s % 2 === 0) i.harp(up(c, [0, 1, 2, 3, 4, 5, 4, 3][s / 2]) + 12, t, .1); for (let [n, l] of at(b % 8 * 16 + s)) { n = { 65: 66, 70: 71, 61: 61 }[n] || n; i.flute(n + 12, t, l * q * 1.2, .14); } } },
      crown: { bpm: 52, ch: [m(49), m(45, 'M'), m(42), m(44, 'M')], play(i, b, s, t, q, c) { if (!s) { i.choir(c.concat(c[0] + 12).map(n => n + 12), t, q * 16, .13); i.brass([c[0] - 12, c[2] - 12], t, q * 14, .06); i.bell(61, t, .15); i.taiko(t, .7, .6); } } }
    };
    // music for the other worlds: a known way of playing, in another key, at another pace
    if (!bare) for (const w of window.WORLDS?.W || []) { const [b, sh, bpm] = w.tr, B = TR[b]; TR['w' + w.id] = { bpm, ch: B.ch.map(c => c.map(n => n + sh)), play: B.play }; }
    ['mireB', 'bellB', 'kingB'].forEach((b, i) => [-3, 2].forEach((sh, j) => { TR['x' + (i * 2 + j) + 'B'] = { ...TR[b], bpm: TR[b].bpm + 6 + j * 8, ch: TR[b].ch.map(c => c.map(n => n + sh)) }; }));
    if (!bare) window.THEMES?.build(TR, war);
    function hashy(a, b) { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); }
    function war(i, b, s, t, q, c, hot) {
      const T = this, r = c[0], acc = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1][s];
      i.stac(r - 12 + [0, 0, 12, 0, 0, 12, 0, 0, 0, 0, 12, 0, 7, 0, 3, 2][s], t, acc ? .15 : .085, q * 1.1);
      if (s % 2 === 0) i.stac(c[(s / 2) % 3] + 12, t, .06, q);
      if (s === 0 || s === 6 || s === 10) i.taiko(t, s ? .7 : 1, .9); if (s === 4 || s === 12) { i.taiko(t, .55, 1.5); i.rim(t, .24); } if (hot && s % 2) i.taiko(t, .26, 1.9); i.shake(t, s % 4 ? .03 : .055);
      if (s === 0) { i.brass(b % 4 === 3 ? [r - 12, r, r + 7] : [r - 12, r], t, q * (b % 2 ? 5 : 9), .09); i.sub(r - 12, t, q * 14, .15); if (b % 8 > 3 || hot) i.choir(c.map(n => n + 12), t, q * 16, .1); }
      if (T.bell && s === 0 && b % 2 === 0) i.bell(60, t, .2); if (T.king && b % 2 && s === 8) i.brass([r + 1, r + 12], t, q * 6, .07);
      const shift = r > 0 ? T.ch[0][0] - 50 : 0; if (b % 16 > 7) for (const [n, l] of T.mel ? T.mel[b % 8 * 16 + s] ? [T.mel[b % 8 * 16 + s]] : [] : at(b % 8 * 16 + s, shift)) i.brass([n], t, l * q * 1.1, .085);
      if (b % 4 === 3 && s > 11) i.taiko(t, .4 + (s - 11) * .12, 1.6 - (s - 11) * .15);
    }
    // a combat layer of drums and strings that fades in over the exploring music
    const fight = (i, b, s, t, q, c) => { if (s === 0 && c[0] > 55) c = c.map(n => n - 12); const k = [0, 3, 6, 8, 11, 14]; if (k.includes(s)) i.taiko(t, s % 8 ? .5 : .85, .95); if (s % 4 === 2) i.rim(t, .16); if (s % 2 === 0) { i.stac(c[0] - (s % 8 === 6 ? 5 : 0), t, .12, q * .9); i.stac(c[0], t + q, .07, q * .9); } i.shake(t, .035); if (s === 0) i.brass([c[0] - 12], t, q * 6, .07); };

    let cur = null, hot = 0; const olds = [];
    const play = (k, t0 = ac.currentTime + .06) => {
      if (cur?.k === k || !TR[k]) return; const t = ac.currentTime;
      if (cur) { cur.g.gain.cancelScheduledValues(t); cur.g.gain.setValueAtTime(cur.g.gain.value, t); cur.g.gain.linearRampToValueAtTime(0, t + 1.4); const o = cur; setTimeout(() => o.g.disconnect(), 6500); }
      const g = G(.0001, duck), boss = /B$|raid/.test(k); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(boss ? .85 : ({ title: 1.7, dawn: 1.7, crown: 1.1, hall: 1.8 }[k] || 2.3), t + (boss ? .15 : 1.6)); const h = G(hot && !boss ? .42 : 0, g);
      cur = { k, g, h, i: I(g), hi: I(h), n: 0, t: t0 };
    };
    const heat = v => { if (!cur || v === hot) return; hot = v; cur.h.gain.setTargetAtTime(Math.min(1, v) * .42, ac.currentTime, v ? .25 : 1.3); };
    const pump = (until = ac.currentTime + .7) => { if (!cur) return; const T = TR[cur.k], q = 60 / T.bpm / 4, L = T.len || 16; if (cur.t < ac.currentTime + .01) { const k = Math.ceil((ac.currentTime + .03 - cur.t) / q); cur.n += k; cur.t += k * q; } while (cur.t < until) { const b = cur.n / L | 0, s = cur.n % L, c = T.ch[b % T.ch.length]; T.play(cur.i, b, s, cur.t, q, c, hot > 1); if (!/B$|raid/.test(cur.k) && (cur.h.gain.value > .02 || hot)) fight(cur.hi, b, s, cur.t, q, c); cur.n++; cur.t += q; } };

    /* ---- action sounds: each is a stack of a low thump, a crack and a tail ---- */
    const F = G(1, fx), Fw = G(1, fx); Fw.connect(wetF); let sdT = -9; const sd = (a, d) => { const t = ac.currentTime, big = a < .35; if (t - sdT < (big ? .6 : 2.2)) return; sdT = t; const g = duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(big ? .6 : .86, t, .05); g.setTargetAtTime(1, t + .16, Math.max(.2, d * .45)); };
    const thump = (t, g, f = 150, d = .28) => { osc('sine', f, t, .002, d, g, F, { f2: f * .28, ft: d * .7 }); osc('triangle', f * 1.7, t, .001, d * .4, g * .55, F, { f2: f * .5 }); };
    const crack = (t, g, f = 2400) => { noise(t, .001, .05, g, 'highpass', f, 0, .8, F); noise(t, .001, .11, g * .9, 'bandpass', f * .5, f * .2, 1.1, F); };
    const crunch = (t, g, n = 5, gap = .028) => { for (let i = 0; i < n; i++) noise(t + i * gap * rnd(.7, 1.3), .001, rnd(.015, .04), g * rnd(.6, 1), 'bandpass', rnd(700, 3200), 0, 2.4, F); };
    const growl = (t, d, g, f, f2, to = Fw) => { const v = filt('bandpass', 480, 1.4, to), w = filt('lowpass', 900, 1, to); for (const c of [0, 13, -17]) { osc('sawtooth', f, t, d * .15, d * .85, g, v, { f2, det: c, vib: 160, vr: rnd(24, 34) }); } osc('square', f * .5, t, d * .1, d * .8, g * .5, w, { f2: f2 * .5, vib: 120, vr: 27 }); noise(t, d * .2, d * .7, g * .4, 'bandpass', 700, 300, .9, to); };
    const X = {
      claw(t) { noise(t, .02, .13, .5, 'bandpass', rnd(900, 1300), 3800, 1.3, F); noise(t + .02, .01, .08, .22, 'highpass', 5200, 0, .8, F); osc('sawtooth', 210, t, .01, .09, .1, F, { f2: 90 }); },
      claw3(t) { X.claw(t); growl(t, .28, .28, 120, 70, F); noise(t, .03, .22, .55, 'bandpass', 500, 2600, 1, F); },
      hit(t) { thump(t, .85, rnd(150, 185), .2); crack(t, .5, rnd(2000, 2900)); crunch(t + .012, .4, 3); },
      crit(t) { thump(t, 1.1, 130, .42); crack(t, .8, 2800); crunch(t + .01, .65, 7); osc('sawtooth', 620, t, .002, .16, .16, Fw, { f2: 140 }); sd(.55, .35); },
      die(t) { growl(t, .55, .22, 190, 55); crunch(t + .08, .45, 9, .04); thump(t + .12, .6, 110, .3); },
      hurt(t) { thump(t, 1.1, 115, .34); crack(t, .5, 1500); growl(t + .02, .34, .5, 210, 110, F); sd(.45, .5); },
      dash(t) { noise(t, .03, .2, .6, 'bandpass', 420, 2700, .9, F); noise(t, .01, .24, .35, 'lowpass', 900, 200, .7, F); osc('sine', 90, t, .01, .16, .4, F, { f2: 45 }); },
      step(t) { noise(t, .002, .045, .13, 'lowpass', rnd(480, 760), 220, .8, F); osc('sine', rnd(85, 105), t, .002, .05, .13, F, { f2: 55 }); },
      eat(t) { for (let i = 0; i < 4; i++) { crunch(t + i * .12, .6, 5, .02); thump(t + i * .12, .4, 120, .1); } growl(t, .5, .28, 95, 70, F); osc('sine', 180, t + .42, .02, .2, .4, F, { f2: 60 }); osc('triangle', hz(57), t + .48, .02, .6, .12, Fw); osc('triangle', hz(64), t + .56, .02, .7, .12, Fw); },
      howl(t) { const v = filt('bandpass', 760, .9, Fw); for (const [c, g] of [[0, .55], [8, .35], [1200, .12]]) { const s = ac.createOscillator(), a = ac.createGain(), l = ac.createOscillator(), lg = G(16, s.detune); l.frequency.value = 5.4; l.connect(lg); s.type = c > 99 ? 'sine' : 'sawtooth'; s.detune.value = c; s.frequency.setValueAtTime(230, t); s.frequency.exponentialRampToValueAtTime(520, t + .22); s.frequency.setValueAtTime(520, t + .7); s.frequency.exponentialRampToValueAtTime(330, t + 1.25); env(a.gain, t, .08, 1.3, g); s.connect(a); a.connect(v); for (const q of [s, l]) { q.start(t); q.stop(t + 1.5); } } thump(t + .04, 1.3, 95, .8); noise(t + .03, .02, .8, .7, 'lowpass', 1600, 120, .7, Fw); sd(.25, 1.3); },
      grasp(t) { noise(t, .06, .75, .9, 'lowpass', 260, 90, 1, Fw); for (let i = 0; i < 7; i++) crack(t + i * .05 * rnd(.7, 1.3), .32, rnd(900, 2000)); thump(t + .05, 1.1, 85, .6); growl(t, .7, .22, 60, 100); sd(.5, .7); },
      boom(t) { thump(t, 1.2, 105, .6); noise(t, .004, .5, .7, 'lowpass', 1800, 110, .7, Fw); crunch(t + .03, .35, 6, .05); sd(.6, .4); },
      crash(t) { X.boom(t); for (let i = 0; i < 12; i++) crack(t + .03 + i * .055 * rnd(.6, 1.4), .4 * (1 - i / 14), rnd(800, 2600)); },
      bell(t) { for (const [r, g, d] of [[.5, .5, 4], [1, .6, 3.4], [1.19, .4, 2.4], [1.5, .25, 2], [2, .35, 1.7], [2.74, .2, 1], [5.4, .1, .4]]) osc('sine', 262 * r, t, .003, d, g * .55, Fw); crack(t, .4, 3000); thump(t, .8, 110, .5); },
      shoot(t) { osc('sine', 880, t, .005, .28, .22, Fw, { f2: 260 }); noise(t, .01, .2, .25, 'bandpass', 2400, 700, 3, Fw); },
      arrow(t) { osc('triangle', 240, t, .001, .12, .3, F, { f2: 120 }); noise(t, .004, .12, .25, 'bandpass', 3200, 1200, 1.6, F); },
      warn(t, k) { ({ husk: () => growl(t, .4, .3, 130, 175), crawl: () => { for (let i = 0; i < 7; i++) noise(t + i * .045, .001, .02, .3, 'bandpass', 3000 + i * 180, 0, 5, F); osc('sawtooth', 700, t, .05, .3, .05, F, { f2: 1200 }); }, wisp: () => osc('sine', 420, t, .3, .35, .16, Fw, { f2: 900, vib: 40 }), guard: () => { osc('square', 1240, t, .002, .5, .05, Fw); osc('square', 1870, t, .002, .3, .035, Fw); noise(t, .02, .14, .25, 'bandpass', 3800, 2400, 4, F); } }[k] || X.ui)(t); },
      roar(t, k) { const f = { mire: 95, bell: 70, king: 125 }[k] || 100; growl(t, 1.5, .75, f, f * 1.5); growl(t + .15, 1.5, .5, f * 1.5, f * .8); noise(t, .2, 1.4, .5, 'bandpass', 900, 260, .7, Fw); thump(t, 1.2, 80, .9); if (k === 'bell') X.bell(t); sd(.3, 1.6); },
      ignite(t) { noise(t, .03, .5, .8, 'bandpass', 500, 1900, .8, Fw); thump(t, .35, 95, .5); },
      flame(t) { noise(t, .05, .34, .42, 'bandpass', rnd(700, 1000), rnd(420, 560), .6, Fw); noise(t + .02, .02, .2, .16, 'highpass', 2600, 0, .5, F); },
      bossdie(t) { X.roar(t, 'king'); X.crash(t + .3); X.boom(t + .75); },
      level(t) { [62, 65, 69, 74, 77].forEach((n, i) => { osc('triangle', hz(n), t + i * .075, .005, 1.1, .2, Fw); osc('sine', hz(n + 12), t + i * .075, .005, .8, .1, Fw); }); thump(t, .6, 95, .5); },
      coin(t) { [88, 93].forEach((n, i) => osc('triangle', hz(n), t + i * .06, .003, .28, .16, Fw)); },
      drink(t) { [0, .11, .22].forEach((d, i) => osc('sine', 210 + i * 70, t + d, .01, .12, .3, F)); [74, 78, 81].forEach((n, i) => osc('triangle', hz(n), t + .34 + i * .07, .005, .7, .15, Fw)); },
      chest(t) { noise(t, .05, .25, .3, 'bandpass', 500, 900, 5, F);[69, 74, 81].forEach((n, i) => osc('triangle', hz(n), t + .2 + i * .09, .005, .9, .18, Fw)); },
      name(t) { X.howl(t);[50, 57, 62, 66, 69].forEach(n => osc('sawtooth', hz(n), t + .5, .4, 2.4, .05, filt('lowpass', 1400, .8, Fw))); },
      talk(t, w) { const f = { wren: 330, pim: 430, maud: 230, corvin: 150, oda: 195, tam: 175, you: 88, mire: 120, bell: 74, king: 105, sys: 620 }[w] || 220, r = rnd(.92, 1.1), low = f < 130; if (w === 'sys') return osc('sine', f * r, t, .002, .03, .035, F); osc(low ? 'sawtooth' : 'triangle', f * r, t, .008, .055, low ? .1 : .085, low ? filt('lowpass', 900, 1, F) : F, { f2: f * r * .88 }); },
      ui(t) { osc('triangle', 520, t, .002, .06, .12, F, { f2: 360 }); },
      note(t, [n, d]) { osc('triangle', hz(n), t, .004, d, .24, Fw); osc('sine', hz(n + 12), t, .003, d * .6, .09, Fw); osc('sine', hz(n), t, .004, d * .8, .12, F); },
      gust(t) { noise(t, 2, 3, .07, 'bandpass', rnd(250, 420), rnd(300, 700), 1.2, Fw); },
      fire(t) { noise(t, .001, rnd(.01, .03), rnd(.04, .14), 'bandpass', rnd(900, 3400), 0, 2, F); }
    };
    for (const [n, k] of Object.entries({ claw: 2, claw3: 1.6, dash: 1.8, shoot: 2.4, arrow: 2.4, step: 1.7, talk: 2.2, ui: 2.4, chest: 1.8, gust: 3, hit: 1.25, warn: 1.8, die: 1.2, eat: 1.4 })) { const f = X[n]; X[n] = (t, d) => { const o = loud; loud = o * k; f(t, d); loud = o; }; }
    return { ac, play, heat, pump, X, mus, fx, TR, master, sd };
  }

  let E = null, timer = 0, want = 'title', wantHeat = 0, heatT = 0; const recent = [], BIG = new Set(['hurt', 'roar', 'level', 'bossdie', 'howl', 'name', 'chest', 'note', 'bell', 'ui', 'talk', 'drink']), GAP = { talk: .055, hit: .07, crit: .11, die: .09, boom: .11, crash: .12, warn: .09, shoot: .06, arrow: .06, step: .05, claw: .05, coin: .05 }; const v = { music: .8, sound: 1 }, lastT = {}; let hush = 0;
  try { Object.assign(v, JSON.parse(localStorage.getItem('hollowhound-vol')) || {}); } catch { }
  /* ---- a sound is built from dozens of small parts, far too much work to repeat in a big fight.
     So each one is made a few times in the background, kept as a recording, and replayed ---- */
  const KEEP = { claw: 3, claw3: 2, hit: 4, crit: 3, die: 3, hurt: 2, dash: 2, step: 4, eat: 2, grasp: 1, boom: 2, crash: 1, shoot: 2, arrow: 2, warn: 1, ignite: 1, flame: 2, coin: 1, drink: 1, chest: 1, howl: 1, roar: 1, bell: 1, ui: 1, bossdie: 1, level: 1 }, DUCK = { crit: [.55, .35], hurt: [.45, .5], howl: [.25, 1.3], grasp: [.5, .7], boom: [.6, .4], crash: [.6, .4], roar: [.3, 1.6], bossdie: [.3, 1.6] };
  const rec = {}, line = []; let busy = 0, on9 = 0;
  const bake = () => { if (busy || !line.length || !E) return; const [key, k, d] = line.shift(), sr = E.ac.sampleRate, OA = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OA) return; busy = 1;
    const done = () => { busy = 0; }; try { const o = new OA(2, sr * (/^(howl|roar|bell|bossdie|level|crash|grasp|boom|die|chest)$/.test(k) ? 4.5 : 2) | 0, sr), q = engine(o, 1); q.X[k](.004, d); const f = b => { let n = 0; const c = [b.getChannelData(0), b.getChannelData(1)]; for (let i = b.length - 1; i > 0; i -= 64) if (Math.abs(c[0][i]) > .0012 || Math.abs(c[1][i]) > .0012) { n = Math.min(b.length, i + 900); break; } if (n && E) { const s = E.ac.createBuffer(2, n, sr); for (let i = 0; i < 2; i++) { const a = c[i].subarray(0, n); for (let j = Math.max(0, n - 800); j < n; j++) a[j] *= (n - j) / 800; s.copyToChannel(a, i); } (rec[key] ??= []).push(s); } done(); }; o.oncomplete = e => f(e.renderedBuffer); const pr = o.startRendering(); pr?.catch?.(done); } catch { done(); } };
  const replay = (key, k, t) => { const l = rec[key]; if (on9 > 16 && !BIG.has(k)) return; const s = E.ac.createBufferSource(); s.buffer = l[Math.random() * l.length | 0]; s.playbackRate.value = BIG.has(k) ? 1 : rnd(.94, 1.07); s.connect(E.fx9); on9++; s.onended = () => { on9--; s.disconnect(); }; s.start(t); if (DUCK[k]) E.sd(...DUCK[k]); };
  const apply = () => { if (!E) return; E.mus.gain.value = v.music * 1.15; E.fx.gain.value = v.sound * .85; E.fx9.gain.value = v.sound * .88; };
  return {
    start() { try { if (!E) { E = engine(new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'balanced' })); E.fx9 = E.ac.createGain(); { const l = E.ac.createDynamicsCompressor(); l.threshold.value = -7; l.knee.value = 6; l.ratio.value = 9; l.attack.value = .002; l.release.value = .12; E.fx9.connect(l); l.connect(E.ac.destination); } for (const k in KEEP) for (let i = 0; i < KEEP[k]; i++) if (!/^(roar|warn)$/.test(k)) line.push([k, k]); line.sort((a, b) => (/^(hit|die|claw|crit|hurt|step)/.test(b[0]) ? 1 : 0) - (/^(hit|die|claw|crit|hurt|step)/.test(a[0]) ? 1 : 0)); apply(); E.play(want); timer = setInterval(() => { if (E.ac.state === 'running') { E.pump(); bake(); } else if (!hush && !document.hidden) E.ac.resume().catch(() => { }); }, 90); } if (E.ac.state !== 'running') E.ac.resume(); } catch { E = null; } },
    sleep() { hush = 1; E?.ac.suspend(); },
    music(k) { want = k; E?.play(k); }, heat(h) { const n = Date.now(); if (h >= wantHeat) heatT = n; else if (n - heatT < 4500) return; if (h !== wantHeat) { wantHeat = h; E?.heat(h); } },
    sfx(k, d) { if (!E || E.ac.state !== 'running' || !v.sound || !E.X[k]) return; const t = E.ac.currentTime; if (t - (lastT[k] ?? -1) < (GAP[k] || .035)) return; while (recent.length && t - recent[0] > .16) recent.shift(); if (recent.length > 4 && !BIG.has(k)) return; recent.push(t); lastT[k] = t; const key = d === undefined || k === 'hit' ? k : typeof d === 'string' ? k + ':' + d : ''; if (KEEP[k] && key) { if (rec[key]?.length) return replay(key, k, t + .002); if (!line.some(q => q[0] === key)) for (let i = 0; i < KEEP[k]; i++) line.push([key, k, d]); } E.X[k](t + .002, d); },
    recs: () => [Object.keys(rec).length, line.length, on9],
    hush() { hush = 1; if (E && E.ac.state === 'running') E.ac.suspend(); }, wake() { hush = 0; if (E && E.ac.state === 'suspended') E.ac.resume(); },
    vol(k, x) { if (x === undefined) return v[k]; v[k] = x; apply(); try { localStorage.setItem('hollowhound-vol', JSON.stringify(v)); } catch { } },
    engine
  };
})();
