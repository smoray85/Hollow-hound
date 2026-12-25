// Two phones, one short code. The helper service only introduces them; after that they talk to each other directly.
window.LINK = (() => {
  const AB = 'ABCDEFGHJKMNPQRSTUVWXYZ', pick = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(v => AB[v % AB.length]).join(''); }, ID = c => 'hollowhound-room-' + c;
  const clean = t => String(t).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
  let lib = null; const load = () => lib ??= new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'peer.js'; s.onload = () => window.Peer ? ok() : no(); s.onerror = () => { lib = null; no(); }; document.head.append(s); });
  const conf = () => window.HHLINK || { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] } };
  // open('' , cb) starts a room, open(code, cb) joins one. cb gets: ('code', code) ('up') ('msg', data) ('down', why)
  const open = (join, cb) => {
    let peer = null, con = null, fast = null, dead = 0, up = 0, seen = performance.now(), tries = 0, tm = 0, hb = 0, code = join;
    const end = why => { if (dead) return; dead = 1; clearTimeout(tm); clearInterval(hb); removeEventListener('visibilitychange', wake); try { con?.close(); } catch { } setTimeout(() => { try { peer?.destroy(); } catch { } }, 300); cb('down', why); };
    const wake = () => { if (!dead && !up && !document.hidden && peer?.disconnected && !peer.destroyed) try { peer.reconnect(); } catch { } };
    const take = d => { seen = performance.now(); if (d && typeof d === 'object' && !d.hb) cb('msg', d); };
    const use = c => {
      con = c; c.on('data', take); c.on('close', () => end('left')); c.on('error', () => end('left'));
      const go = () => {
        if (up || dead) return; up = 1; clearTimeout(tm); seen = performance.now();
        try { fast = c.peerConnection.createDataChannel('f', { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 }); fast.onmessage = e => { try { take(JSON.parse(e.data)); } catch { } }; } catch { fast = null; }
        c.peerConnection.addEventListener('connectionstatechange', () => { if (c.peerConnection.connectionState === 'failed') end('left'); });
        hb = setInterval(() => { try { c.send({ hb: 1 }); } catch { } }, 1000); setTimeout(() => { try { peer.disconnect(); } catch { } }, 1500); cb('up');
      };
      c.open ? go() : c.on('open', go);
    };
    const begin = () => {
      if (dead) return; code = join || pick(5);
      peer = new Peer(join ? ID(pick(12)) : ID(code), { debug: 0, ...conf() });
      peer.on('open', () => { if (dead || up) return; if (!join) return cb('code', code); if (con) return; use(peer.connect(ID(join), { reliable: true, serialization: 'json' })); tm = setTimeout(() => up || end('nat'), 22000); });
      peer.on('connection', c => { if (join || con && (up || con.open)) { c.on('open', () => { try { c.send({ t: 'full' }); } catch { } setTimeout(() => c.close(), 400); }); return; } use(c); });
      peer.on('disconnected', () => { if (!dead && !up) setTimeout(wake, 1200); });
      peer.on('error', e => { if (dead || up) return; const k = e?.type; if (k === 'unavailable-id' && tries++ < 4) { try { peer.destroy(); } catch { } return begin(); } if (k === 'peer-unavailable') return end('none'); if (k === 'browser-incompatible') return end('old'); if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(k)) { if (!join && tries++ < 6) return void setTimeout(wake, 2000); end('net'); } });
    };
    addEventListener('visibilitychange', wake);
    load().then(begin, () => end('net')); if (join) tm = setTimeout(() => up || end('net'), 15000);
    return { say(o) { if (up && !dead) try { con.send(o); } catch { } }, quick(o) { if (!up || dead) return; const s = JSON.stringify(o); if (fast?.readyState === 'open') { if (fast.bufferedAmount < 40000) try { fast.send(s); } catch { } } else try { con.send(o); } catch { } }, age: () => (performance.now() - seen) / 1000, close: () => end('me'), get up() { return !!up && !dead; } };
  };
  return { open, clean };
})();
