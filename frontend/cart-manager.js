/**
 * ANARKALI ATELIER — Royal Cart State & Storage Manager
 * Real-time cart synchronization, quantity adjustments, and header badge updates
 */

const CART_STORAGE_KEY = 'anarkali_cart_v1';

// Seed default item if first time visitor so cart is immediately demonstrable
function getInitialCart() {
  return [
    {
      id: 'noor-emerald',
      title: 'The Noor-e-Jahan Emerald Peshwas',
      category: 'Peshwas',
      kalis: 24,
      flareMeters: 18.4,
      color: 'emerald',
      colorName: 'Royal Emerald',
      price: 325000,
      quantity: 1,
      size: 'Bespoke Custom Fitting',
      image: 'assets/collections/emerald_anarkali.jpg',
      badge: '24-KALI FLARE',
      craft: 'Antique Gold Zardozi',
      fabric: 'Pure Mulberry Silk & Brocade'
    }
  ];
}

export function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      const initial = getInitialCart();
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Error reading royal cart:', e);
    return getInitialCart();
  }
}

export function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateHeaderCartBadges();
    window.dispatchEvent(new CustomEvent('anarkali_cart_updated', { detail: { cart } }));
  } catch (e) {
    console.error('Error saving royal cart:', e);
  }
}

export function addToCart(item, size = 'Bespoke Custom Fitting') {
  const cart = getCart();
  const existing = cart.find(i => i.id === item.id && i.size === size);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: item.id,
      title: item.title,
      category: item.category || 'Kalidar',
      kalis: item.kalis || 24,
      flareMeters: item.flareMeters || 18.4,
      color: item.color || 'sapphire',
      colorName: item.colorName || 'Royal Sapphire',
      price: item.price || 325000,
      quantity: 1,
      size: size,
      image: item.image,
      badge: item.badge || 'HAUTE COUTURE',
      craft: item.craft || 'Zardozi & Dabka',
      fabric: item.fabric || 'Pure Mulberry Silk'
    });
  }
  saveCart(cart);
}

export function removeFromCart(id, size) {
  let cart = getCart();
  if (size) {
    cart = cart.filter(i => !(i.id === id && i.size === size));
  } else {
    cart = cart.filter(i => i.id !== id);
  }
  saveCart(cart);
}

export function updateQuantity(id, size, change) {
  const cart = getCart();
  const item = cart.find(i => i.id === id && (!size || i.size === size));
  if (item) {
    item.quantity = Math.max(1, item.quantity + change);
    saveCart(cart);
  }
}

export function clearCart() {
  saveCart([]);
}

export function getCartTotal() {
  const cart = getCart();
  return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

export function getCartCount() {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
}

export function updateHeaderCartBadges() {
  const count = getCartCount();
  const badges = document.querySelectorAll('.cart-badge-count, #headerCartCount');
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'flex' : 'none';
  });
}

// Auto update on DOM load and cross-tab storage
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', updateHeaderCartBadges);
  window.addEventListener('storage', (e) => {
    if (e.key === CART_STORAGE_KEY) {
      updateHeaderCartBadges();
      window.dispatchEvent(new CustomEvent('anarkali_cart_updated', { detail: { cart: getCart() } }));
    }
  });
}
