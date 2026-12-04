// Znanje: AI server (Cloudflare Worker) za AI tutora.
// API ključ se čuva kao tajna ANTHROPIC_API_KEY na Cloudflare-u i nikad ne ide u stranicu.
//
// Postavljanje:
//   1. npm create cloudflare@latest znanje-ai   (izaberite "Hello World" Worker)
//   2. Zamenite src/index.js ovim fajlom.
//   3. npx wrangler secret put ANTHROPIC_API_KEY
//   4. U ALLOWED_ORIGINS upišite adresu sajta (npr. https://vas-nalog.github.io).
//   5. npx wrangler deploy  ->  dobijenu adresu upišite u AI_URL u index.html.

const ALLOWED_ORIGINS = ['https://VAS-NALOG.github.io'];
const LIMIT_PER_MINUTE = 20;   // zahteva po IP adresi u minuti
const MAX_PROMPT = 20000;      // najveća dužina zahteva u znakovima
const MAX_TOKENS = 600;        // najduži odgovor

const hits = new Map(); // jednostavno ograničenje po instanci; za ozbiljnu upotrebu: Durable Objects ili KV

function json(body, status, cors) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = ALLOWED_ORIGINS.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': allowed ? origin : ALLOWED_ORIGINS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || !allowed) return json({ error: 'forbidden' }, 403, cors);

    const ip = req.headers.get('CF-Connecting-IP') || 'nepoznato';
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
    if (recent.length >= LIMIT_PER_MINUTE) return json({ error: 'rate_limited' }, 429, cors);
    recent.push(now);
    hits.set(ip, recent);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad_request' }, 400, cors); }
    const prompt = String(body?.prompt || '').slice(0, MAX_PROMPT);
    if (!prompt) return json({ error: 'empty' }, 400, cors);

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: env.MODEL || 'claude-haiku-5-5',
        max_tokens: MAX_TOKENS,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!r.ok) return json({ error: 'upstream', status: r.status }, 502, cors);
    const data = await r.json();
    const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    return json({ text }, 200, cors);
  },
};
