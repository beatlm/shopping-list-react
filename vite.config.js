import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Shopping List',
        short_name: 'Compra',
        lang: 'es',
        start_url: '/shops',
        scope: '/',
        display: 'standalone',
        background_color: '#f2f2f7',
        theme_color: '#2b4678',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png}'],
        globIgnores: ['**/._*'],
        navigateFallbackDenylist: [/^\/\.netlify\//],
      },
    }),
  ],
  base: '/',
});
