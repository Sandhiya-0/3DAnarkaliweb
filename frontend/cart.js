/**
 * ANARKALI ATELIER — Royal Bag Page Controller
 * Synchronized with cart-manager.js for real-time quantity, price calculations, and checkout.
 */

import { getCart, removeFromCart, updateQuantity, getCartTotal } from './cart-manager.js';

document.addEventListener('DOMContentLoaded', () => {
  const cartItemsList = document.getElementById('cartItemsList');
  const cartSummaryCard = document.getElementById('cartSummaryCard');
  const summarySubtotal = document.getElementById('summarySubtotal');
  const discountRow = document.getElementById('discountRow');
  const summaryDiscount = document.getElementById('summaryDiscount');
  const summaryTotal = document.getElementById('summaryTotal');
  const proceedCheckoutBtn = document.getElementById('proceedCheckoutBtn');

  function renderCart() {
    const cart = getCart();

    if (!cartItemsList) return;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="cart-empty-state">
          <span class="cart-empty-icon">⚜</span>
          <h2 class="cart-empty-title">Your Royal Bag is Empty</h2>
          <p class="cart-empty-lead">
            Select from our 24 handcrafted Anarkali silhouettes in pure mulberry silk and antique zardozi.
          </p>
          <a href="collection.html" class="atelier-btn-primary" style="display: inline-flex; padding: 0.9rem 2.2rem; border-radius: 40px; text-decoration: none;">
            <span>EXPLORE ROYAL ARCHIVE</span>
          </a>
        </div>
      `;
      if (cartSummaryCard) {
        cartSummaryCard.style.opacity = '0.5';
        cartSummaryCard.style.pointerEvents = 'none';
      }
      if (summarySubtotal) summarySubtotal.textContent = '₹0';
      if (discountRow) discountRow.style.display = 'none';
      if (summaryTotal) summaryTotal.textContent = '₹0';
      return;
    }

    if (cartSummaryCard) {
      cartSummaryCard.style.opacity = '1';
      cartSummaryCard.style.pointerEvents = 'auto';
    }

    let html = '';
    cart.forEach(item => {
      const itemSubtotal = (item.price * item.quantity).toLocaleString('en-IN');
      const itemUnit = item.price.toLocaleString('en-IN');
      html += `
        <div class="cart-item-card" data-id="${item.id}" data-size="${item.size || ''}">
          <div class="cart-item-thumb">
            <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.src='assets/collections/emerald_anarkali.jpg'">
          </div>

          <div class="cart-item-details">
            <div>
              <div class="cart-item-header">
                <div>
                  <h3 class="cart-item-title">${item.title}</h3>
                  <div class="cart-item-kalis">${item.kalis || 24}-Kali Peshwas Flare • ${item.flareMeters || 18.4}m</div>
                </div>
                <button class="cart-item-remove-btn" title="Remove commission" aria-label="Remove item">
                  Remove
                </button>
              </div>

              <div class="cart-item-spec">
                <span>Fabric: ${item.fabric || 'Pure Mulberry Silk'}</span> &bull; 
                <span>Craft: ${item.craft || 'Handcrafted Zardozi'}</span>
              </div>
              <div class="cart-item-spec" style="color: #cad7e6; margin-top: 0.25rem;">
                <span>Fitting: <strong>${item.size || 'Bespoke Custom Fitting'}</strong></span>
              </div>
            </div>

            <div class="cart-item-footer">
              <div class="cart-qty-ctrl">
                <button class="qty-btn qty-minus" aria-label="Decrease quantity" ${item.quantity <= 1 ? 'disabled style="opacity:0.4"' : ''}>−</button>
                <span class="qty-val">${item.quantity}</span>
                <button class="qty-btn qty-plus" aria-label="Increase quantity">+</button>
              </div>

              <div style="text-align: right;">
                <div class="cart-item-price">₹${itemSubtotal}</div>
                ${item.quantity > 1 ? `<div style="font-size: 0.72rem; color: #8fa5c0;">(₹${itemUnit} each)</div>` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
    });

    cartItemsList.innerHTML = html;

    // Attach listeners
    cartItemsList.querySelectorAll('.cart-item-card').forEach(card => {
      const id = card.dataset.id;
      const size = card.dataset.size;

      const minusBtn = card.querySelector('.qty-minus');
      const plusBtn = card.querySelector('.qty-plus');
      const removeBtn = card.querySelector('.cart-item-remove-btn');

      if (minusBtn) {
        minusBtn.addEventListener('click', () => {
          updateQuantity(id, size, -1);
          renderCart();
        });
      }

      if (plusBtn) {
        plusBtn.addEventListener('click', () => {
          updateQuantity(id, size, 1);
          renderCart();
        });
      }

      if (removeBtn) {
        removeBtn.addEventListener('click', () => {
          removeFromCart(id, size);
          renderCart();
        });
      }
    });

    // Update Summary with 20% discount on 2+ items
    const rawTotal = getCartTotal();
    const totalCount = cart.reduce((c, i) => c + i.quantity, 0);

    if (summarySubtotal) summarySubtotal.textContent = `₹${rawTotal.toLocaleString('en-IN')}`;

    if (totalCount >= 2) {
      const discountAmount = Math.round(rawTotal * 0.20);
      const finalAmount = rawTotal - discountAmount;
      if (discountRow) discountRow.style.display = 'flex';
      if (summaryDiscount) summaryDiscount.textContent = `-₹${discountAmount.toLocaleString('en-IN')}`;
      if (summaryTotal) summaryTotal.textContent = `₹${finalAmount.toLocaleString('en-IN')}`;
    } else {
      if (discountRow) discountRow.style.display = 'none';
      if (summaryTotal) summaryTotal.textContent = `₹${rawTotal.toLocaleString('en-IN')}`;
    }
  }

  // Handle Checkout Click
  if (proceedCheckoutBtn) {
    proceedCheckoutBtn.addEventListener('click', () => {
      const cart = getCart();
      if (cart.length === 0) return;

      const userSession = localStorage.getItem('anarkali_patron_session');
      if (!userSession) {
        const proceed = confirm('Would you like to sign in to your Royal Patron Account to record measurements and earn diamond patronage perks? Click OK for Account or Cancel to checkout as Guest.');
        if (proceed) {
          window.location.href = 'account.html';
          return;
        }
      }

      alert('✨ Royal Order Placed!\n\nYour bespoke commission has been assigned to our master couturier. Our concierge will contact you within 2 business hours for precision virtual drape fitting.');
    });
  }

  // Initial render and listen to external changes
  renderCart();
  window.addEventListener('anarkali_cart_updated', renderCart);
});
