import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createStudioVitePlugins } from './cli/server-api.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '..');
const ASSETS_ROOT = process.env.MOTION_LIBRARY_DIR
  ? path.resolve(process.env.MOTION_LIBRARY_DIR)
  : fs.existsSync(path.join(WORKSPACE_ROOT, 'assets'))
    ? path.join(WORKSPACE_ROOT, 'assets')
    : path.join(WORKSPACE_ROOT, '素材库');

export default defineConfig({
  root: __dirname,
  plugins: [
    react(),
    tailwindcss(),
    ...createStudioVitePlugins(),
  ],
  resolve: {
    alias: {
      '@core': path.resolve(WORKSPACE_ROOT, 'studio-core/engine'),
      '@kit': path.resolve(WORKSPACE_ROOT, 'video-ui-kit'),
      '@ui-repos': path.resolve(ASSETS_ROOT, 'local-library'),
      '@assets': ASSETS_ROOT,
      'react/jsx-dev-runtime': path.resolve(__dirname, 'node_modules/react/jsx-dev-runtime.js'),
      'react/jsx-runtime': path.resolve(__dirname, 'node_modules/react/jsx-runtime.js'),
      'react-dom/client': path.resolve(__dirname, 'node_modules/react-dom/client.js'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
      react: path.resolve(__dirname, 'node_modules/react'),
      'lucide-react': path.resolve(__dirname, 'node_modules/lucide-react'),
    },
    dedupe: ['react', 'react-dom'],
  },
  server: {
    host: '127.0.0.1',
    port: 4173,
    cors: true,
    watch: {
      ignored: ['**/.studio/**', '**/out/**', '**/exports/**', '**/storyboard.json'],
    },
    fs: {
      allow: [WORKSPACE_ROOT],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        studio: path.resolve(__dirname, 'index.html'),
        player: path.resolve(__dirname, 'player.html'),
      },
    },
  },
});
