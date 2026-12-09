# Dakota Cards.js — vanilla sample

A framework-free integration: `new DakotaCards(...)`, the documented `.dk-card` DOM
recipe, and a reveal/mask button.

## Run

Do the one-time setup in the [root README](../README.md#setup) first. Then, from the repo root:

```sh
pnpm server        # terminal 1: the session server
pnpm vanilla       # terminal 2: this sample → https://localhost:5173
```

The masked card renders with no credentials; revealing details needs the session server
running with your sandbox credentials.

To show real last-four digits on the masked face, set `VITE_CARD_LAST4` in the shell
(Vite reads `.env` files only from the sample's own folder, not the repo root):

```sh
VITE_CARD_LAST4=4242 pnpm vanilla
```
