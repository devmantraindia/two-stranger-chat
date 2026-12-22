# Two Stranger 💜

Two strangers, one chat. Anonymous random 1-to-1 text chat — no sign-up, messages are relayed live and never stored. 18+ only.

## How it works
- `index.html` — the chat page (host it anywhere static: GitHub Pages, Cloudflare Pages, Netlify, Vercel)
- `worker.js` — Cloudflare Worker + Durable Object that matches two strangers and relays messages over WebSocket
- `wrangler.toml` — Cloudflare config

## Deploy (free)
1. Create a free Cloudflare account.
2. Install Wrangler: `npm install -g wrangler`, then `wrangler login`.
3. In this folder run: `wrangler deploy`
4. Copy your Worker URL, e.g. `two-stranger-chat.<you>.workers.dev`.
5. In `index.html`, set `SERVER` to `wss://two-stranger-chat.<you>.workers.dev/ws`
   (or open the page with `?server=wss://...` to test).
6. Publish `index.html` on GitHub Pages: repo Settings → Pages → deploy from `main` branch.

## Safety
This is a minimal MVP. Before promoting it publicly, add report/block, rate limiting, a word filter, Terms of Use and a Privacy Policy, and enforce the 18+ rule.
