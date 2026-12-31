// The first screen in the new graphics: your own hound on a lake shore, under a huge moon, mirrored in black water.
// Low keeps the painted picture. This one fades in over it once it is ready.
window.Title3 = (V3, Mod, H) => {
  if (!V3 || !Mod?.ok || !window.GFX) return null; const { hash, lerp, cl, glowS } = H, sin = Math.sin, cos = Math.cos, T = 40, { THREE, bake, box, cone } = Mod.kit;
  const HX = 800, HZ = 902, CZ = 1296, sea = x => 936 + sin(x * .021 + 1) * 9 + sin(x * .057) * 5 + Math.abs(x - HX) * .06;
  V3.LOOK.title = { fog: '#2c3350', top: '#050914', near: 240, far: 2500, amb: .4, moon: .82, star: .55, tree: 'dead', grass: ['#26323c', '#6a7a80'] };
  // the open lane to the moon runs away from the water; everything beside it is forest
  const sd = (x, y) => { if (y > 880) return 40 - Math.max(0, Math.abs(x - HX) - 170) * .5; const half = 74 + Math.max(0, 860 - y) * .2; return half - Math.abs(x - HX - (860 - y) * .03); };
  let ground = null, on = 0, fade = 0, wait = 0, dead = 0, slow = 0, age = 0, sharp = 0, odd = 0, last = 1, at = ''; const SH = [1.5, 1.15, .9, .72]; const O = { title: 1 };
  const soil = () => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#39424a'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 1500; i++) { x.globalAlpha = .1 + hash(i, 3) * .22; x.fillStyle = ['#4e5c5e', '#22282f', '#5e6a60', '#2c3038'][i % 4]; x.beginPath(); x.ellipse(hash(i, 1) * 512, hash(i, 2) * 512, 3 + hash(i, 4) * 16, 2 + hash(i, 5) * 9, hash(i, 6) * 3, 0, 7); x.fill(); } return c; };
  const A = { w: 40, h: 40, lo: '#232a32', d: '#5a6468', g2: '#363e46', rects: [], pool: [], haz: [], house: [], chest: [], solids: [], sea, deco: [['post', 17.35, 21.9, .5, 1.05], ['post', 22.3, 18.2, 2.6, 1], ['grave', 21.75, 22.1, -.25, 1.05], ['cross', 22.55, 21.2, .2, 1], ['grave', 18.3, 19.6, .3, 1], ['stone4', 21.9, 17, .4, 1], ['candles', 21.55, 22.95, 0, .55], ['shroom', 17.5, 20.4, 0, .8], ['reeds', 17.2, 23.3, 0, .8], ['reeds', 22.9, 23.4, 1, .8]] };
  // a castle far off, with somebody still awake in it
  const keep = () => { const L = [], G = [], W = (x, y, z, w, h) => G.push([box(w, h, 2), '#ffb45a', [x, y, z]]), t = (x, z, w, h, s) => { L.push([box(w, h, w), '#2c3244', [x, h / 2, z]]); if (s) L.push([cone(w * .82, s, 5), '#1e2333', [x, h + s / 2, z]]); }; t(0, 0, 62, 240, 120); t(-66, 10, 40, 160, 84); t(62, 6, 36, 186, 92); t(-118, 0, 30, 104, 60); t(116, 0, 40, 92, 0); L.push([box(280, 66, 40), '#2c3244', [0, 33, 0]]); for (let i = 0; i < 12; i++) L.push([box(13, 20, 42), '#2c3244', [-132 + i * 24, 74, 0]]); for (const [a, b] of [[0, 196], [8, 150], [-10, 112], [-66, 128], [-60, 92], [62, 150], [66, 104], [-118, 84], [30, 46], [-34, 44], [112, 66]]) W(a, b, a === 0 || a === 8 || a === -10 ? 32 : 32, 7, 13); const a = bake(L, null).geometry, g = bake(G, null).geometry, c = g.attributes.color.array; for (let i = 0; i < c.length; i++) c[i] *= 1.35; const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const u = a.attributes[k].array, w = g.attributes[k].array, r = new Float32Array(u.length + w.length); r.set(u); r.set(w, u.length); o.setAttribute(k, new THREE.BufferAttribute(r, 3)); } return o; };
  const enter = () => { ground ||= soil(); V3.build('title', { A, ground, gates: [], sd, lit: [.8, .74, .68] }); V3.extra(keep(), 1040, -40, -560, 1.25); on = 1; };
  const leave = () => { on = 0; fade = 0; wait = 0; age = 0; at = ''; last = 1; };
  const draw = (X, W, Hh, dt, t, hero, look, grow, season, raw, direct, down) => {
    if (!GFX.lv || dead) { if (on) leave(); return 0; } wait += dt; if (wait < .35) return 0;
    // a phone that struggles gets the same scene with fewer dots, then every other frame. The setting itself is what decides 3D or painted
    if (fade >= 1) { age += Math.min(raw, .2); if (age > 5) { slow = slow * .97 + (raw > .04 ? .03 : 0); if (slow > .7) { slow = 0; age = 2; if (sharp < 3) { sharp++; at = ''; } else if (GFX.auto && raw > .09) { down(); return 0; } } } }
    odd ^= 1; if (fade >= 1 && sharp > 2 && odd && direct && !last) return 2; last = 0;
    try {
      if (!on || V3.v.at !== 'title') { enter(); V3.v.at = 'title'; at = ''; } { const k = W + 'x' + Hh; if (at !== k) { at = k; V3.resize(W, Hh, SH[sharp], sharp < 2 ? 1 : 0); } }
      const land = W > Hh * 1.05, asp = W / Hh, sway = sin(t * .13), k = land ? 1 : cl(.46 / asp, .72, 1.12), D = (CZ - HZ) * (land ? .86 : k > 1 ? k : 1), fov = land ? 34 : 54, half = Math.tan(fov * Math.PI / 360) * D * asp, sx = land ? -half * .36 : 0, z0 = HZ + D, y0 = land ? 30 : 31;
      const o = { t, x: HX, y: HZ, run: 0, ph: 0, atk: 0, form: 2, shake: 0, embers: 0, closed: () => 0, opened: () => 1, area: 'title', hide: 1, kind: '', cine: { fov, p: [HX + sx + sway * 13, y0 + sin(t * .21) * 1.6, z0], t: [HX + sx + sway * 4, land ? 44 : 27, HZ], m: [land ? .1 : .012, land ? .15 : .072, -1], r: land ? .115 : .158 } };
      V3.frame(o, dt); Mod.light([.74, .72, .8], [.26, .31, .46], [1.7, 1.35, 1]); Mod.begin(1);
      Mod.add(O, hero, { x: 0, yaw: .3 + sin(t * .17) * .05, form: 2, run: 0, ph: 0, gear: {}, look, grow }, t, dt); for (const [x, y, z, c, r] of Mod.stand(O, HX - (land ? 0 : 4), HZ)) V3.dot(x, y, z, r * 1.15, c, -1, .7);
      const Ls = [[HX - 30, 120, HZ + 130, 330, '#8fa4d0', .22], [HX + 40, 90, HZ - 110, 260, '#ffd2a0', .45]]; V3.setLights(Ls);
      // fireflies and embers low over the shore
      for (let i = 0; i < 34; i++) { const u = (t * (.03 + hash(i, 5) * .05) + hash(i, 6)) % 1, a = sin(u * 3.14), x = HX + (hash(i, 1) - .5) * 420 + sin(t * .6 + i) * 16, z = HZ - 170 + hash(i, 2) * 200, y = 5 + u * (60 + hash(i, 3) * 90); V3.dot(x, y, z, 2.2 + hash(i, 4) * 2.2, i % 3 ? '#ffb45a' : '#a8e0ff', -1, a * (.6 + .4 * sin(t * 3 + i * 2))); }
      // moonlit mist lying on the water and between the trees
      for (let i = 0; i < 16; i++) { const x = HX + ((hash(i, 11) * 900 + t * (5 + i % 4 * 2)) % 900) - 450, z = i % 2 ? HZ - 120 - hash(i, 12) * 260 : HZ + 40 + hash(i, 12) * 60; V3.dot(x, 12 + hash(i, 13) * 12, z, 70 + hash(i, 14) * 60, '#5a6484', -1, .055); }
      V3.render('title'); if (V3.bad()) { if (V3.plainSea()) return 0; dead = 1; GFX.lv = 0; GFX.save(); V3.setQ(0); return 0; } if (!Mod.ok) { dead = 1; return 0; }
      fade = Math.min(1, fade + Math.min(dt, .05) * 1.4); X.globalAlpha = fade;
      // the 3D picture lies right under this canvas, so opening a window to it is far cheaper than copying it across
      if (direct) { X.globalCompositeOperation = 'destination-out'; X.fillStyle = '#000'; X.fillRect(0, 0, W, Hh); X.globalCompositeOperation = 'source-over'; } else X.drawImage(Mod.canvas, 0, 0, Mod.canvas.width, Mod.canvas.height, 0, 0, W, Hh);
      // words stay readable over a bright sky
      const g = land ? X.createLinearGradient(0, 0, W * .52, 0) : X.createLinearGradient(0, 0, 0, Hh * .34); g.addColorStop(0, land ? '#04050bd8' : '#04050bc8'); g.addColorStop(1, '#04050b00'); X.fillStyle = g; X.fillRect(0, 0, land ? W * .52 : W, land ? Hh : Hh * .34); if (!land) { const b = X.createLinearGradient(0, Hh * .74, 0, Hh); b.addColorStop(0, '#04050b00'); b.addColorStop(1, '#04050bd0'); X.fillStyle = b; X.fillRect(0, Hh * .74, W, Hh * .26); } X.globalAlpha = 1;
      if (season && season !== 'hallow') TitleArt.air?.(X, W, Hh, t, season, fade); return fade >= 1 ? 2 : 1;
    } catch (e) { dead = 1; console.error(e); return 0; } };
  return { draw, leave, reset() { dead = 0; slow = 0; sharp = 0; at = ''; }, get sharp() { return sharp; }, get on() { return on; }, get dead() { return dead; } };
};
