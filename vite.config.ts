import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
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
        start_url: '/',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      // Service Worker nur im Production-Build aktiv – die Dev-Erfahrung bleibt sauber.
      devOptions: { enabled: false },
    }),
  ],
  // host: true erlaubt Zugriff vom Smartphone im selben WLAN (siehe README zu HTTPS/iOS).
  server: { host: true },
})
