import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mkcert from 'vite-plugin-mkcert';

// The card processor requires an HTTPS canonical origin, so the dev server runs TLS via
// mkcert. `/api` is proxied to the session-minting backend so the browser talks to a
// same-origin endpoint — and the API key stays on the server. Port 5174 is pinned so the
// three sample apps can run side by side (vanilla 5173 · react 5174 · react-custom 5175).
export default defineConfig({
  plugins: [react(), mkcert()],
  build: { target: 'esnext' },
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': { target: 'http://127.0.0.1:8788', changeOrigin: true },
    },
  },
});
