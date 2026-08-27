/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WORDLE_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
