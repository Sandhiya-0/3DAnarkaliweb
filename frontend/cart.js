/**
 * ANARKALI ATELIER — Royal Bag Page Controller
 * Synchronized with cart-manager.js for real-time quantity, price calculations, and checkout.
 */

import { getCart, removeFromCart, updateQuantity, getCartTotal, clearCart } from './cart-manager.js';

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

  // Handle Checkout Click with real backend order modal
  if (proceedCheckoutBtn) {
    proceedCheckoutBtn.addEventListener('click', () => {
      const cart = getCart();
      if (cart.length === 0) return;

      let dlg = document.getElementById('checkoutDialog');
      if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'checkoutDialog';
        dlg.style.cssText = `
          margin:auto; width:min(480px,94vw); background:#091529; color:#f6f2e8;
          border:1px solid rgba(223,190,118,0.5); border-radius:16px; padding:1.6rem;
          box-shadow:0 24px 60px rgba(0,0,0,0.85); font-family:var(--font-sans);
        `;
        dlg.innerHTML = `
          <form id="checkoutForm" style="display:flex; flex-direction:column; gap:0.85rem;">
            <h2 style="font-family:var(--font-serif); color:#dfbe76; font-size:1.4rem; margin-bottom:0.2rem;">Complete Royal Order</h2>
            <p style="font-size:0.82rem; color:#9fb2c9; margin-bottom:0.25rem;">Enter your concierge contact details to record this bespoke order.</p>
            <label style="display:flex; flex-direction:column; gap:0.3rem; font-size:0.78rem; color:#cad7e6;">
              Full Name *
              <input id="coName" required style="padding:0.65rem; border-radius:8px; border:1px solid rgba(202,215,230,0.2); background:#050b16; color:#fff;">
            </label>
            <label style="display:flex; flex-direction:column; gap:0.3rem; font-size:0.78rem; color:#cad7e6;">
              Email *
              <input id="coEmail" type="email" required style="padding:0.65rem; border-radius:8px; border:1px solid rgba(202,215,230,0.2); background:#050b16; color:#fff;">
            </label>
            <label style="display:flex; flex-direction:column; gap:0.3rem; font-size:0.78rem; color:#cad7e6;">
              Phone
              <input id="coPhone" type="tel" style="padding:0.65rem; border-radius:8px; border:1px solid rgba(202,215,230,0.2); background:#050b16; color:#fff;">
            </label>
            <label style="display:flex; flex-direction:column; gap:0.3rem; font-size:0.78rem; color:#cad7e6;">
              Delivery Address
              <textarea id="coAddress" rows="2" style="padding:0.65rem; border-radius:8px; border:1px solid rgba(202,215,230,0.2); background:#050b16; color:#fff;"></textarea>
            </label>
            <p id="coError" style="color:#f27c85; font-size:0.8rem; display:none;"></p>
            <div style="display:flex; justify-content:flex-end; gap:0.65rem; margin-top:0.4rem;">
              <button type="button" id="coCancel" style="padding:0.6rem 1.1rem; border-radius:24px; border:1px solid rgba(223,190,118,0.45); background:transparent; color:#f5e4be; cursor:pointer;">Cancel</button>
              <button type="submit" id="coSubmit" style="padding:0.6rem 1.35rem; border-radius:24px; border:none; background:linear-gradient(135deg,#f0d797,#c89f4e); color:#081020; font-weight:600; cursor:pointer;">Place Order</button>
            </div>
          </form>
        `;
        document.body.appendChild(dlg);
        dlg.querySelector('#coCancel').addEventListener('click', () => dlg.close());
        dlg.querySelector('#checkoutForm').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const errEl = dlg.querySelector('#coError');
          errEl.style.display = 'none';
          const token = localStorage.getItem('anarkali_patron_token') || '';
          const headers = { 'Content-Type': 'application/json' };
          if (token) headers.Authorization = `Bearer ${token}`;
          try {
            const res = await fetch('/api/orders', {
              method: 'POST',
              headers,
              body: JSON.stringify({
                customerName: dlg.querySelector('#coName').value.trim(),
                customerEmail: dlg.querySelector('#coEmail').value.trim(),
                customerPhone: dlg.querySelector('#coPhone').value.trim(),
                shippingAddress: dlg.querySelector('#coAddress').value.trim(),
                items: getCart().map((i) => ({ id: i.id, title: i.title, size: i.size, quantity: i.quantity, price: i.price, image: i.image }))
              })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Could not place order.');
            clearCart();
            renderCart();
            dlg.close();
            alert(`✨ Royal Order Placed!\n\nOrder ID: ${data.id}\nTotal: ₹${Number(data.total).toLocaleString('en-IN')}\n\nOur concierge will contact you shortly for your bespoke fitting.`);
          } catch (err) {
            errEl.textContent = err.message;
            errEl.style.display = 'block';
          }
        });
      }

      try {
        const user = JSON.parse(localStorage.getItem('anarkali_patron_session') || 'null');
        if (user) {
          dlg.querySelector('#coName').value = user.name || '';
          dlg.querySelector('#coEmail').value = user.email || '';
          dlg.querySelector('#coPhone').value = user.phone || '';
        }
      } catch {}
      dlg.showModal();
    });
  }

  // Initial render and listen to external changes
  renderCart();
  window.addEventListener('anarkali_cart_updated', renderCart);
});
