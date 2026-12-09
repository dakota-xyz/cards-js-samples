# Dakota Cards.js — custom-design sample ("skerry.")

A fictional neobank showing what an integration looks like when the client owns the
whole design: **no default stylesheet, no `.dk-card` recipe** — a portrait card that
flips over to show details, built from the headless `useCardDetails` hook.

What it demonstrates, layer by layer:

- **Headless markup** — `useCardDetails` hands back field refs and live state; every
  element on the page is the app's own. The card face, the flip, the button and error
  copy are all plain React + CSS.
- **State-driven UI** — the flip and the button's busy treatment derive straight from
  the hook's `state`, which covers the whole lifecycle, including `revealing`.
- **`theme` into the frames** — the revealed values render in the brand's mono face and
  ink color inside the processor's iframes. Per-field sizing comes from this app's CSS
  on the mount targets (frames copy the hosts' computed text styles); `theme` carries
  only what is uniform across fields.
- **Custom loading treatment** — empty visible frames pulse in brand colors while the
  processor's values arrive.
- **Copy to clipboard, PCI-shaped** — the values never touch the app's JS, so the app
  cannot copy them itself. Instead the processor's frames are click-to-copy: the copy
  icons sit *under* each frame's transparent tail, so clicking one is really clicking
  the embed — which performs the copy and reports it through the SDK's `copied` event,
  flipping the icon to a check.

## The two rules custom markup must follow

Styling the SDK's per-field internals (`.dk-field__masked` / `.dk-field__frame`) is part
of the contract, and two of those rules are load-bearing (see `skerry.css`):

1. **Never `display:none` a hidden frame host.** Browsers deny rendering to
   `display:none` subtrees and the processor's iframes only finish mounting once they
   render. Hide with `visibility: hidden` (keep the box), as the default stylesheet does.
2. **Explicitly size visible frame hosts — with slack.** An auto-sized host lets the
   iframe fall back to the browser default (300×150) and wreck the layout; an
   exactly-fitted one lets fractional rounding overflow the embedded page, and its own
   scrollbars render over the digits. Give every frame a text-line height and a
   per-field width, each a few pixels larger than the text needs.

## Run

Do the one-time setup in the [root README](../README.md#setup) first. Then, from the repo root:

```sh
pnpm server        # terminal 1: the session server
pnpm react-custom  # terminal 2: this sample → https://localhost:5175
```

The masked card renders with no credentials; revealing details needs the session server
running with your sandbox credentials.

To show real last-four digits on the masked face, set `VITE_CARD_LAST4` in the shell
(Vite reads `.env` files only from the sample's own folder, not the repo root):

```sh
VITE_CARD_LAST4=4242 pnpm react-custom
```
