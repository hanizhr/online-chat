// vite.config.js
import { defineConfig } from "file:///home/hani/Desktop/bitgram/static/node_modules/vite/dist/node/index.js";
import react from "file:///home/hani/Desktop/bitgram/static/node_modules/@vitejs/plugin-react/dist/index.js";
import tailwindcss from "file:///home/hani/Desktop/bitgram/static/node_modules/@tailwindcss/vite/dist/index.mjs";
var vite_config_default = defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // هدایت درخواست‌های API به بک‌اند
      "/login": {
        target: "http://localhost:3000/api/auth",
        changeOrigin: true
      },
      "/register": {
        target: "http://localhost:3000/api/auth",
        changeOrigin: true
      },
      "/logout": {
        target: "http://localhost:3000/api/auth",
        changeOrigin: true
      },
      "/me": {
        target: "http://localhost:3000/api/auth/",
        changeOrigin: true
      },
      "/search": {
        target: "http://localhost:3000/api/users",
        changeOrigin: true
      },
      // هدایت درخواست‌های سوکت
      "/socket.io": {
        target: "http://localhost:3000",
        ws: true
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvaG9tZS9oYW5pL0Rlc2t0b3AvYml0Z3JhbS9zdGF0aWNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9ob21lL2hhbmkvRGVza3RvcC9iaXRncmFtL3N0YXRpYy92aXRlLmNvbmZpZy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vaG9tZS9oYW5pL0Rlc2t0b3AvYml0Z3JhbS9zdGF0aWMvdml0ZS5jb25maWcuanNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tICd2aXRlJztcbmltcG9ydCByZWFjdCBmcm9tICdAdml0ZWpzL3BsdWdpbi1yZWFjdCc7XG5pbXBvcnQgdGFpbHdpbmRjc3MgZnJvbSAnQHRhaWx3aW5kY3NzL3ZpdGUnXG5cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XG4gIHBsdWdpbnM6IFtyZWFjdCgpLHRhaWx3aW5kY3NzKCldLFxuICBzZXJ2ZXI6IHtcbiAgICBwb3J0OiA1MTczLFxuICAgIHByb3h5OiB7XG4gICAgICAvLyBcdTA2NDdcdTA2MkZcdTA2MjdcdTA2Q0NcdTA2MkEgXHUwNjJGXHUwNjMxXHUwNjJFXHUwNjQ4XHUwNjI3XHUwNjMzXHUwNjJBXHUyMDBDXHUwNjQ3XHUwNjI3XHUwNkNDIEFQSSBcdTA2MjhcdTA2NDcgXHUwNjI4XHUwNkE5XHUyMDBDXHUwNjI3XHUwNjQ2XHUwNjJGXG4gICAgICAnL2xvZ2luJzoge1xuICAgICAgICB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjMwMDAvYXBpL2F1dGgnLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWVcbiAgICAgIH0sXG4gICAgICAnL3JlZ2lzdGVyJzoge1xuICAgICAgICB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjMwMDAvYXBpL2F1dGgnLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWVcbiAgICAgIH0sXG4gICAgICAnL2xvZ291dCc6IHtcbiAgICAgICAgdGFyZ2V0OiAnaHR0cDovL2xvY2FsaG9zdDozMDAwL2FwaS9hdXRoJyxcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlXG4gICAgICB9LFxuICAgICAgJy9tZSc6IHtcbiAgICAgICAgdGFyZ2V0OiAnaHR0cDovL2xvY2FsaG9zdDozMDAwL2FwaS9hdXRoLycsXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZVxuICAgICAgfSxcbiAgICAgICcvc2VhcmNoJzoge1xuICAgICAgICB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjMwMDAvYXBpL3VzZXJzJyxcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlXG4gICAgICB9LFxuICAgICAgLy8gXHUwNjQ3XHUwNjJGXHUwNjI3XHUwNkNDXHUwNjJBIFx1MDYyRlx1MDYzMVx1MDYyRVx1MDY0OFx1MDYyN1x1MDYzM1x1MDYyQVx1MjAwQ1x1MDY0N1x1MDYyN1x1MDZDQyBcdTA2MzNcdTA2NDhcdTA2QTlcdTA2MkFcbiAgICAgICcvc29ja2V0LmlvJzoge1xuICAgICAgICB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjMwMDAnLFxuICAgICAgICB3czogdHJ1ZVxuICAgICAgfVxuICAgIH1cbiAgfVxufSk7XG5cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBcVIsU0FBUyxvQkFBb0I7QUFDbFQsT0FBTyxXQUFXO0FBQ2xCLE9BQU8saUJBQWlCO0FBRXhCLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFNBQVMsQ0FBQyxNQUFNLEdBQUUsWUFBWSxDQUFDO0FBQUEsRUFDL0IsUUFBUTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBO0FBQUEsTUFFTCxVQUFVO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLGFBQWE7QUFBQSxRQUNYLFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxNQUNoQjtBQUFBO0FBQUEsTUFFQSxjQUFjO0FBQUEsUUFDWixRQUFRO0FBQUEsUUFDUixJQUFJO0FBQUEsTUFDTjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
