/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CARD_LAST4?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
