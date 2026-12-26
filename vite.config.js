import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Dirección pública del sitio: se usa en og:image, og:url y canonical (index.html).
  // En Cloudflare Pages la variable SITE_URL está definida como https://www.heliox.cl.
  // Si cambias de dominio, actualiza SITE_URL (o este valor por defecto) y vuelve a desplegar.
  const siteUrl = (env.SITE_URL || 'https://www.heliox.cl').replace(/\/+$/, '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'site-url',
        transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
      },
    ],
    build: {
      // three.js (escena 3D) se carga en su propio chunk diferido.
      chunkSizeWarningLimit: 700,
    },
  }
})
