import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

// Plain Svelte + Vite (no SvelteKit): every page is a static HTML entry with an
// external module script, which satisfies the MV3 content security policy.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [svelte(), tailwindcss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'chrome125',
    modulePreload: false,
    sourcemap: mode === 'development',
    rollupOptions: {
      input: {
        newtab: resolve(import.meta.dirname, 'newtab.html'),
        settings: resolve(import.meta.dirname, 'settings.html'),
        background: resolve(import.meta.dirname, 'src/background.ts'),
      },
      output: {
        // The manifest names the service worker, so its file name must not change.
        entryFileNames: (chunk) => (chunk.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js'),
      },
    },
  },
}));
