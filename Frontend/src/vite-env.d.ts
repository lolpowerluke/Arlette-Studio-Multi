/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend origin, see .env. Empty = same origin. */
  readonly VITE_API_URL?: string;
}
