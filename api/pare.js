// Vercel function: gate + forward to the PARE daemon API. The daemon bearer token
// lives only in the PARE_API_TOKEN env var here, never in the browser bundle.
// Callers must pass HTTP Basic auth (user "pare", password = PARE_PASSCODE).
const crypto = require('crypto');
const UPSTREAM = 'https://api.thepaulieffect.com/pare/';
const PREFIXES = new Set(['api', 'artifacts', 'frames']);
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

module.exports = async (req, res) => {
  const pass = process.env.PARE_PASSCODE;
  const tok = process.env.PARE_API_TOKEN;
  if (!pass || !tok) { res.statusCode = 500; return res.end('not configured'); }
  const h = req.headers.authorization || '';
  let ok = false;
  if (h.startsWith('Basic ')) {
    const raw = Buffer.from(h.slice(6), 'base64').toString();
    const i = raw.indexOf(':');
    ok = i > 0 && raw.slice(0, i) === 'pare' && crypto.timingSafeEqual(sha(raw.slice(i + 1)), sha(pass));
  }
  if (!ok) {
    res.statusCode = 401;
    res.setHeader('WWW-Authenticate', 'Basic realm="PARE Studio"');
    return res.end('Passcode required');
  }
  const url = new URL(req.url, 'http://x');
  const prefix = url.searchParams.get('prefix') || 'api';
  if (!PREFIXES.has(prefix)) { res.statusCode = 404; return res.end('not found'); }
  const path = (url.searchParams.get('path') || '').replace(/^\/+/, '');
  if (path.split('/').some((s) => s === '..')) { res.statusCode = 400; return res.end('bad path'); }
  url.searchParams.delete('prefix'); url.searchParams.delete('path');
  const target = UPSTREAM + prefix + '/' + path + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '');
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (['host', 'authorization', 'content-length', 'connection', 'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-real-ip', 'x-vercel-id', 'x-vercel-forwarded-for', 'x-vercel-deployment-url', 'x-vercel-ip-city', 'x-vercel-ip-country', 'x-vercel-ip-country-region', 'x-vercel-ip-latitude', 'x-vercel-ip-longitude', 'x-vercel-ip-timezone', 'x-vercel-proxy-signature', 'x-vercel-proxy-signature-ts', 'x-vercel-sc-host', 'x-vercel-sc-basepath', 'x-vercel-sc-headers', 'x-vercel-oidc-token'].includes(k)) continue;
    headers[k] = v;
  }
  headers.authorization = 'Bearer ' + tok;
  let r;
  try {
    r = await fetch(target, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body, redirect: 'manual' });
  } catch (e) { res.statusCode = 502; return res.end('upstream unreachable'); }
  res.statusCode = r.status;
  r.headers.forEach((v, k) => { if (!['content-encoding', 'content-length', 'transfer-encoding', 'connection', 'set-cookie'].includes(k)) res.setHeader(k, v); });
  if (r.body) { for await (const c of r.body) res.write(c); }
  res.end();
};
