// Shared helpers for FitPath's server functions (Vercel Node runtime, no dependencies).
const SB_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SB_ANON = process.env.SUPABASE_ANON_KEY || '';
const SB_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(obj));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return null; } }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch (e) { return null; }
}

// Verifies the caller's Supabase session token and returns the user, or null.
async function getUser(req) {
  const h = req.headers.authorization || req.headers.Authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token || !SB_URL) return null;
  const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_ANON, authorization: 'Bearer ' + token } });
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? u : null;
}

// Counts one use of `kind` for today; returns false once the daily limit is passed.
async function allowUse(userId, kind, limit) {
  const r = await fetch(SB_URL + '/rest/v1/rpc/bump_usage', {
    method: 'POST',
    headers: { apikey: SB_SERVICE, authorization: 'Bearer ' + SB_SERVICE, 'content-type': 'application/json' },
    body: JSON.stringify({ p_user: userId, p_kind: kind, p_limit: limit })
  });
  if (!r.ok) throw new Error('usage check failed: ' + r.status);
  return (await r.json()) === true;
}

async function askClaude({ system, content, maxTokens }) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content }]
    })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error((j.error && j.error.message) || 'AI request failed');
    e.status = r.status;
    throw e;
  }
  return (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
}

// Wraps a handler with method, config, sign-in and daily-limit checks.
function aiHandler(kind, limitEnv, defLimit, fn) {
  return async (req, res) => {
    if (req.method !== 'POST') return send(res, 405, { error: 'Use POST', code: 'method' });
    if (!SB_URL || !SB_SERVICE || !process.env.ANTHROPIC_API_KEY) return send(res, 503, { error: 'AI is not configured on this site', code: 'not_configured' });
    try {
      const user = await getUser(req);
      if (!user) return send(res, 401, { error: 'Please sign in again', code: 'auth' });
      const body = await readBody(req);
      if (!body) return send(res, 400, { error: 'Bad request', code: 'bad_request' });
      const limit = parseInt(process.env[limitEnv] || defLimit, 10);
      if (!(await allowUse(user.id, kind, limit))) return send(res, 429, { error: 'Daily limit reached', code: 'daily_limit' });
      const out = await fn(body, user);
      if (out && out.badRequest) return send(res, 400, { error: out.badRequest, code: 'bad_request' });
      return send(res, 200, out);
    } catch (e) {
      console.error(kind, e);
      if (e.status === 429 || e.status === 529) return send(res, 429, { error: 'Busy, try again shortly', code: 'rate_limited' });
      return send(res, 500, { error: 'Something went wrong', code: 'server' });
    }
  };
}

module.exports = { send, readBody, getUser, allowUse, askClaude, aiHandler, SB_URL, SB_ANON, SB_SERVICE };
