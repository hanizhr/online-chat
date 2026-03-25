import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(),tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // هدایت درخواست‌های API به بک‌اند
      '/login': {
        target: 'http://localhost:3000/api/auth',
        changeOrigin: true
      },
      '/register': {
        target: 'http://localhost:3000/api/auth',
        changeOrigin: true
      },
      '/logout': {
        target: 'http://localhost:3000/api/auth',
        changeOrigin: true
      },
      '/me': {
        target: 'http://localhost:3000/api/auth/',
        changeOrigin: true
      },
      '/search': {
        target: 'http://localhost:3000/api/users',
        changeOrigin: true
      },
       '/profile': {
        target: 'http://localhost:3000/api/users',
        changeOrigin: true
      },
      '/upload': {
        target: 'http://localhost:3000/api/media',
        changeOrigin: true
      },
      // هدایت درخواست‌های سوکت
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true
      }
    }
  }
});

