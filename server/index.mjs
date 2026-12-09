// Backend-for-frontend for the Dakota Cards.js samples.
//
// This process holds the Dakota API key; the browser never sees it. It mints
// short-lived, single-use reveal sessions on the page's behalf. The SDK sends the
// sessionType and origin in the request body, and this server renames sessionType to the
// snake_case session_type the API expects before forwarding upstream.
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

const { DAKOTA_API_KEY, DAKOTA_API_BASE, DAKOTA_CARD_ID, PORT = 8788 } = process.env;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify(payload));
}

createServer(async (req, res) => {
  // No CORS headers: the sample apps reach this server through their Vite dev-server
  // `/api` proxy, so requests are same-origin and never trigger a preflight.
  if (req.method !== 'POST' || req.url !== '/api/reveal-session') { res.statusCode = 404; return res.end(); }

  // Fail closed with a clear signal when the sample has not been configured, rather
  // than forwarding to an undefined upstream and surfacing an opaque crash.
  if (!DAKOTA_API_KEY || !DAKOTA_API_BASE || !DAKOTA_CARD_ID) {
    return sendJson(res, 400, {
      error: 'server_not_configured',
      message: 'Set DAKOTA_API_KEY, DAKOTA_API_BASE and DAKOTA_CARD_ID (see .env.example).',
    });
  }

  const raw = await new Promise((r) => { let d = ''; req.on('data', (c) => (d += c)); req.on('end', () => r(d || '{}')); });
  let body;
  try { body = JSON.parse(raw); } catch { return sendJson(res, 400, { error: 'invalid_json' }); }

  // ───────────────────────────────────────────────────────────────────────────────
  // PRODUCTION AUTH CHECKPOINT — deliberately omitted here.
  //
  // A real backend MUST, before minting a session:
  //   1. Authenticate the cardholder's session (cookie / bearer token / etc.), and
  //   2. Verify that the requested card belongs to that authenticated cardholder.
  //
  // Skipping this lets anyone who can reach the endpoint mint a reveal session for a
  // card. This sample can omit it only because it serves one fixed sandbox card
  // (DAKOTA_CARD_ID) to a single local developer — never do this in production.
  // ───────────────────────────────────────────────────────────────────────────────
  let upstream;
  try {
    upstream = await fetch(`${DAKOTA_API_BASE}/cards/${DAKOTA_CARD_ID}/reveal_session`, {
      method: 'POST',
      // The API key travels in X-API-Key (Authorization carries dashboard user sessions,
      // not API keys). Sessions are single-use, so every mint is a distinct operation and
      // gets a fresh idempotency key.
      headers: {
        'content-type': 'application/json',
        'x-api-key': DAKOTA_API_KEY,
        'x-idempotency-key': randomUUID(),
      },
      // sessionType (SDK) → session_type (API): the request-side mirror of the expiresAt glue below.
      body: JSON.stringify({ session_type: body.sessionType, origin: body.origin }),
    });
  } catch (cause) {
    return sendJson(res, 502, { error: 'upstream_unreachable', message: String(cause) });
  }

  const data = await upstream.json().catch(() => ({}));
  // expires_at (API) → expiresAt (SDK): the one line of glue every integrator writes.
  sendJson(res, upstream.status, upstream.ok ? { session: data.session, expiresAt: data.expires_at } : data);
  // Loopback only: this server mints sessions with a real API key and has no auth of its own.
}).listen(PORT, '127.0.0.1', () => console.log(`sample session server on 127.0.0.1:${PORT}`));
