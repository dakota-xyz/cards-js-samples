import { useMemo, useRef, type CSSProperties } from 'react';
import { DakotaCards, type FetchSession } from '@dakota-xyz/cards-js';
import {
  CardDetails,
  DakotaCardsProvider,
  useCardDetails,
  type CardDetailsHandleRef,
} from '@dakota-xyz/cards-js/react';
import '@dakota-xyz/cards-js/styles.css';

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

const row: CSSProperties = { display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '1rem' };

export function App() {
  // One client for the whole tree; a stable fetchSession keeps it stable across renders.
  const client = useMemo(() => new DakotaCards({ environment: 'sandbox', fetchSession }), []);
  return (
    <DakotaCardsProvider client={client}>
      <main style={{ fontFamily: 'system-ui, sans-serif', margin: '2rem', maxWidth: 520 }}>
        <h1 style={{ fontSize: '1.25rem' }}>Dakota Cards.js — react</h1>
        <ComponentVariant />
        <HeadlessVariant />
      </main>
    </DakotaCardsProvider>
  );
}

// Drop-in: <CardDetails> renders the `.dk-card` recipe for you; its imperative ref
// drives reveal / mask.
function ComponentVariant() {
  const ref = useRef<CardDetailsHandleRef>(null);
  return (
    <section>
      <h2 style={{ fontSize: '1rem' }}>Component</h2>
      <CardDetails ref={ref} last4={last4} fetchSession={fetchSession} />
      <div style={row}>
        <button onClick={() => void ref.current?.reveal()}>Reveal</button>
        <button onClick={() => ref.current?.mask()}>Mask</button>
      </div>
    </section>
  );
}

// Headless: useCardDetails hands back field refs + live state; you own the markup and
// render the same `.dk-card` recipe by hand.
function HeadlessVariant() {
  const { refs, state, reveal, mask } = useCardDetails({ last4, fetchSession });
  const revealed = state === 'revealed';
  return (
    <section>
      <h2 style={{ fontSize: '1rem' }}>Headless hook</h2>
      <div className="dk-card">
        <div className="dk-card__pan" ref={refs.pan} />
        <div className="dk-card__row">
          <div className="dk-card__group">
            <span className="dk-card__label">VALID THRU</span>
            <span className="dk-card__expiry">
              <span ref={refs.expiryMonth} />/<span ref={refs.expiryYear} />
            </span>
          </div>
          <div className="dk-card__group dk-card__group--cvv">
            <span className="dk-card__label">CVV</span>
            <span ref={refs.cvv} />
          </div>
        </div>
      </div>
      <div style={row}>
        <button onClick={() => void (revealed ? mask() : reveal())}>
          {revealed ? 'Hide details' : 'Reveal details'}
        </button>
        <span>state: {state}</span>
      </div>
    </section>
  );
}

