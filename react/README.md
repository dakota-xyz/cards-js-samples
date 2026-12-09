# Dakota Cards.js — react sample

The `/react` binding on one page, two ways:

- **Component** — `<CardDetails />` renders the `.dk-card` recipe; an imperative ref
  drives reveal / mask.
- **Headless hook** — `useCardDetails` returns field refs + live state; you own the markup.

Both share one `DakotaCards` client via `<DakotaCardsProvider>`.

## Run

Do the one-time setup in the [root README](../README.md#setup) first. Then, from the repo root:

```sh
pnpm server        # terminal 1: the session server
pnpm react         # terminal 2: this sample → https://localhost:5174
```

The masked cards render with no credentials; revealing details needs the session server
running with your sandbox credentials.

To show real last-four digits on the masked face, set `VITE_CARD_LAST4` in the shell
(Vite reads `.env` files only from the sample's own folder, not the repo root):

```sh
VITE_CARD_LAST4=4242 pnpm react
```
