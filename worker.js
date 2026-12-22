// Two Stranger — Cloudflare Worker + Durable Object
// Random 1-to-1 anonymous text chat. Messages are relayed, never stored.
export class Matchmaker {
  constructor(state) {
    this.state = state;
    this.waiting = null; // one waiting WebSocket
    this.partners = new Map(); // ws -> ws
  }
  async fetch(request) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    this.join(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  join(ws) {
    if (this.waiting && this.waiting.readyState === 1) {
      const other = this.waiting;
      this.waiting = null;
      this.partners.set(ws, other);
      this.partners.set(other, ws);
      ws.send(JSON.stringify({ type: 'matched' }));
      other.send(JSON.stringify({ type: 'matched' }));
    } else {
      this.waiting = ws;
      ws.send(JSON.stringify({ type: 'waiting' }));
    }
    ws.addEventListener('message', (e) => {
      const partner = this.partners.get(ws);
      if (!partner) return;
      try {
        const m = JSON.parse(e.data);
        if (m.type === 'message' && typeof m.text === 'string') {
          partner.send(JSON.stringify({ type: 'message', text: m.text.slice(0, 1000) }));
        }
      } catch {}
    });
    const leave = () => {
      if (this.waiting === ws) this.waiting = null;
      const partner = this.partners.get(ws);
      if (partner) {
        this.partners.delete(ws);
        this.partners.delete(partner);
        try { partner.send(JSON.stringify({ type: 'partner-left' })); } catch {}
      }
    };
    ws.addEventListener('close', leave);
    ws.addEventListener('error', leave);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/ws') {
      if (request.headers.get('Upgrade') !== 'websocket') {
        return new Response('Expected websocket', { status: 426 });
      }
      const id = env.MATCHMAKER.idFromName('global');
      return env.MATCHMAKER.get(id).fetch(request);
    }
    return new Response('Two Stranger chat server is running. Connect to /ws', { status: 200 });
  }
};
