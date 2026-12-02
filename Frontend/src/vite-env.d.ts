/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" => all api functions resolve to the mock implementations in src/api/mock/. */
  readonly VITE_USE_MOCKS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
