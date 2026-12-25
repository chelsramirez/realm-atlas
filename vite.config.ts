import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the bundle works from https://chelsramirez.github.io/realm-atlas/
// Output goes to docs/ so GitHub Pages can serve main branch /docs directly.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
})
