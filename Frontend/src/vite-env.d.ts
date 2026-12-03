/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend origin; unset = same origin. */
  readonly VITE_API_URL?: string;
}
