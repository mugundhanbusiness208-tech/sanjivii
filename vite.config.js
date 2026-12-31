import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'public-rewrite-middleware',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url.startsWith('/public/')) {
            req.url = req.url.substring(7);
          }
          next();
        });
      }
    }
  ],
  server: {
    port: 5173,
    open: true,
    host: true,
    // raw footage gets copied in here; watching a half-copied file crashes the server
    watch: { ignored: ['**/assets_src/**', '**/dist/**'] }
  }
});

