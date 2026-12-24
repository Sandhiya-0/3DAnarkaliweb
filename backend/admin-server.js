import express from 'express';
import { dirname, join } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initDatabase } from './db.js';
import { createApiRouter, UPLOADS_DIR } from './api.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ADMIN_PORT = Number(process.env.ADMIN_PORT) || 4000;

initDatabase();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '15mb' }));

// Mount shared API routes directly against the same SQLite DB
app.use('/api', createApiRouter());
app.use('/uploads', express.static(UPLOADS_DIR));

const distDir = join(__dirname, '..', 'dist');
const frontendDir = join(__dirname, '..', 'frontend');

// Serve built admin assets from dist/ when available, falling back to frontend/
if (existsSync(join(distDir, 'admin.html'))) {
  app.get(['/', '/admin', '/admin.html'], (_req, res) => {
    res.sendFile(join(distDir, 'admin.html'));
  });
  app.use('/assets', express.static(join(distDir, 'assets')));
} else {
  app.get(['/', '/admin', '/admin.html'], (_req, res) => {
    res.sendFile(join(frontendDir, 'admin.html'));
  });
  app.get('/admin.css', (_req, res) => res.sendFile(join(frontendDir, 'admin.css')));
  app.get('/admin.js', (_req, res) => res.sendFile(join(frontendDir, 'admin.js')));
  app.use('/assets', express.static(join(frontendDir, 'public', 'assets')));
}

app.use((err, _req, res, _next) => {
  console.error('Admin server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(ADMIN_PORT, '127.0.0.1', () => {
  console.log(`Anarkali Atelier Admin Console listening on http://127.0.0.1:${ADMIN_PORT}`);
});
