import fs from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// public/hinaoptics holds the raw source photos used by scripts/photo-cleanup; the site only uses the
// optimised copies in public/img, so keep the raw ones out of the deployed build.
const dropSourcePhotos = () => ({
  name: 'drop-source-photos',
  apply: 'build',
  closeBundle() { fs.rmSync('dist/hinaoptics', { recursive: true, force: true }); },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), dropSourcePhotos()],
  server: { port: 5173 },
  build: { target: 'es2020', cssCodeSplit: true },
});
