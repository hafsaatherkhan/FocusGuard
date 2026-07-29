import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Web app build — no extension plugin, standard Vite React SPA
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 }
})
