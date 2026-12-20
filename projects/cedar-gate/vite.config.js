import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.PROJECT_BASE || './',
  // The hero shell lives in shared/hero-kit; make sure it and this project share one React.
  resolve: { dedupe: ['react', 'react-dom'] },
})
