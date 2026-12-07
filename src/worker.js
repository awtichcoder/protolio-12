// Cloudflare Worker: serves the portfolio from ./public and runs the visitor counter.
// GET  /api/visit -> current numbers
// POST /api/visit -> records one visit, then returns the numbers
// The counter is stored in the KV namespace bound as VISITS (see wrangler.jsonc).

const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // Asia/Saigon date

const json = (body, status = 200, cookies = []) => {
  const headers = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' });
  cookies.forEach(c => headers.append('Set-Cookie', c));
  return new Response(JSON.stringify(body), { status, headers });
};

async function read(kv) {
  const [u, t, d] = await Promise.all([kv.get('unique'), kv.get('total'), kv.get('day:' + today())]);
  return { unique: Number(u) || 0, total: Number(t) || 0, today: Number(d) || 0 };
}

async function visit(request, kv) {
  if (!kv) return json({ error: 'KV binding VISITS is missing' }, 503);
  if (request.method === 'GET') return json(await read(kv));
  if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);

  const cookie = request.headers.get('Cookie') || '';
  const d = today();
  const isNewVisitor = !/(?:^|;\s*)pak_v=1/.test(cookie);
  const isNewToday = !new RegExp('(?:^|;\\s*)pak_d=' + d).test(cookie);

  const c = await read(kv);
  c.total += 1;
  const writes = [kv.put('total', String(c.total))];
  if (isNewVisitor) { c.unique += 1; writes.push(kv.put('unique', String(c.unique))); }
  if (isNewToday) { c.today += 1; writes.push(kv.put('day:' + d, String(c.today), { expirationTtl: 172800 })); }
  await Promise.all(writes);

  return json(c, 200, [
    'pak_v=1; Max-Age=31536000; Path=/; SameSite=Lax; Secure; HttpOnly',
    `pak_d=${d}; Max-Age=172800; Path=/; SameSite=Lax; Secure; HttpOnly`,
  ]);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/visit') return visit(request, env.VISITS);
    return env.ASSETS.fetch(request);
  },
};
