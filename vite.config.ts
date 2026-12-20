import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves the site from /sahi-rate/; anywhere else (Vercel, Netlify, local) it lives at /.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  // The components installed from 21st import from "@/", which is src.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})
