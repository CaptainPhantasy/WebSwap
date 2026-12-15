import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    // The Express host in server.ts mounts the built bundle at the root
    // (express.static(distPath)) and falls back to dist/index.html for every
    // other path. A non-root base such as '/webswap/' would emit asset URLs
    // that no mount or proxy serves, so the bundle resolves at "/".
    base: '/',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
