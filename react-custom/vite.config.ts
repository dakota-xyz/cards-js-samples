import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mkcert from 'vite-plugin-mkcert';

// The card processor requires an HTTPS canonical origin, so the dev server runs TLS via
// mkcert. `/api` is proxied to the session-minting backend so the browser talks to a
// same-origin endpoint — and the API key stays on the server. Port 5175 keeps this app
// clear of the vanilla (5173) and react (5174) samples.
export default defineConfig({
  plugins: [react(), mkcert()],
  build: { target: 'esnext' },
  server: {
    port: 5175,
    strictPort: true,
    proxy: {
      '/api': { target: 'http://127.0.0.1:8788', changeOrigin: true },
    },
  },
});
