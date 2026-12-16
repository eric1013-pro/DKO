import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// GitHub Pages: https://eric1013-pro.github.io/thre3ric-store/
export default defineConfig({
  // 상대 경로: 같은 빌드를 GitHub Pages(/thre3ric-store/)와 DKO 안(/store/) 둘 다에 그대로 올려요
  base: process.env.BASE_PATH || './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { target: 'es2022', chunkSizeWarningLimit: 3000 },
})
