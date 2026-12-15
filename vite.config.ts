import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/cam2': {
        target: 'https://fritter-uncolored-stability.ngrok-free.dev',
        changeOrigin: true,
        secure: false,
        headers: {
          // Injects the bypass header automatically server-to-server
          'ngrok-skip-browser-warning': 'true',
        },
      },
    },
  },
});