import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages serviert das Projekt unter /dream-journal/.
// Im Dev-Modus bleibt die Basis '/', nur der Production-Build nutzt den Unterpfad.
const PROD_BASE = '/dream-journal/'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const base = command === 'build' ? PROD_BASE : '/'

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'icon-maskable.svg'],
        manifest: {
          name: 'Traumtagebuch',
          short_name: 'Träume',
          description: 'Träume per Spracheingabe festhalten und auswerten – lokal & privat.',
          lang: 'de',
          dir: 'ltr',
          theme_color: '#0b0b12',
          background_color: '#0b0b12',
          display: 'standalone',
          orientation: 'portrait',
          // Scope/Start passend zum Pages-Unterpfad (im Build = '/dream-journal/').
          id: base,
          start_url: base,
          scope: base,
          icons: [
            { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
            { src: 'icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
          ],
        },
        // Service Worker nur im Production-Build aktiv – die Dev-Erfahrung bleibt sauber.
        devOptions: { enabled: false },
      }),
    ],
    server: {
      // Zugriff im selben WLAN über die LAN-IP (zeigt die UI – iOS blockiert ohne HTTPS aber das Mikrofon).
      host: true,
      // Erlaubt Tunnel-Domains (z. B. *.trycloudflare.com) für den HTTPS-Zugriff vom iPhone im Dev-Modus.
      allowedHosts: true,
    },
  }
})
