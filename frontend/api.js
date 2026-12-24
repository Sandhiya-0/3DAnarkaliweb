/**
 * Lightweight Catalog API client.
 * Fetches from the Express + SQLite backend (/api/*) and falls back to the
 * bundled local datasets if the backend is offline (e.g., static preview).
 */
import { ANARKALI_COLLECTION } from './anarkali-data.js';
import { ANARKALI_WARDROBE_DATA } from './wardrobe-data.js';

async function getJson(url, timeoutMs = 1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchProducts(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  try {
    const data = await getJson(`/api/products${suffix}`);
    if (Array.isArray(data?.items)) return data.items;
  } catch {
    // Backend unavailable; fall back to static dataset
  }
  return ANARKALI_COLLECTION;
}

export async function fetchWardrobe() {
  try {
    const data = await getJson('/api/wardrobe');
    if (data && typeof data === 'object' && Object.keys(data).length > 0) {
      return data;
    }
  } catch {
    // Backend unavailable; fall back to static dataset
  }
  return ANARKALI_WARDROBE_DATA;
}

export async function fetchSettings() {
  try {
    const data = await getJson('/api/settings');
    if (data && typeof data === 'object') return data;
  } catch {
    // Backend unavailable; keep static HTML content
  }
  return null;
}
