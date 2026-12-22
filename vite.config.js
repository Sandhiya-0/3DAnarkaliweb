import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        collection: resolve(__dirname, 'collection.html'),
        account: resolve(__dirname, 'account.html'),
        cart: resolve(__dirname, 'cart.html'),
      },
    },
  },
});
