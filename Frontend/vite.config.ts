/// <reference types="vitest/config" />
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'
import path from "path";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // One setting for dev and live, see .env.example
  const backend = loadEnv(mode, import.meta.dirname, "VITE_").VITE_API_URL?.trim() || "http://localhost:3000";

  return {
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  server: {
    proxy: {
      // Same-origin /api requests keep the `sid` session cookie working.
      "/api": { target: new URL(backend).origin, changeOrigin: true },
    },
  },
  test: {
    environment: "node",
  },
  };
});
