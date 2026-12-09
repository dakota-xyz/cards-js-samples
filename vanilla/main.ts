import { DakotaCards } from '@dakota-xyz/cards-js';
import '@dakota-xyz/cards-js/styles.css';

// One client, one session-minting entry point. `fetchSession` posts the SDK's request
// context (sessionType + origin) to our backend, which mints a short-lived, single-use
// session with the API key the browser never sees.
const cards = new DakotaCards({
  environment: 'sandbox',
  fetchSession: async (ctx) => {
    const res = await fetch('/api/reveal-session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(ctx),
    });
    if (!res.ok) throw new Error(`session mint failed: ${res.status}`);
    return res.json();
  },
});

// --- Card details: reveal / mask -------------------------------------------------
// mount() only paints the masked face; it never reaches the network. reveal() is what
// mints a session and swaps in the processor-hosted fields.
// last4 stays undefined when unset so the masked placeholder falls back to `••••`.
const card = cards.cardDetails({ last4: import.meta.env.VITE_CARD_LAST4 });
await card.mount({ pan: '#pan', cvv: '#cvv', expiryMonth: '#mm', expiryYear: '#yy' });

const revealBtn = document.querySelector<HTMLButtonElement>('#reveal')!;
revealBtn.addEventListener('click', () => {
  void (card.state === 'revealed' ? card.mask() : card.reveal());
});
card.on('revealed', () => { revealBtn.textContent = 'Hide details'; });
card.on('masked', () => { revealBtn.textContent = 'Reveal details'; });
card.on('expired', () => {
  revealBtn.textContent = 'Reveal details';
  console.log('reveal window ended');
});

