import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: resolve(__dirname, 'frontend'),
  server: {
    proxy: {
      '/api/': 'http://127.0.0.1:3001',
      '/uploads/': 'http://127.0.0.1:3001',
    },
  },
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'frontend/index.html'),
        collection: resolve(__dirname, 'frontend/collection.html'),
        account: resolve(__dirname, 'frontend/account.html'),
        cart: resolve(__dirname, 'frontend/cart.html'),
        admin: resolve(__dirname, 'frontend/admin.html'),
      },
    },
  },
});
