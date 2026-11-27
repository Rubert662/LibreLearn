import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootCoursesDir = path.resolve(__dirname, '..', '..', 'courses');
const basePath = process.env.GITHUB_PAGES === 'true' ? '/LibreLearn/' : '/';

function libreLearnCoursesPlugin(): Plugin {
  return {
    name: 'librelearn-courses-plugin',
    configureServer(server) {
      server.middlewares.use('/courses', (req, res, next) => {
        const cleanUrl = (req.url || '/').split('?')[0].replace(/^\/+/, '');
        if (!cleanUrl || cleanUrl.includes('..')) return next();
        const target = path.join(rootCoursesDir, cleanUrl);
        if (fs.existsSync(target) && fs.statSync(target).isFile()) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(fs.readFileSync(target, 'utf8'));
          return;
        }
        next();
      });
    },
    closeBundle() {
      const outDir = path.resolve(__dirname, 'dist', 'courses');
      if (!fs.existsSync(rootCoursesDir)) return;
      fs.mkdirSync(outDir, { recursive: true });
      for (const file of fs.readdirSync(rootCoursesDir)) {
        if (file.endsWith('.json')) {
          fs.copyFileSync(path.join(rootCoursesDir, file), path.join(outDir, file));
        }
      }
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [react(), libreLearnCoursesPlugin()],
  server: {
    port: 5173,
    strictPort: true,
  },
});
