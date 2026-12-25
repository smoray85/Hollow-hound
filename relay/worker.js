// The Hollow Hound relay. Two phones connect here instead of to each other, so neither one learns the other's address.
// It passes game messages between the two players in a room. It stores nothing and writes no logs.
import { DurableObject } from 'cloudflare:workers';

const HOME = 'https://hollowhound.invalid', CODE = /^[A-HJ-NP-Z]{5}$/, MAX = 64 * 1024, RATE = 60;

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/') return new Response('The Hollow Hound relay is on.', { headers: { 'content-type': 'text/plain' } });
    if (u.pathname !== '/room' || req.headers.get('Upgrade') !== 'websocket') return new Response('Not found', { status: 404 });
    if (req.headers.get('Origin') !== (env.ORIGIN || HOME)) return new Response('Not allowed', { status: 403 });
    const code = u.searchParams.get('code') || '', role = u.searchParams.get('as');
    if (!CODE.test(code) || role !== 'h' && role !== 'g') return new Response('Bad room', { status: 400 });
    // hand on only what the room needs, never the player's address or headers
    return env.ROOM.get(env.ROOM.idFromName(code)).fetch(new Request('https://room/?as=' + role, { headers: { Upgrade: 'websocket' } }));
  },
};

export class Room extends DurableObject {
  rate = new Map();
  find(role) { return this.ctx.getWebSockets(role).find(w => w.readyState === 1); }
  async fetch(req) {
    const role = new URL(req.url).searchParams.get('as'), [mine, ws] = Object.values(new WebSocketPair());
    const host = this.find('h'), guest = this.find('g');
    const no = role === 'h' ? host || guest ? '!taken' : '' : !host ? '!none' : guest ? '!full' : '';
    if (no) { ws.accept(); ws.send(no); ws.close(1000, no); return new Response(null, { status: 101, webSocket: mine }); }
    this.ctx.acceptWebSocket(ws, [role]);
    if (role === 'h') ws.send('!wait'); else { ws.send('!up'); host.send('!up'); }
    return new Response(null, { status: 101, webSocket: mine });
  }
  webSocketMessage(ws, m) {
    // game messages are small text objects. Anything else, or a flood, ends the connection
    if (typeof m !== 'string' || m.length > MAX || m[0] !== '{') return this.drop(ws);
    const now = Date.now(), r = this.rate.get(ws) || { t: now, n: 0 };
    if (now - r.t > 1000) { r.t = now; r.n = 0; }
    this.rate.set(ws, r); if (++r.n > RATE) return this.drop(ws);
    const to = this.find(this.ctx.getTags(ws)[0] === 'h' ? 'g' : 'h');
    if (to) try { to.send(m); } catch { }
  }
  drop(ws) { try { ws.close(1008, 'bad'); } catch { } this.left(ws); }
  left(ws) { this.rate.delete(ws); for (const w of this.ctx.getWebSockets()) if (w !== ws) try { w.send('!left'); w.close(1000, 'left'); } catch { } }
  webSocketClose(ws) { try { ws.close(1000); } catch { } this.left(ws); }
  webSocketError(ws) { this.left(ws); }
}
