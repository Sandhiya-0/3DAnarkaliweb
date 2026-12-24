import express from 'express';
import { dirname, join } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, initDatabase, mapProductRow, mapWardrobeRow } from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;

initDatabase();

const app = express();
app.disable('x-powered-by');
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  const products = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  const wardrobe = db.prepare('SELECT COUNT(*) AS count FROM wardrobe').get().count;
  res.json({ status: 'ok', products, wardrobe });
});

// Product catalog with optional filtering & sorting
app.get('/api/products', (req, res) => {
  const { q, category, color, craft, kalis, minPrice, maxPrice, inStock, sort } = req.query;
  const clauses = [];
  const params = [];

  if (typeof q === 'string' && q.trim()) {
    const like = `%${q.trim().toLowerCase()}%`;
    clauses.push(`(
      LOWER(title) LIKE ? OR LOWER(color) LIKE ? OR LOWER(color_name) LIKE ? OR
      LOWER(category) LIKE ? OR LOWER(craft) LIKE ? OR LOWER(fabric) LIKE ? OR
      LOWER(description) LIKE ? OR CAST(kalis AS TEXT) LIKE ?
    )`);
    params.push(like, like, like, like, like, like, like, like);
  }
  if (typeof category === 'string' && category.trim()) {
    clauses.push('LOWER(category) = ?');
    params.push(category.trim().toLowerCase());
  }
  if (typeof color === 'string' && color.trim()) {
    clauses.push('LOWER(color) = ?');
    params.push(color.trim().toLowerCase());
  }
  if (typeof craft === 'string' && craft.trim()) {
    clauses.push('LOWER(craft) LIKE ?');
    params.push(`%${craft.trim().toLowerCase()}%`);
  }
  if (kalis !== undefined && Number.isFinite(Number(kalis))) {
    clauses.push('kalis = ?');
    params.push(Number(kalis));
  }
  if (minPrice !== undefined && Number.isFinite(Number(minPrice))) {
    clauses.push('price >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && Number.isFinite(Number(maxPrice))) {
    clauses.push('price <= ?');
    params.push(Number(maxPrice));
  }
  if (inStock === 'true' || inStock === '1') {
    clauses.push('in_stock = 1');
  } else if (inStock === 'false' || inStock === '0') {
    clauses.push('in_stock = 0');
  }

  const sortMap = {
    'price-asc': 'price ASC',
    'price-desc': 'price DESC',
    'flare-desc': 'flare_meters DESC',
    'kalis-desc': 'kalis DESC'
  };
  const orderBy = sortMap[sort] || 'sort_order ASC';
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM products ${where} ORDER BY ${orderBy}`).all(...params);
  const items = rows.map(mapProductRow);

  res.json({ items, total: items.length });
});

app.get('/api/products/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(mapProductRow(row));
});

// Wardrobe & Couture Salon catalog (object keyed by dress id, preserving original order)
app.get('/api/wardrobe', (_req, res) => {
  const rows = db.prepare('SELECT * FROM wardrobe ORDER BY sort_order ASC').all();
  const data = {};
  for (const row of rows) {
    data[row.id] = mapWardrobeRow(row);
  }
  res.json(data);
});

app.get('/api/wardrobe/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM wardrobe WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: 'Wardrobe item not found' });
  }
  res.json(mapWardrobeRow(row));
});

// 404 for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Optional static hosting for production builds
const distDir = join(__dirname, '..', 'dist');
if ((process.env.SERVE_STATIC === '1' || process.env.NODE_ENV === 'production') && existsSync(distDir)) {
  app.use(express.static(distDir));
}

// Error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Anarkali Atelier API listening on http://127.0.0.1:${PORT}`);
});
