import { DatabaseSync } from 'node:sqlite';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANARKALI_COLLECTION } from '../frontend/anarkali-data.js';
import { ANARKALI_WARDROBE_DATA } from '../frontend/wardrobe-data.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || join(__dirname, 'anarkali.db');

export const db = new DatabaseSync(DB_PATH);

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
  `);

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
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
      INSERT INTO wardrobe (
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
