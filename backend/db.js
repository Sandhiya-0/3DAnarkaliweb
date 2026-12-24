import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANARKALI_COLLECTION } from '../frontend/anarkali-data.js';
import { ANARKALI_WARDROBE_DATA } from '../frontend/wardrobe-data.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || join(__dirname, 'anarkali.db');

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA busy_timeout = 5000;');
try {
  db.exec('PRAGMA journal_mode = WAL;');
} catch {
  // Ignore transient lock during simultaneous first-time boot
}

export const DEFAULT_SITE_SETTINGS = {
  brandName: 'ANARKALI',
  brandSub: 'ATELIER • COUTURE',
  announcement1: 'Grab Extra 5% Off On Prepaid Orders',
  announcement2: 'Buy 2+ and get Flat 20% Off',
  announcement3: 'Complimentary Bespoke Fitting & White-Glove Delivery',
  heroEyebrow: 'TIMELESS GRACE',
  heroHeadline1: 'Elegance in',
  heroHeadline2: 'Every',
  heroHeadlineAccent: 'Twirl',
  heroSubtitle: 'Experience the royal Anarkali fashion journey in Royal Sapphire Silk and Sterling Silver Zari: from majestic haveli entrance to 360° kalidar twirl and bespoke court finale.',
  salonTitle: 'The Couture Salon',
  salonSubtitle: 'Move or swipe across a gown to turn it. Select it to study the work.',
  collectionKicker: 'MUGHAL & RAJPUT COUTURE ARCHIVE',
  collectionTitle: 'Explore The Full 2026 Collection',
  collectionLead: 'Beyond our signature Royal Sapphire gown, discover our full bespoke Anarkali archive across 24 royal silhouettes in Emerald, Pearl Ivory, Crimson Ruby, Haldi Gold, and Velvet Plum with full sidebar filters.',
  calcKicker: 'ATELIER BESPOKE STUDIO',
  calcTitle: 'Royal Kalidar & Flare Calculator',
  calcLead: 'Customize the volume, flare panels, and silhouette geometry of your bespoke Anarkali. Watch silk yardage, stitch hours, and twirl sweep recalculate in real-time.',
  craftKicker: 'MUGHAL ARCHITECTURE • TEXTILE ART',
  craftTitle: 'The Anatomy of Royal Couture',
  craftLead: 'Every stitch honors the grand havelis of Rajasthan and the Mughal court ateliers. Designed with architectural grace, crafted to move like liquid silk.',
  storyQuote: 'An Anarkali is not merely an ensemble; it is motion sculpture. When she twirls in royal sapphire within stone arches, time slows down and history speaks through silver.',
  storyAuthor: 'Anarkali Atelier Master Craftsmen',
  storyRole: 'Royal Court Heritage Collection',
  contactKicker: 'BY APPOINTMENT ONLY',
  contactTitle: 'Experience the Atelier in Person',
  contactLead: 'Private bridal appointments, custom couture fittings, and digital 3D body-mapping consultations available worldwide.',
  contactAddress: 'The Royal Pavilion, Jaipur & London Mayfair',
  contactEmail: 'concierge@anarkaliatelier.com',
  footerTagline: 'Reviving royal Mughal silhouettes for the modern era through cutting-edge 3D textile engineering and timeless Indian craftsmanship.',
  footerCopyright: '© 2026 ANARKALI ATELIER. All rights reserved. Handcrafted Haute Couture.',
  accentGold: '#dfbe76',
  accentSky: '#7ec8ff',
  bgDarkest: '#060b14'
};

export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return timingSafeEqual(derived, keyBuf);
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      kalis INTEGER NOT NULL,
      flare_meters REAL NOT NULL,
      color TEXT NOT NULL,
      color_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      emi_text TEXT NOT NULL,
      image TEXT NOT NULL,
      badge TEXT NOT NULL,
      in_stock INTEGER NOT NULL,
      sizes TEXT NOT NULL,
      craft TEXT NOT NULL,
      fabric TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wardrobe (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      kalis INTEGER NOT NULL,
      flare TEXT NOT NULL,
      fabric TEXT NOT NULL,
      craft TEXT NOT NULL,
      color_name TEXT NOT NULL,
      price TEXT NOT NULL,
      price_num INTEGER NOT NULL,
      emi_text TEXT NOT NULL,
      front_texture TEXT NOT NULL,
      back_texture TEXT NOT NULL,
      base_color INTEGER NOT NULL,
      rack_x REAL NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      email TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      tier TEXT NOT NULL DEFAULT 'Bespoke Atelier Member',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL DEFAULT '',
      shipping_address TEXT NOT NULL DEFAULT '',
      items_json TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL,
      total INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS consultations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      service_interest TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT OR IGNORE INTO products (
        id, sort_order, title, category, kalis, flare_meters, color, color_name,
        price, emi_text, image, badge, in_stock, sizes, craft, fabric, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    ANARKALI_COLLECTION.forEach((p, idx) => {
      insertProduct.run(
        p.id, idx, p.title, p.category, p.kalis, p.flareMeters, p.color, p.colorName,
        p.price, p.emiText, p.image, p.badge, p.inStock ? 1 : 0, JSON.stringify(p.sizes),
        p.craft, p.fabric, p.description
      );
    });
  }

  const wardrobeCount = db.prepare('SELECT COUNT(*) AS count FROM wardrobe').get().count;
  if (wardrobeCount === 0) {
    const insertWardrobe = db.prepare(`
      INSERT OR IGNORE INTO wardrobe (
        id, sort_order, title, category, kalis, flare, fabric, craft, color_name,
        price, price_num, emi_text, front_texture, back_texture, base_color, rack_x, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    Object.values(ANARKALI_WARDROBE_DATA).forEach((w, idx) => {
      insertWardrobe.run(
        w.id, idx, w.title, w.category, w.kalis, w.flare, w.fabric, w.craft, w.colorName,
        w.price, w.priceNum, w.emiText, w.frontTexture, w.backTexture, w.baseColor, w.rackX, w.description
      );
    });
  }

  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)'
  );
  const now = new Date().toISOString();
  for (const [key, value] of Object.entries(DEFAULT_SITE_SETTINGS)) {
    insertSetting.run(key, value, now);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@gmail.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '12345678';
  const existingAdmin = db.prepare('SELECT email FROM admin_users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    db.prepare('INSERT OR IGNORE INTO admin_users (email, password_hash, created_at) VALUES (?, ?, ?)')
      .run(adminEmail, hashPassword(adminPassword), new Date().toISOString());
  }
}

export function getAllSettings() {
  const rows = db.prepare('SELECT key, value FROM site_settings').all();
  const result = { ...DEFAULT_SITE_SETTINGS };
  for (const row of rows) {
    if (row.key in DEFAULT_SITE_SETTINGS) {
      result[row.key] = row.value;
    }
  }
  return result;
}

export function mapProductRow(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    kalis: row.kalis,
    flareMeters: row.flare_meters,
    color: row.color,
    colorName: row.color_name,
    price: row.price,
    emiText: row.emi_text,
    image: row.image,
    badge: row.badge,
    inStock: Boolean(row.in_stock),
    sizes: JSON.parse(row.sizes),
    craft: row.craft,
    fabric: row.fabric,
    description: row.description
  };
}

export function mapWardrobeRow(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    kalis: row.kalis,
    flare: row.flare,
    fabric: row.fabric,
    craft: row.craft,
    colorName: row.color_name,
    price: row.price,
    priceNum: row.price_num,
    emiText: row.emi_text,
    frontTexture: row.front_texture,
    backTexture: row.back_texture,
    baseColor: row.base_color,
    rackX: row.rack_x,
    description: row.description
  };
}

export function mapOrderRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    shippingAddress: row.shipping_address,
    items: JSON.parse(row.items_json),
    subtotal: row.subtotal,
    discount: row.discount,
    total: row.total,
    status: row.status,
    createdAt: row.created_at
  };
}
