import express from 'express';
import { dirname, join } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initDatabase } from './db.js';
import { createApiRouter, UPLOADS_DIR } from './api.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;

initDatabase();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '15mb' }));

app.use('/api', createApiRouter());
app.use('/uploads', express.static(UPLOADS_DIR));

// Serve built storefront (dist/) on port 3001
const distDir = join(__dirname, '..', 'dist');
if (existsSync(distDir)) {
  app.use(express.static(distDir));
} else {
  app.get('/', (_req, res) => {
    res.json({
      message: 'Anarkali Atelier API is running. Run "npm run build" to serve the storefront here, or "npm run dev" for Vite.',
      endpoints: ['/api/health', '/api/settings', '/api/products', '/api/wardrobe']
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Anarkali Atelier Storefront & API listening on http://127.0.0.1:${PORT}`);
});
