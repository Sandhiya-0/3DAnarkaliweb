import express from 'express';
import { randomBytes } from 'node:crypto';
import { mkdirSync, unlinkSync, writeFileSync, existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  db,
  DEFAULT_SITE_SETTINGS,
  getAllSettings,
  hashPassword,
  mapOrderRow,
  mapProductRow,
  mapWardrobeRow,
  verifyPassword
} from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = join(__dirname, 'uploads');
mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_IMAGE_MIMES = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
};
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const slugify = (s) =>
  String(s || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const formatInr = (n) => `₹ ${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const calcEmi = (n) => `₹${Math.round((Number(n) || 0) / 12).toLocaleString('en-IN')}/Mo EMI`;

function parseBearer(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}

function getOptionalUser(req) {
  const token = parseBearer(req);
  if (!token) return null;
  const session = db.prepare('SELECT user_id, expires_at FROM user_sessions WHERE token = ?').get(token);
  if (!session || session.expires_at < Date.now()) {
    if (session) db.prepare('DELETE FROM user_sessions WHERE token = ?').run(token);
    return null;
  }
  const user = db.prepare('SELECT id, name, email, phone, tier, created_at FROM users WHERE id = ?').get(session.user_id);
  return user ? { user, token } : null;
}

function requireUser(req, res, next) {
  const found = getOptionalUser(req);
  if (!found) return res.status(401).json({ error: 'Please sign in to your patron account.' });
  req.user = found.user;
  req.userToken = found.token;
  next();
}

function requireAdmin(req, res, next) {
  const token = parseBearer(req);
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  const session = db.prepare('SELECT email, expires_at FROM admin_sessions WHERE token = ?').get(token);
  if (!session || session.expires_at < Date.now()) {
    if (session) db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
  req.adminEmail = session.email;
  req.adminToken = token;
  next();
}

function validateProductPayload(body, isCreate = true) {
  const title = String(body.title ?? '').trim();
  const category = String(body.category ?? '').trim();
  const kalis = Number(body.kalis);
  const flareMeters = Number(body.flareMeters);
  const color = String(body.color ?? '').trim().toLowerCase();
  const colorName = String(body.colorName ?? '').trim();
  const price = Number(body.price);
  const image = String(body.image ?? '').trim();
  const badge = String(body.badge ?? 'HAUTE COUTURE').trim();
  const inStock = body.inStock !== false && body.inStock !== 0;
  const craft = String(body.craft ?? '').trim();
  const fabric = String(body.fabric ?? '').trim();
  const description = String(body.description ?? '').trim();
  const emiText = String(body.emiText ?? '').trim() || calcEmi(price);
  const sizesRaw = Array.isArray(body.sizes)
    ? body.sizes
    : String(body.sizes ?? 'XS,S,M,L,XL,Bespoke').split(',');
  const sizes = sizesRaw.map((s) => String(s).trim()).filter(Boolean);

  if (!title) return { error: 'Title is required' };
  if (!category) return { error: 'Category is required' };
  if (!Number.isFinite(kalis) || kalis < 4 || kalis > 120) return { error: 'Kalis must be between 4 and 120' };
  if (!Number.isFinite(flareMeters) || flareMeters <= 0) return { error: 'Flare (meters) must be positive' };
  if (!Number.isFinite(price) || price <= 0) return { error: 'Price must be positive' };
  if (!color) return { error: 'Color key is required' };
  if (!colorName) return { error: 'Color name is required' };
  if (!craft) return { error: 'Craft is required' };
  if (!fabric) return { error: 'Fabric is required' };
  if (!description) return { error: 'Description is required' };

  const id = isCreate ? slugify(body.id || title) : String(body.id || '');
  if (isCreate && !id) return { error: 'A valid product ID or title is required' };

  return {
    value: {
      id, title, category, kalis: Math.round(kalis), flareMeters, color, colorName,
      price: Math.round(price), emiText, image, badge: badge || 'HAUTE COUTURE',
      inStock: inStock ? 1 : 0, sizes: JSON.stringify(sizes.length ? sizes : ['Bespoke']),
      craft, fabric, description
    }
  };
}

export function createApiRouter() {
  const router = express.Router();

  // Health check
  router.get('/health', (_req, res) => {
    const products = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
    const wardrobe = db.prepare('SELECT COUNT(*) AS count FROM wardrobe').get().count;
    res.json({ status: 'ok', products, wardrobe });
  });

  // Public site content & theme settings
  router.get('/settings', (_req, res) => {
    res.json(getAllSettings());
  });

  // Public Product catalog with optional filtering & sorting
  router.get('/products', (req, res) => {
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

  router.get('/products/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Product not found' });
    res.json(mapProductRow(row));
  });

  // Public Wardrobe & Couture Salon catalog
  router.get('/wardrobe', (_req, res) => {
    const rows = db.prepare('SELECT * FROM wardrobe ORDER BY sort_order ASC').all();
    const data = {};
    for (const row of rows) data[row.id] = mapWardrobeRow(row);
    res.json(data);
  });

  router.get('/wardrobe/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM wardrobe WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Wardrobe item not found' });
    res.json(mapWardrobeRow(row));
  });

  // -------------------------------------------------------------------------
  // Customer Accounts & Authentication
  // -------------------------------------------------------------------------
  router.post('/auth/register', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const phone = String(req.body?.phone || '').trim();
    if (!name || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid name and email are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must contain at least 6 characters.' });
    }
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const now = new Date().toISOString();
    const info = db.prepare(
      'INSERT INTO users (name, email, phone, tier, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(name, email, phone, 'Bespoke Atelier Member', hashPassword(password), now);
    const userId = Number(info.lastInsertRowid);
    const token = randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 7 * SESSION_TTL_MS;
    db.prepare('INSERT INTO user_sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
    const user = { id: userId, name, email, phone, tier: 'Bespoke Atelier Member', createdAt: now };
    res.status(201).json({ token, user, expiresAt });
  });

  router.post('/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row || !verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 7 * SESSION_TTL_MS;
    db.prepare('DELETE FROM user_sessions WHERE expires_at < ?').run(Date.now());
    db.prepare('INSERT INTO user_sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, row.id, expiresAt);
    const user = { id: row.id, name: row.name, email: row.email, phone: row.phone, tier: row.tier, createdAt: row.created_at };
    res.json({ token, user, expiresAt });
  });

  router.post('/auth/logout', requireUser, (req, res) => {
    db.prepare('DELETE FROM user_sessions WHERE token = ?').run(req.userToken);
    res.json({ ok: true });
  });

  router.get('/auth/me', requireUser, (req, res) => {
    res.json({
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        tier: req.user.tier,
        createdAt: req.user.created_at
      }
    });
  });

  // -------------------------------------------------------------------------
  // Customer Orders (authoritative server-side pricing)
  // -------------------------------------------------------------------------
  router.post('/orders', (req, res) => {
    const found = getOptionalUser(req);
    const b = req.body || {};
    const customerName = String(b.customerName || found?.user?.name || '').trim();
    const customerEmail = String(b.customerEmail || found?.user?.email || '').trim().toLowerCase();
    const customerPhone = String(b.customerPhone || found?.user?.phone || '').trim();
    const shippingAddress = String(b.shippingAddress || '').trim();
    const rawItems = Array.isArray(b.items) ? b.items : [];

    if (!customerName || !customerEmail || !customerEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid name and email are required to place an order.' });
    }
    if (!rawItems.length) {
      return res.status(400).json({ error: 'Your royal bag is empty.' });
    }

    const items = [];
    let totalCount = 0;
    let subtotal = 0;

    for (const raw of rawItems) {
      const id = String(raw?.id || '').trim();
      const qty = Math.max(1, Math.min(20, Math.round(Number(raw?.quantity) || 1)));
      const size = String(raw?.size || 'Bespoke Custom Fitting').trim();
      let dbPrice = null;
      let title = String(raw?.title || 'Bespoke Anarkali').trim();
      let image = String(raw?.image || '').trim();

      const pRow = db.prepare('SELECT title, price, image FROM products WHERE id = ?').get(id);
      if (pRow) {
        dbPrice = pRow.price;
        title = pRow.title;
        image = pRow.image;
      } else if (id.startsWith('wardrobe-')) {
        const wRow = db.prepare('SELECT title, price_num, front_texture FROM wardrobe WHERE id = ?').get(id.slice('wardrobe-'.length));
        if (wRow) {
          dbPrice = wRow.price_num;
          title = wRow.title;
          image = wRow.front_texture;
        }
      }
      const price = dbPrice ?? Math.max(1, Math.round(Number(raw?.price) || 0));
      if (!price) continue;
      items.push({ id, title, size, quantity: qty, price, image });
      totalCount += qty;
      subtotal += price * qty;
    }

    if (!items.length) {
      return res.status(400).json({ error: 'No valid items in order.' });
    }

    const discount = totalCount >= 2 ? Math.round(subtotal * 0.20) : 0;
    const total = subtotal - discount;
    const nextNum = 1001 + db.prepare('SELECT COUNT(*) AS c FROM orders').get().c;
    const orderId = `AA-${nextNum}-${randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO orders (
        id, user_id, customer_name, customer_email, customer_phone, shipping_address,
        items_json, subtotal, discount, total, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId, found?.user?.id ?? null, customerName, customerEmail, customerPhone,
      shippingAddress, JSON.stringify(items), subtotal, discount, total, 'Pending', now
    );

    const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    res.status(201).json(mapOrderRow(created));
  });

  router.get('/orders/mine', requireUser, (req, res) => {
    const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = ? ORDER BY created_at DESC')
      .all(req.user.id, req.user.email.toLowerCase());
    res.json({ items: rows.map(mapOrderRow) });
  });

  // -------------------------------------------------------------------------
  // Consultations & Newsletter
  // -------------------------------------------------------------------------
  router.post('/consultations', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const serviceInterest = String(req.body?.serviceInterest || 'sapphire-anarkali').trim();
    if (!name || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid name and email.' });
    }
    const now = new Date().toISOString();
    const info = db.prepare(
      'INSERT INTO consultations (name, email, service_interest, status, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(name, email, serviceInterest, 'New', now);
    res.status(201).json({ id: Number(info.lastInsertRowid), name, email, serviceInterest, status: 'New', createdAt: now });
  });

  router.post('/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    const now = new Date().toISOString();
    db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email, created_at) VALUES (?, ?)').run(email, now);
    res.status(201).json({ ok: true, email });
  });

  // -------------------------------------------------------------------------
  // Admin Authentication
  // -------------------------------------------------------------------------
  router.post('/admin/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = db.prepare('SELECT email, password_hash FROM admin_users WHERE email = ?').get(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = randomBytes(32).toString('hex');
    const expiresAt = Date.now() + SESSION_TTL_MS;
    db.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').run(Date.now());
    db.prepare('INSERT INTO admin_sessions (token, email, expires_at) VALUES (?, ?, ?)').run(token, user.email, expiresAt);
    res.json({ token, email: user.email, expiresAt });
  });

  router.post('/admin/logout', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(req.adminToken);
    res.json({ ok: true });
  });

  router.get('/admin/me', requireAdmin, (req, res) => {
    res.json({ email: req.adminEmail });
  });

  // Admin Overview Stats
  router.get('/admin/stats', requireAdmin, (_req, res) => {
    const pStats = db.prepare(`
      SELECT
        COUNT(*) AS totalProducts,
        SUM(CASE WHEN in_stock = 1 THEN 1 ELSE 0 END) AS inStock,
        SUM(CASE WHEN in_stock = 0 THEN 1 ELSE 0 END) AS outOfStock,
        COALESCE(AVG(price), 0) AS avgPrice
      FROM products
    `).get();
    const wardrobeCount = db.prepare('SELECT COUNT(*) AS count FROM wardrobe').get().count;
    const oStats = db.prepare('SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue FROM orders').get();
    const consultationsCount = db.prepare('SELECT COUNT(*) AS count FROM consultations').get().count;
    const subscribersCount = db.prepare('SELECT COUNT(*) AS count FROM newsletter_subscribers').get().count;
    const customersCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    const categories = db.prepare(`
      SELECT category, COUNT(*) AS count FROM products GROUP BY category ORDER BY count DESC
    `).all();
    res.json({
      totalProducts: pStats.totalProducts || 0,
      inStock: pStats.inStock || 0,
      outOfStock: pStats.outOfStock || 0,
      avgPrice: Math.round(pStats.avgPrice || 0),
      wardrobeCount,
      ordersCount: oStats.count || 0,
      totalRevenue: oStats.revenue || 0,
      consultationsCount,
      subscribersCount,
      customersCount,
      categories
    });
  });

  // Admin Orders & Customers
  router.get('/admin/orders', requireAdmin, (_req, res) => {
    const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    res.json({ items: rows.map(mapOrderRow) });
  });

  router.put('/admin/orders/:id', requireAdmin, (req, res) => {
    const allowed = new Set(['Pending', 'Confirmed', 'In Production', 'Shipped', 'Delivered', 'Cancelled']);
    const status = String(req.body?.status || '').trim();
    if (!allowed.has(status)) return res.status(400).json({ error: 'Invalid order status' });
    const info = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Order not found' });
    res.json(mapOrderRow(db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id)));
  });

  router.get('/admin/customers', requireAdmin, (_req, res) => {
    const rows = db.prepare(`
      SELECT u.id, u.name, u.email, u.phone, u.tier, u.created_at,
        (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)) AS orderCount
      FROM users u
      ORDER BY u.created_at DESC
    `).all();
    res.json({ items: rows });
  });

  // Admin Consultations & Newsletter
  router.get('/admin/consultations', requireAdmin, (_req, res) => {
    const rows = db.prepare('SELECT id, name, email, service_interest AS serviceInterest, status, created_at AS createdAt FROM consultations ORDER BY created_at DESC').all();
    res.json({ items: rows });
  });

  router.put('/admin/consultations/:id', requireAdmin, (req, res) => {
    const allowed = new Set(['New', 'Contacted', 'Scheduled', 'Closed']);
    const status = String(req.body?.status || '').trim();
    if (!allowed.has(status)) return res.status(400).json({ error: 'Invalid consultation status' });
    const info = db.prepare('UPDATE consultations SET status = ? WHERE id = ?').run(status, Number(req.params.id));
    if (info.changes === 0) return res.status(404).json({ error: 'Consultation not found' });
    res.json({ ok: true, id: Number(req.params.id), status });
  });

  router.delete('/admin/consultations/:id', requireAdmin, (req, res) => {
    const info = db.prepare('DELETE FROM consultations WHERE id = ?').run(Number(req.params.id));
    if (info.changes === 0) return res.status(404).json({ error: 'Consultation not found' });
    res.json({ ok: true });
  });

  router.get('/admin/newsletter', requireAdmin, (_req, res) => {
    const rows = db.prepare('SELECT id, email, created_at AS createdAt FROM newsletter_subscribers ORDER BY created_at DESC').all();
    res.json({ items: rows });
  });

  router.delete('/admin/newsletter/:id', requireAdmin, (req, res) => {
    const info = db.prepare('DELETE FROM newsletter_subscribers WHERE id = ?').run(Number(req.params.id));
    if (info.changes === 0) return res.status(404).json({ error: 'Subscriber not found' });
    res.json({ ok: true });
  });

  // Admin Site Content & Theme Settings
  router.put('/admin/settings', requireAdmin, (req, res) => {
    const body = req.body || {};
    const upsert = db.prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `);
    const now = new Date().toISOString();
    const colorKeys = new Set(['accentGold', 'accentSky', 'bgDarkest']);
    for (const [key, rawVal] of Object.entries(body)) {
      if (!(key in DEFAULT_SITE_SETTINGS)) continue;
      const val = String(rawVal ?? '').trim();
      if (colorKeys.has(key) && val && !/^#[0-9a-fA-F]{3,8}$/.test(val)) {
        return res.status(400).json({ error: `Invalid hex color for ${key}` });
      }
      upsert.run(key, val, now);
    }
    res.json(getAllSettings());
  });

  router.post('/admin/settings/reset', requireAdmin, (_req, res) => {
    const upsert = db.prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `);
    const now = new Date().toISOString();
    for (const [key, value] of Object.entries(DEFAULT_SITE_SETTINGS)) {
      upsert.run(key, value, now);
    }
    res.json(getAllSettings());
  });

  // Admin Image Upload & Remove
  router.post('/admin/upload', requireAdmin, (req, res) => {
    const { filename, dataUrl } = req.body || {};
    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(String(dataUrl || ''));
    if (!match) {
      return res.status(400).json({ error: 'Invalid image data. Please select a JPG, PNG, WebP, or GIF image.' });
    }
    const mime = match[1].toLowerCase();
    const ext = ALLOWED_IMAGE_MIMES[mime];
    if (!ext) {
      return res.status(400).json({ error: 'Unsupported image format. Allowed: JPG, PNG, WebP, GIF.' });
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
      return res.status(400).json({ error: 'Image must be smaller than 8 MB.' });
    }
    const base = slugify(String(filename || 'image').replace(/\.[^.]+$/, '')) || 'image';
    const safeName = `${base}-${Date.now()}-${randomBytes(3).toString('hex')}.${ext}`;
    writeFileSync(join(UPLOADS_DIR, safeName), buffer);
    res.status(201).json({ url: `/uploads/${safeName}`, filename: safeName });
  });

  router.delete('/admin/upload/:filename', requireAdmin, (req, res) => {
    const raw = String(req.params.filename || '');
    const safe = basename(raw);
    if (!safe || safe !== raw || !/^[a-z0-9._-]+$/i.test(safe)) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const full = join(UPLOADS_DIR, safe);
    if (!existsSync(full)) {
      return res.status(404).json({ error: 'Uploaded image not found' });
    }
    unlinkSync(full);
    res.json({ ok: true, filename: safe });
  });

  // Admin Product CRUD
  router.post('/admin/products', requireAdmin, (req, res) => {
    const { error, value } = validateProductPayload(req.body || {}, true);
    if (error) return res.status(400).json({ error });

    const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(value.id);
    if (exists) return res.status(409).json({ error: `A product with id "${value.id}" already exists` });

    const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM products').get().m;
    db.prepare(`
      INSERT INTO products (
        id, sort_order, title, category, kalis, flare_meters, color, color_name,
        price, emi_text, image, badge, in_stock, sizes, craft, fabric, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      value.id, maxSort + 1, value.title, value.category, value.kalis, value.flareMeters,
      value.color, value.colorName, value.price, value.emiText, value.image, value.badge,
      value.inStock, value.sizes, value.craft, value.fabric, value.description
    );
    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(value.id);
    res.status(201).json(mapProductRow(created));
  });

  router.put('/admin/products/:id', requireAdmin, (req, res) => {
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found' });

    const merged = { ...mapProductRow(existing), ...(req.body || {}), id: req.params.id };
    const { error, value } = validateProductPayload(merged, false);
    if (error) return res.status(400).json({ error });

    db.prepare(`
      UPDATE products SET
        title = ?, category = ?, kalis = ?, flare_meters = ?, color = ?, color_name = ?,
        price = ?, emi_text = ?, image = ?, badge = ?, in_stock = ?, sizes = ?,
        craft = ?, fabric = ?, description = ?
      WHERE id = ?
    `).run(
      value.title, value.category, value.kalis, value.flareMeters, value.color, value.colorName,
      value.price, value.emiText, value.image, value.badge, value.inStock, value.sizes,
      value.craft, value.fabric, value.description, req.params.id
    );
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    res.json(mapProductRow(updated));
  });

  router.delete('/admin/products/:id', requireAdmin, (req, res) => {
    const result = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Product not found' });
    res.json({ ok: true, id: req.params.id });
  });

  // Admin Wardrobe Update
  router.put('/admin/wardrobe/:id', requireAdmin, (req, res) => {
    const existing = db.prepare('SELECT * FROM wardrobe WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Wardrobe item not found' });

    const cur = mapWardrobeRow(existing);
    const b = req.body || {};
    const title = String(b.title ?? cur.title).trim();
    const category = String(b.category ?? cur.category).trim();
    const kalis = Number(b.kalis ?? cur.kalis);
    const flare = String(b.flare ?? cur.flare).trim();
    const fabric = String(b.fabric ?? cur.fabric).trim();
    const craft = String(b.craft ?? cur.craft).trim();
    const colorName = String(b.colorName ?? cur.colorName).trim();
    const priceNum = Number(b.priceNum ?? cur.priceNum);
    const price = String(b.price ?? '').trim() || formatInr(priceNum);
    const emiText = String(b.emiText ?? cur.emiText).trim() || `${calcEmi(priceNum)} Available`;
    const description = String(b.description ?? cur.description).trim();
    const frontTexture = String(b.frontTexture ?? cur.frontTexture).trim();
    const backTexture = String(b.backTexture ?? cur.backTexture).trim();

    if (!title || !category || !fabric || !craft || !colorName || !description) {
      return res.status(400).json({ error: 'All text fields are required' });
    }
    if (!Number.isFinite(kalis) || kalis < 4 || kalis > 120) {
      return res.status(400).json({ error: 'Kalis must be between 4 and 120' });
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      return res.status(400).json({ error: 'Price must be positive' });
    }

    db.prepare(`
      UPDATE wardrobe SET
        title = ?, category = ?, kalis = ?, flare = ?, fabric = ?, craft = ?,
        color_name = ?, price = ?, price_num = ?, emi_text = ?, front_texture = ?, back_texture = ?, description = ?
      WHERE id = ?
    `).run(
      title, category, Math.round(kalis), flare, fabric, craft,
      colorName, price, Math.round(priceNum), emiText, frontTexture, backTexture, description, req.params.id
    );
    const updated = db.prepare('SELECT * FROM wardrobe WHERE id = ?').get(req.params.id);
    res.json(mapWardrobeRow(updated));
  });

  router.use((_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  return router;
}
