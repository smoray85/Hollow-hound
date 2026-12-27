// Two powers, one moment: the moves you can only do together. Also what each pet learns when it grows up.
window.TEAM = (() => {
  const EL = { grasp: 'dark', puppet: 'dark', void: 'dark', howl: 'sound', frost: 'cold', tide: 'cold', ember: 'fire', storm: 'storm', clock: 'storm', sand: 'earth', spore: 'earth', bone: 'earth', crystal: 'light', paper: 'light' };
  const EN = { dark: 'Shadow', sound: 'Howl', cold: 'Ice', fire: 'Fire', storm: 'Storm', earth: 'Earth', light: 'Light' }, C = { dark: '#9a6ae8', sound: '#8fe0ff', cold: '#bfe8ff', fire: '#ff8a3a', storm: '#ffe45a', earth: '#c8a060', light: '#fff2c8' };
  // name, damage in claws, and what else: r root, s slow, f burn, b poison, k throw back, h heal you both
  const M = {
    'dark dark': ['Grave Embrace', 7, 'r'], 'dark sound': ['Requiem', 8, 'r'], 'cold dark': ['Black Ice', 7, 'sr'], 'dark fire': ['Hellmouth', 8, 'f'], 'dark storm': ['Thunder From Below', 9, ''], 'dark earth': ['Open Grave', 8, 'rb'], 'dark light': ['Eclipse', 10, ''],
    'sound sound': ['The Long Howl', 7, 'kh'], 'cold sound': ['Avalanche', 8, 'sk'], 'fire sound': ['Firestorm', 8, 'fk'], 'sound storm': ['Thunderclap', 9, 'k'], 'earth sound': ['Earthquake', 8, 'r'], 'light sound': ['Shatter', 9, 'b'],
    'cold cold': ['Deep Winter', 6, 'rs'], 'cold fire': ['Scalding Mist', 8, 'fh'], 'cold storm': ['Blizzard', 8, 's'], 'cold earth': ['The Flood', 7, 'kh'], 'cold light': ['Hall of Ice', 8, 'r'],
    'fire fire': ['Two Suns', 10, 'f'], 'fire storm': ['Burning Sky', 9, 'f'], 'earth fire': ['Eruption', 9, 'fk'], 'fire light': ['Dawnbreak', 8, 'fh'],
    'storm storm': ['The Sky Falls', 10, ''], 'earth storm': ['Dust Devil', 7, 'ks'], 'light storm': ['Prism', 9, ''],
    'earth earth': ['Landslide', 8, 'k'], 'earth light': ['Buried Star', 9, 'h'], 'light light': ['Twin Mirrors', 9, 'h'],
  };
  const key = (a, b) => [EL[a] || a, EL[b] || b].sort().join(' '), flag = k => 'tm_' + k.split(' ').map(q => q.slice(0, 2)).join('');
  // a pet's trick, learned at rank 4 and quicker at rank 8: [name, words, seconds]
  const T = { pounce: ['Pounce', 'leaps on an enemy, hits it four times as hard and pins it', 12], guard: ['Guard', 'takes the next hit for you', 18], fetch: ['Fetch', 'brings you potions and gear, and digs up silver', 10], rally: ['Rally', 'roars, and you strike in a frenzy for a while', 18], mend: ['Mend', 'heals you when you are badly hurt', 20], daze: ['Daze', 'stuns every enemy around it', 14] };
  const OF = { soot: 'fetch', croak: 'mend', clap: 'guard', wick: 'daze' }, OR = ['pounce', 'daze', 'mend', 'rally', 'guard', 'fetch'];
  const trick = (k, i) => OF[k] || OR[i % OR.length];
  return { EL, EN, C, M, key, flag, T, trick, GROW: ['Little', 'Grown', 'Fierce', 'Mighty', 'Ancient', 'Legendary'], AT: [1, 3, 6, 9, 20, 35], SAY: ['Help!', 'Over here!', 'Nice!', 'Wait for me', 'Let\'s go', 'Thank you'] };
})();
