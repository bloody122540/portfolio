import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  // Keep the existing 404 page and its assets alongside the new portfolio.
  build: {outDir: '../business-card', emptyOutDir: false},
});
