import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },

  plugins: [
    react(),
    VitePWA({ registerType: "autoUpdate", workbox: { maximumFileSizeToCacheInBytes: 30 * 1024 * 1024, globPatterns: ["**/*.{js, css, html, ico, png, svg, wasm}"]}})
  ],

  // Send relay requests to the Worker started by `npm run dev` in backend
  server: { proxy: { "/rooms": { target: "http://localhost:8787", ws: true } }, headers: { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "credentialless" } },
  preview: { headers: { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "credentialless" } }
})
