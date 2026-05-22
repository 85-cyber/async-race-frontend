import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Enforces relative asset paths during compilation to ensure Vercel successfully maps and loads index files
  base: "./",
})

