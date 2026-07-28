import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@ford/visualizer-contract': resolve(__dirname, 'packages/visualizer-contract/index.js'),
    },
  },
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        v1: resolve(__dirname, 'v1/index.html'),
        v2: resolve(__dirname, 'v2/index.html'),
        visualizerEmbed: resolve(__dirname, 'apps/visualizer/src/embed.js'),
      },
    },
  },
  server: {
    port: 5173,
  },
});
