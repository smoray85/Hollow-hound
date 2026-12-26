// Wandering giants, one for every world, plus the models for packs and surprise events.
window.WILD = {
  G: ['Grandmother Thaw', 'The Dune That Walks', 'Old Sporeback', 'Cinderjaw', 'The Barnacled Aunt', 'Clank the Unwound', 'The Last Clown Standing', 'Ossuary', 'Thunder Without a Cloud', 'The Hollow Choir', 'Saint of Splinters', 'The Unread', 'What Was Left Over',
    'Bramble Mother', 'The Leaning Colossus', 'Gulp', 'Moonstepper', 'The Long Shadow', 'Rustbelly', 'The Patient One', 'Nettlecrown', 'The Drowned Bull', 'Hush', 'Two Hills', 'The Coal Widow', 'Lantern Eater', 'The Tax Collector', 'Snoring Mountain', 'The Wrong Horse', 'Old Tangle',
    'Kettle Drum', 'The Upstairs Neighbor', 'Marrow Oak', 'The Slow Wolf', 'Grief, in a Coat', 'The Bell Swallower', 'Mudmoon', 'The Uninvited', 'Seven Winters', 'The Stitched Hill', 'The Yawning Dark', 'Father Antler', 'The First Beast'],
  // name, how it reads the first time, colour
  W: {
    storm: ['Thunderstorm', 'Lightning marks the ground, then hits. It hurts beasts too, so lead them into it', '#ffe45a'],
    blizzard: ['Blizzard', 'The wind shoves you around, and standing still will freeze you. Keep moving', '#dff4ff'],
    blood: ['Blood Moon', 'Every beast hits harder. Everything you defeat pays double', '#ff5a4a'],
    dust: ['Dust storm', 'Beasts can barely see. Get close and your first hit lands much harder', '#e8b870'],
  },
  COLD: ['snow', 'aurora', 'glacier', 'ice'], DRY: ['sand', 'ember', 'bone', 'salt', 'canyon', 'rust', 'ash'],
};
window.Wilds = Mod => {
  if (!Mod?.kit) return; const { THREE, paint, bake, J, cone, box, cyl, ball } = Mod.kit, HP = Math.PI / 2, torus = (r, t, a = 6, b = 18, c = Math.PI * 2) => new THREE.TorusGeometry(r, t, a, b, c), N = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * Math.PI * 2)), W = '#6b4a2c', W2 = '#8a6238', I = '#4a4a52', C = '#cdbb98', G = '#d8a848';
  const wheel = (x, z) => [[torus(12, 1.8, 6, 22), W2, [x, 12, z]], [cyl(3, 3, 5, 10), I, [x, 12, z], [HP, 0, 0]], ...N(6, (i, a) => [box(1.6, 22, 1.6), W, [x, 12, z], [0, 0, a / 2]])];
  const M = {
    cart: m => bake([[box(76, 5, 34), W, [0, 17, 0]], ...[-1, 1].flatMap(q => [[box(76, 11, 2.4), W2, [0, 25, q * 17]], [box(76, 1.6, 3.2), I, [0, 30, q * 17]], ...wheel(-24, q * 20), ...wheel(24, q * 20)]), [box(2.4, 11, 34), W2, [-37, 25, 0]], [box(2.4, 11, 34), W2, [37, 25, 0]], ...N(5, i => [torus(17.6, 1.5, 5, 16, Math.PI), i % 2 ? '#a8966e' : '#8a7a58', [-32 + i * 16, 31, 0], [0, HP, 0]]), [new THREE.CylinderGeometry(17, 17, 66, 20, 1, true, -HP, Math.PI), C, [0, 31, 0], [0, 0, HP]], [cyl(1.6, 1.6, 44, 8), W, [56, 16, 8], [0, 0, HP - .12]], [cyl(1.6, 1.6, 44, 8), W, [56, 16, -8], [0, 0, HP - .12]], [box(14, 12, 13), '#7a3a30', [-22, 26, 6]], [ball(7, 10, 8), '#b89058', [22, 27, -4]], [ball(6, 10, 8), '#a07a48', [30, 26, 7]], [cyl(5, 6, 12, 12), '#8a5a34', [8, 26, 8]], [box(5, 7, 5), '#ffcf6a', [38, 34, 12]]], m),
    curse: m => bake([[box(38, 18, 25), '#2a1c30', [0, 9, 0]], [cyl(12.5, 12.5, 38, 14), '#38243e', [0, 18, 0], [0, 0, HP]], ...[-13, 13].flatMap(x => [[box(4, 27, 27), '#8a6ac0', [x, 14, 0]]]), [box(8, 9, 4), '#e8d8ff', [0, 17, 13]], [ball(2, 8, 6), '#1a1020', [0, 17, 15.4]], ...N(7, i => [torus(3.6, 1.1, 5, 10), '#5a5468', [-18 + i * 6, 20 - Math.abs(i - 3) * 1.6, 14], [0, i % 2 ? HP : 0, .5]]), ...N(7, i => [torus(3.6, 1.1, 5, 10), '#5a5468', [-18 + i * 6, 29, -6 + i * 2], [i % 2 ? HP : 0, 0, .5]]), ...[-1, 1].flatMap(q => [[cone(3, 13, 6), '#e0d4c0', [q * 17, 31, 0], [0, 0, -q * .5]], [cone(1.6, 9, 5), '#e0d4c0', [q * 21, 5, 11], [HP, 0, 0]]])], m),
    star: m => bake([[ball(9, 14, 10), '#fff6c8', [0, 14, 0]], ...N(5, (i, a) => [cone(5.4, 17, 4), '#ffe89a', [Math.sin(a) * 13, 14 + Math.cos(a) * 13, 0], [0, 0, -a], [1, 1, .55]]), ...N(9, (i, a) => [box(8, 6, 7), i % 2 ? '#5a4a58' : '#443646', [Math.cos(a) * 25, 1, Math.sin(a) * 25], [a, a, .4]])], m),
    bow: m => bake([[torus(15, 1.5, 6, 18, Math.PI), W2, [0, 24, 0], [0, 0, -HP]], [box(.7, 30, .7), '#e8e0cc', [0, 24, 0]], [cyl(.8, .8, 26, 6), '#d8c8a0', [6, 24, 0], [0, 0, HP]], [cone(2.4, 6, 5), '#d0d8e0', [21, 24, 0], [0, 0, -HP]]], m),
    staff: m => bake([[cyl(1.5, 1.9, 46, 8), W, [0, 23, 0]], [torus(6.4, 1.4, 6, 16), G, [0, 50, 0]], [ball(4.2, 12, 9), '#a8ffb0', [0, 50, 0]], ...[-1, 1].map(q => [cone(1.8, 8, 5), G, [q * 7, 55, 0], [0, 0, -q * .5]])], m),
    shield: m => bake([[box(36, 44, 5), W, [0, 26, 0]], ...N(5, i => [box(1, 44, 6), '#4a3220', [(i - 2) * 7.4, 26, 0]]), ...[-15, 15].map(y => [box(38, 4, 7), I, [0, 26 + y, 0]]), [ball(7, 12, 9), I, [0, 26, 2.6], [0, 0, 0], [1, 1, .6]], [cone(2.6, 13, 6), '#c8ccd4', [0, 26, 11], [HP, 0, 0]], ...[-1, 1].flatMap(q => [-1, 1].map(w => [cone(2, 9, 5), '#c8ccd4', [q * 14, 26 + w * 15, 7], [HP, 0, 0]]))], m),
  };
  for (const k in M) Mod.K['w:' + k] = { w: 180, h: 150, k: 1, make() { const m = paint(), b = M[k](m), g = J(b); if (k === 'shield') b.rotation.y = HP; return { g, mat: m, mats: [m], upd(o, t) { if (k === 'star') { b.rotation.y = t * 1.4; b.position.y = 3 + Math.sin(t * 2.4) * 3; } if (k === 'curse') b.rotation.z = o.shut ? 0 : Math.sin(t * 23) * .025 * Math.max(0, Math.sin(t * 1.7)); } }; } };
};
