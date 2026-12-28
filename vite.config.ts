import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { brestnikFirst } from './brestnik-first';

// Static pages in public/ (e.g. /strike/) are served by Netlify as folder index.html files.
// Vite dev doesn't do that, so map folder URLs to their index.html locally.
const staticFolderIndex = (prefixes: string[]): Plugin => ({
  name: 'static-folder-index',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [pathname, query = ''] = (req.url ?? '').split('?');
      if (prefixes.some((p) => pathname === p || (pathname.startsWith(`${p}/`) && pathname.endsWith('/')))) {
        req.url = `${pathname.replace(/\/?$/, '/')}index.html${query ? `?${query}` : ''}`;
      }
      next();
    });
  },
});

// The map's full model runs in a sandboxed frame (src/components/BrestnikMap.tsx), which may only read files that are open to everyone.
// Netlify does the same through public/_headers.
const mapIsOpen = (): Plugin => {
  const open = (server: { middlewares: { use: (f: (req: { url?: string }, res: { setHeader: (k: string, v: string) => void }, next: () => void) => void) => void } }) => {
    server.middlewares.use((req, res, next) => {
      if (req.url?.startsWith('/brestnik-map/')) res.setHeader('Access-Control-Allow-Origin', '*');
      next();
    });
  };
  return { name: 'map-is-open', configureServer: open, configurePreviewServer: open };
};

// Working copies that stay in public/ for the local preview and the deck builders,
// but must not be published. netlify.toml sends their old URLs to /strike/.
const LOCAL_ONLY = ['strike/jack', 'strike/v1', 'strike/v2', 'strike/models'];

const dropLocalOnly = (dirs: string[]): Plugin => {
  let outDir = '';
  return {
    name: 'drop-local-only',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      for (const dir of dirs) fs.rmSync(path.join(outDir, dir), { recursive: true, force: true });
    },
  };
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), staticFolderIndex(['/strike', '/brestnik-tour', '/brestnik-map', '/tide-today']), mapIsOpen(), dropLocalOnly(LOCAL_ONLY), brestnikFirst()],
  optimizeDeps: {
    exclude: ['@h8inc/perp-ui'],
  },
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(__dirname, './src') },
      {
        find: /^@h8inc\/perp-ui$/,
        replacement: path.resolve(__dirname, './src/vendor/perp-ui.ts'),
      },
    ],
  },
});
