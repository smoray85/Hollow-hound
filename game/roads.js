// Paths (who you grow into), myths (six weapons that hardly anyone finds) and The Endless Road.
window.ROADS = (() => {
  const pc = v => `${Math.round(v * 100)}%`;
  // node: [id, tier, name, max, effects for each rank, words for r ranks]
  const P = {
    sh: { n: 'Shadow', c: '#9a86ff', i: 'dash', d: 'Strike from behind, slip away, and never be where the claw lands.', T: [
      ['s1', 0, 'Quiet Paws', 3, { first: .15 }, r => `First hit on an unhurt enemy does ${pc(.15 * r)} more`], ['s2', 0, 'Thin Air', 3, { dodge: .03 }, r => `${pc(.03 * r)} of attacks miss you`], ['s3', 0, 'Deep Well', 3, { en: .8 }, r => `+${(.8 * r).toFixed(1)} shadow every second`],
      ['s4', 1, 'Backstab', 3, { back: .12 }, r => `+${pc(.12 * r)} damage from behind`], ['s5', 1, 'Long Step', 3, { dash: .08 }, r => `Dash comes back ${pc(.08 * r)} sooner`], ['s6', 1, 'Fine Edge', 3, { critd: .15 }, r => `Critical hits do ${pc(.15 * r)} more`],
      ['s7', 2, 'Gone Again', 3, { gone: .33 }, r => r > 2 ? 'Dash is ready the moment you defeat something' : `${pc(.33 * r)} chance that defeating something readies your dash`], ['s8', 2, 'Last Breath', 3, { exec: .03 }, r => `Enemies under ${pc(.03 * r)} health die at once`],
      ['s9', 3, 'Death Mark', 1, { mark: 1 }, () => 'Every fifth hit bursts for triple damage']] },
    fu: { n: 'Fury', c: '#ff7a4a', i: 'claw', d: 'Hit harder with every hit. Stopping is the only mistake.', T: [
      ['f1', 0, 'Heavy Paws', 3, { dmg: .04 }, r => `+${pc(.04 * r)} damage`], ['f2', 0, 'Red Thirst', 3, { leech: .01 }, r => `Hits heal you for ${pc(.01 * r)} of the damage`], ['f3', 0, 'Long Arms', 3, { reach: .05 }, r => `Claws reach ${pc(.05 * r)} farther`],
      ['f4', 1, 'Rage', 3, { rage: 1 }, r => `Every hit in a row adds 2% damage, up to ${10 * r}%`], ['f5', 1, 'Cornered', 3, { low: .15 }, r => `+${pc(.15 * r)} damage while under half health`], ['f6', 1, 'Wild Eyes', 3, { crit: .03 }, r => `+${pc(.03 * r)} critical chance`],
      ['f7', 2, 'Shockwave', 3, { nova: .3 }, r => `Every third claw bursts for ${pc(.3 * r)} damage around you`], ['f8', 2, 'Feed On It', 3, { kill: .015 }, r => `Every enemy you beat heals ${(1.5 * r).toFixed(1)}%`],
      ['f9', 3, 'Berserk', 1, { bers: 1 }, () => 'At full rage you attack in a frenzy and nothing can slow you']] },
    gu: { n: 'Guardian', c: '#7fd6a0', i: 'eat', d: 'Take the hit, keep standing, and make them sorry.', T: [
      ['g1', 0, 'Broad Back', 3, { hpp: .05 }, r => `+${pc(.05 * r)} health`], ['g2', 0, 'Old Scars', 3, { red: .025 }, r => `You take ${(2.5 * r).toFixed(1)}% less damage`], ['g3', 0, 'Thorns', 3, { thorn: .3 }, r => `Attackers take ${pc(.3 * r)} of your damage`],
      ['g4', 1, 'Ward', 3, { ward: 1 }, r => `A ward stops one hit every ${[16, 12, 8][r - 1]} seconds`], ['g5', 1, 'Slow Mending', 3, { regen: .0015 }, r => `You heal ${(.15 * r).toFixed(2)}% every second`], ['g6', 1, 'Deep Pockets', 3, { cap: 1 }, r => `Carry ${r} more potion${r > 1 ? 's' : ''}`],
      ['g7', 2, 'Payback', 3, { payb: .1 }, r => `+${pc(.1 * r)} damage for four seconds after you are hit`], ['g8', 2, 'Steady Heart', 3, { heart: .03 }, r => `Howl and Grasp heal ${pc(.03 * r)} of your health`],
      ['g9', 3, 'Unbreakable', 1, { unbr: 1 }, () => 'A deadly hit leaves you standing, once every 90 seconds']] },
  }, NEED = [0, 3, 7, 12];
  // myths: [id, slot, name, worn as, colour, effects, picture, how a ranged one flies, line, crowns before it is heard of, keeper, what it asks, how many, words]
  const M = [
    ['y_winter', 'claws', 'Winter\'s Last Word', 'winter', '#bfeaff', { dmg: .15, slow: 1, yw: 1 }, 'crystal', null, '', 3, 'The Frost That Waited', 'shield', 4, 'Break 4 shields'],
    ['y_dawn', 'claws', 'Daybreak', 'cinder', '#ffd86a', { dmg: .15, burn: 1, yd: 1 }, 'sun', null, '', 9, 'The Dawn Thief', 'wx', 12, 'Beat 12 beasts in bad weather'],
    ['y_finger', 'far', 'The Finger of the Sky', 'jar', '#ffe45a', { far: 1.2, ys: 1 }, 'jar', { cd: 1.3, v: 820, r: 420, k: 'zap', slow: 1 }, 'Calls lightning down on whatever it hits', 16, 'Whoever Holds the Sky', 'named', 3, 'Beat 3 beasts with names'],
    ['y_choir', 'claws', 'The Choir', 'bane', '#c8a8ff', { dmg: .12, crit: .08, yc: 1 }, 'needles', null, '', 23, 'The First Voice', 'giant', 1, 'Beat a giant'],
    ['y_needle', 'far', 'The Needle That Mends the Night', 'bow', '#9a8aff', { far: 1.5, crit: .1 }, 'bowS', { cd: 1, v: 700, r: 460, k: 'ghost', home: 1, pi: 99, back: 1 }, 'Hunts everything in reach, then comes home through them again', 30, 'The Seamstress', 'ev', 2, 'Win 2 surprise events'],
    ['y_hunger', 'claws', 'Never Full', 'leechfang', '#ff4a5a', { dmg: .1, leech: .02, yh: 1 }, 'axe', null, '', 38, 'The Empty Stomach', 'heal', 5, 'Beat 5 pack healers'],
  ];
  const FXT = { yw: () => 'Every third hit freezes everything around you', yd: () => 'Every third hit throws a blade of light', yc: () => 'Everything you defeat sends a ghost at the next enemy', yh: () => 'Everything you defeat adds 5% damage, up to 60%, until you stop hunting', ys: () => 'Lightning strikes whatever you shoot' };
  // the road: what the weather is like out there, and what waits at the end of a board
  const TW = { calm: ['Quiet', ''], storm: ['Thunderstorm', ''], blizzard: ['Blizzard', ''], blood: ['Blood Moon', 'Pays double'], dust: ['Dust storm', ''], pack: ['Packs', 'Shields, archers and healers'], many: ['Crowded', 'Half again as many beasts'], named: ['Names', 'Three beasts with names'] };
  const RW = { boon: ['Choose a strength', 'howl'], heal: ['Full health', 'eat'], pots: ['Two potions', 'chest'], silver: ['A purse of silver to keep', 'moon'], gear: ['Gear to keep', 'claw'] };
  return { P, NEED, M, FXT, TW, RW, pts: lv => lv < 10 ? 0 : Math.min(25, 1 + Math.floor((lv - 10) / 4)) };
})();
window.Roads = Mod => {
  if (!Mod?.kit) return; const { THREE, paint, bake, J, cone, box, cyl, ball } = Mod.kit, HP = Math.PI / 2, torus = (r, t, a = 6, b = 18, c = Math.PI * 2) => new THREE.TorusGeometry(r, t, a, b, c), N = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * Math.PI * 2)), G = '#d8a848', S = '#5a5664', S2 = '#746f80';
  Mod.K['w:myth'] = { w: 180, h: 150, k: 1, make() { const m = paint(), b = bake([[cyl(26, 31, 7, 9), S, [0, 3.5, 0]], [cyl(18, 23, 8, 9), S2, [0, 11, 0]], ...N(5, (i, a) => [box(7, 26 + (i % 2) * 12, 6), i % 2 ? S : S2, [Math.cos(a) * 36, 12, Math.sin(a) * 36], [.1, -a, .12]]), ...N(9, (i, a) => [box(2, 1.6, 5), G, [Math.cos(a) * 20, 15.6, Math.sin(a) * 20], [0, -a, 0]])], m), w = bake([[cone(4.4, 40, 4), '#fff2d0', [0, -8, 0], [Math.PI, 0, 0], [1, 1, .35]], [box(17, 3, 4), G, [0, 13, 0]], [cyl(1.7, 1.7, 13, 8), '#5a3a2a', [0, 20, 0]], [ball(3, 10, 8), G, [0, 27, 0]]], m), g = J(b, w); return { g, mat: m, mats: [m], upd(o, t) { w.position.y = 46 + Math.sin(t * 1.6) * 4; w.rotation.y = t * .9; } }; } };
  Mod.K['w:gate'] = { w: 220, h: 200, k: 1, make() { const m = paint(), b = bake([...[-1, 1].flatMap(q => [[box(13, 92, 13), S, [0, 46, q * 34]], [box(17, 8, 17), S2, [0, 4, q * 34]], [box(16, 6, 16), S2, [0, 92, q * 34]], [cone(6, 17, 5), G, [0, 104, q * 34]], ...N(3, i => [box(14, 3, 14), G, [0, 24 + i * 24, q * 34]])]), [torus(34, 6, 6, 18, Math.PI), S2, [0, 92, 0], [0, HP, 0]], [ball(7, 10, 8), G, [0, 128, 0]]], m), li = new THREE.Mesh(new THREE.PlaneGeometry(58, 112), new THREE.MeshBasicMaterial({ color: '#ffe0a0', transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); li.position.y = 58; li.rotation.y = HP; const g = J(b, li); return { g, mat: m, mats: [m], upd(o, t) { li.material.opacity = o.shut ? .06 : .5 + Math.sin(t * 3) * .14; li.material.color.set(o.shut ? '#5a6a9a' : '#ffe0a0'); } }; } };
};
