/// <reference types="vitest/config" />
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  server: {
    proxy: {
      // Backend dev server (Backend/TASKS.md -> .env.example: PORT=3000).
      // Same-origin /api requests keep the `sid` session cookie working.
      "/api": "http://localhost:3000",
    },
  },
  test: {
    environment: "node",
  },
});
