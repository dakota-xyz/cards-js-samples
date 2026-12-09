# Dakota Cards.js samples

Runnable examples for [`@dakota-xyz/cards-js`](https://www.npmjs.com/package/@dakota-xyz/cards-js),
the browser SDK that shows a card's full number, expiry and CVV inside the card-data
processor's iframes. The values never enter your page's DOM or JavaScript.

| Sample | What it shows | Port |
| --- | --- | --- |
| [`vanilla/`](vanilla) | No framework: `new DakotaCards()`, the `.dk-card` HTML recipe, and a reveal/mask button. | 5173 |
| [`react/`](react) | The `/react` binding two ways: the `<CardDetails />` component and the headless `useCardDetails` hook. | 5174 |
| [`react-custom/`](react-custom) | A fictional bank ("skerry.") that owns the whole design: no default stylesheet, a card that flips, click-to-copy, and themed value frames. | 5175 |
| [`server/`](server) | The small backend every sample needs. It holds your API key and mints single-use reveal sessions. | 8788 |

Every sample installs the published package from npm, so what you see here is what you get
with `npm install @dakota-xyz/cards-js`.

## How the pieces fit

```
browser (sample app)                 your backend (server/)              Dakota API
──────────────────────               ──────────────────────              ──────────
fetchSession(ctx) ── POST /api/reveal-session ──▶ adds X-API-Key ── POST /cards/{id}/reveal_session ──▶
                 ◀── { session, expiresAt } ──── renames expires_at ◀── { session, expires_at } ──────
SDK hands the session to the processor's iframes, which render the values.
```

The API key stays on the server. The browser only ever holds a short-lived, single-use
session token. Each Vite dev server proxies `/api` to the session server, so the browser
calls a same-origin endpoint.

> [!WARNING]
> `server/` skips the checks a real backend must make before it mints a session:
> authenticate the cardholder, and confirm the card belongs to them. It serves one fixed
> sandbox card to one local developer. Don't deploy it. See the
> [integration guide](https://docs.dakota.xyz/documentation/cards/cards-js/integration-guide#the-backend-endpoint).

## Setup

You need Node 22.18 or later, [pnpm](https://pnpm.io), a Dakota **sandbox** API key, and
the id of a sandbox card. The [Cards docs](https://docs.dakota.xyz/documentation/cards/cards-js)
cover issuing one.

```sh
pnpm install
cp .env.example .env    # then fill in DAKOTA_API_KEY and DAKOTA_CARD_ID
```

Run the session server and a sample in two terminals:

```sh
pnpm server
pnpm vanilla            # or: pnpm react, pnpm react-custom
```

Open the URL Vite prints (for example https://localhost:5173) and click **Reveal details**.
The masked card renders without credentials. Revealing the details needs the session server
running with a valid `.env`.

### Trust the local TLS certificate (first run only)

The processor's frames require an HTTPS origin, so each dev server uses a locally generated
certificate ([`vite-plugin-mkcert`](https://github.com/liuweiGL/vite-plugin-mkcert)). On
first run the plugin creates a local certificate authority and adds it to your system trust
store, which asks for your password. Started from a non-interactive shell (an editor task, a
script), that prompt fails with `failed to execute "security add-trusted-cert"` and the
server doesn't start. Trust the authority once from an interactive terminal:

```sh
~/.vite-plugin-mkcert/mkcert -install
```

On macOS you can instead add it to your login keychain, without `sudo`:

```sh
security add-trusted-cert -r trustRoot -k ~/Library/Keychains/login.keychain-db \
  ~/.vite-plugin-mkcert/rootCA.pem
```

## Documentation

- [Cards.js overview](https://docs.dakota.xyz/documentation/cards/cards-js)
- [Integration guide](https://docs.dakota.xyz/documentation/cards/cards-js/integration-guide): the session endpoint, errors, and several cards on a page
- [API reference](https://docs.dakota.xyz/documentation/cards/cards-js/api-reference)
- [Theming](https://docs.dakota.xyz/documentation/cards/cards-js/theming)
- [Network & CSP](https://docs.dakota.xyz/documentation/cards/cards-js/network-and-csp)
- [Security model](https://docs.dakota.xyz/documentation/cards/cards-js/security)

## Feedback

Open an [issue](https://github.com/dakota-xyz/cards-js-samples/issues) for a question about
the samples or the SDK, or for a bug you found. To report a security vulnerability, follow
[SECURITY.md](SECURITY.md) instead.

## License

[MIT](LICENSE)
