import { useEffect, useMemo, useState } from 'react';
import { DakotaCards, isDakotaCardsError, type CardField, type FetchSession } from '@dakota-xyz/cards-js';
import { DakotaCardsProvider, useCardDetails } from '@dakota-xyz/cards-js/react';

// NOTE: no `@dakota-xyz/cards-js/styles.css` import — this app owns every pixel. The
// only SDK-rendered DOM is the per-field `.dk-field` internals, styled in skerry.css.

// Left undefined when unset so the SDK's masked placeholder falls back to `••••`.
const last4 = import.meta.env.VITE_CARD_LAST4;

// Mint a session by posting the SDK's request context (sessionType + origin) to the
// backend, which holds the API key and returns a short-lived, single-use token.
const fetchSession: FetchSession = async (ctx) => {
  const res = await fetch('/api/reveal-session', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(ctx),
  });
  if (!res.ok) throw new Error(`session mint failed: ${res.status}`);
  return res.json();
};

export function App() {
  const client = useMemo(() => new DakotaCards({ environment: 'sandbox', fetchSession }), []);
  return (
    <DakotaCardsProvider client={client}>
      <main className="sk-page">
        <header className="sk-masthead">
          <span className="sk-wordmark">skerry.</span>
          <h1 className="sk-title">Your card</h1>
        </header>
        <CardPanel />
      </main>
    </DakotaCardsProvider>
  );
}

function CardPanel() {
  const { refs, state, handle, reveal, mask } = useCardDetails({
    last4,
    // Text styles carried into the processor's value frames. Per-field sizing comes from
    // this app's own CSS on the mount targets (the frames copy the hosts' computed
    // styles); the theme sets only what is uniform across every field.
    theme: {
      color: '#16232a',
      fontFamily: "'IBM Plex Mono', monospace",
      fontWeight: '500',
      letterSpacing: '0.04em',
    },
    // An everyday banking surface should not sit revealed for the full session window.
    autoMaskMs: 60_000,
  });

  // `state` covers the whole lifecycle, including `revealing` — the flip and the
  // button's busy treatment derive straight from it.
  const busy = state === 'revealing';
  const [error, setError] = useState<string | null>(null);

  // The embeds are click-to-copy: the click lands inside the processor's frame, the copy
  // happens there, and the SDK reports it per field. The icons under each frame's
  // transparent tail make that affordance visible — and flip to a check on success.
  const [copied, setCopied] = useState<CardField | null>(null);
  useEffect(() => {
    const off = handle.current?.on('copied', ({ field, success }) => {
      if (!success) return;
      setCopied(field);
    });
    return off;
  }, [handle]);
  useEffect(() => {
    if (copied === null) return;
    const t = setTimeout(() => setCopied(null), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const revealed = state === 'revealed';
  const flipped = busy || revealed;

  const show = async () => {
    setError(null);
    try {
      await reveal();
    } catch (err) {
      setError(
        isDakotaCardsError(err) && err.retryable
          ? "Couldn't show your card details. Try again."
          : 'Card details are unavailable right now.',
      );
    }
  };

  return (
    <section className="sk-panel">
      <div className={`sk-card ${flipped ? 'sk-card--flipped' : ''}`} data-state={state}>
        <div className="sk-card__inner">
          <div className="sk-card__face sk-card__front" aria-hidden={flipped}>
            <span className="sk-card__brand">skerry.</span>
            <span className="sk-card__chip" />
            <div className="sk-card__foot">
              <span className="sk-card__hint">•• {last4 ?? '····'}</span>
              <span className="sk-card__network">visa</span>
            </div>
          </div>
          <div className="sk-card__face sk-card__back" aria-hidden={!flipped}>
            <div className="sk-field sk-field--pan">
              <span className="sk-label">Card number</span>
              <span className="sk-value sk-value--pan" data-copied={copied === 'pan'} ref={refs.pan}>
                {revealed && <CopyMark done={copied === 'pan'} />}
              </span>
            </div>
            <div className="sk-row">
              <div className="sk-field">
                <span className="sk-label">Valid thru</span>
                <span className="sk-expiry">
                  <span className="sk-value" ref={refs.expiryMonth} />
                  <span className="sk-slash">/</span>
                  <span className="sk-value" ref={refs.expiryYear} />
                </span>
              </div>
              <div className="sk-field">
                <span className="sk-label">CVV</span>
                <span className="sk-value sk-value--cvv" data-copied={copied === 'cvv'} ref={refs.cvv}>
                  {revealed && <CopyMark done={copied === 'cvv'} />}
                </span>
              </div>
            </div>
            <span className="sk-card__note">Hides again after a minute</span>
          </div>
        </div>
      </div>

      <button
        className="sk-reveal"
        onClick={() => (revealed ? mask() : void show())}
        disabled={busy}
        aria-busy={busy}
      >
        {revealed ? 'Hide details' : busy ? 'Opening…' : 'Show details'}
      </button>

      {error && (
        <p className="sk-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

// Sits UNDER the frame's transparent tail: clicks pass through the iframe above it, so
// "clicking the icon" is really clicking the embed — which performs the copy itself.
function CopyMark({ done }: { done: boolean }) {
  return (
    <span className="sk-copy" aria-hidden="true">
      {done ? (
        <svg viewBox="0 0 16 16" width="14" height="14">
          <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 16 16" width="14" height="14">
          <rect x="5" y="5" width="8" height="9" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3 11V3.5A1.5 1.5 0 0 1 4.5 2H10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}
