// Two phones, one short code. Both talk only to the relay, never to each other, so neither one learns the other's address.
window.LINK = (() => {
  const RELAY = 'wss://hollow-hound-relay.smoray85.workers.dev';
  const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ', pick = () => { const a = new Uint8Array(5); crypto.getRandomValues(a); return [...a].map(v => AB[v % AB.length]).join(''); };
  const clean = t => String(t).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
  // open('', cb) starts a room, open(code, cb) joins one. cb gets: ('code', code) ('up') ('msg', data) ('down', why)
  const open = (join, cb) => {
    let ws = null, dead = 0, up = 0, open1 = 0, seen = performance.now(), sent = 0, tries = 0, tm = 0, code = join || pick(), out = [], fl = 0;
    const end = why => { if (dead) return; dead = 1; clearTimeout(tm); clearInterval(hb); removeEventListener('visibilitychange', wake); const w = ws; if (up) flush(1); setTimeout(() => { try { w?.close(1000); } catch { } }, 200); cb('down', why); };
    const flush = f => { clearTimeout(fl); fl = 0; if (!out.length || dead && !f || ws?.readyState !== 1) return; try { ws.send(JSON.stringify({ m: out })); sent = performance.now(); } catch { } out = []; };
    const go = () => {
      if (dead || up) return; let w; try { w = ws = new WebSocket(`${window.HHLINK || RELAY}/room?code=${code}&as=${join ? 'g' : 'h'}`); } catch { return end('net'); }
      const slow = setTimeout(() => { if (ws === w && w.readyState === 0) w.close(); }, 9000);
      w.onmessage = e => {
        if (ws !== w || dead) return; const s = e.data; if (typeof s !== 'string') return; seen = performance.now();
        if (s[0] === '!') {
          if (s === '!wait') { open1 = 1; tries = 0; cb('code', code); }
          else if (s === '!up') { up = 1; clearTimeout(tm); tm = setTimeout(() => end('quiet'), 14000); cb('up'); }
          else if (s === '!left') end('left'); else if (s === '!none') end('none'); else if (s === '!full') end('full');
          else if (s === '!taken' && !open1) code = pick();
          return;
        }
        try { const d = JSON.parse(s); if (Array.isArray(d?.m)) for (const q of d.m.slice(0, 20)) if (!dead && q && typeof q === 'object') { clearTimeout(tm); cb('msg', q); } } catch { }
      };
      w.onclose = () => { clearTimeout(slow); if (ws !== w || dead) return; ws = null; if (up) return end('left'); if (++tries > (join ? 1 : 8)) return end('net'); tm = setTimeout(go, 1500); };
    };
    // Android may cut the line while you are in another app sending the code. Come back with the same room
    const wake = () => { if (!document.hidden && !dead && !up && !ws) { clearTimeout(tm); tries = 0; go(); } };
    const hb = setInterval(() => { if (up && performance.now() - sent > 2500) { out.push({ hb: 1 }); flush(); } }, 1000);
    addEventListener('visibilitychange', wake); go();
    return { say(o) { if (dead || !up) return; out.push(o); fl ||= setTimeout(flush, 0); }, quick(o) { if (dead || !up || ws?.bufferedAmount > 40000) return; out.push(o); flush(); }, age: () => (performance.now() - seen) / 1000, close: () => end('me'), get up() { return !!up && !dead; } };
  };
  return { open, clean };
})();
