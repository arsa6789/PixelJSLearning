import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

const pages = [
  'index',
  'worlds',
  'adventure',
  'lesson',
  'playground',
  'challenges',
  'achievements',
  'profile',
  'glossary',
  'settings',
];

export default defineConfig({
  plugins: [tailwindcss()],
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        pages.map((page) => [page, resolve(process.cwd(), `${page}.html`)])
      ),
    },
  },
  server: {
    port: 5173,
  },
});
