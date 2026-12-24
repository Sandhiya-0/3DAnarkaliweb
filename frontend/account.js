/**
 * ANARKALI ATELIER — Patron Account Controller
 * Connected to /api/auth/* and /api/orders/mine backed by SQLite.
 */

const USER_SESSION_KEY = 'anarkali_patron_session';
const USER_TOKEN_KEY = 'anarkali_patron_token';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const toggleRegisterBtn = document.getElementById('toggleRegisterBtn');
  const registerFormWrap = document.getElementById('registerFormWrap');
  const authSection = document.getElementById('authSection');
  const userDashboardView = document.getElementById('userDashboardView');
  const patronGreeting = document.getElementById('patronGreeting');
  const patronEmailDisplay = document.getElementById('patronEmailDisplay');
  const logoutBtn = document.getElementById('logoutBtn');
  const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
  const accountHeading = document.getElementById('accountHeading');

  async function api(url, options = {}) {
    const token = localStorage.getItem(USER_TOKEN_KEY) || '';
    const headers = { ...(options.headers || {}) };
    if (options.body) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  function saveSession(token, user) {
    localStorage.setItem(USER_TOKEN_KEY, token);
    localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(USER_TOKEN_KEY);
    localStorage.removeItem(USER_SESSION_KEY);
  }

  // Check existing session with backend
  checkSession();

  if (toggleRegisterBtn && registerFormWrap) {
    toggleRegisterBtn.addEventListener('click', () => {
      const isVisible = registerFormWrap.classList.contains('active');
      if (isVisible) {
        registerFormWrap.classList.remove('active');
        toggleRegisterBtn.textContent = 'REGISTER';
      } else {
        registerFormWrap.classList.add('active');
        toggleRegisterBtn.textContent = 'CLOSE REGISTRATION';
        document.getElementById('regFullName')?.focus();
      }
    });
  }

  // Real Login
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      try {
        const data = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        saveSession(data.token, data.user);
        showToast(`Welcome back, ${data.user.name}`);
        await renderDashboard(data.user);
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  // Real Registration
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('regFullName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value;
      const phone = document.getElementById('regPhone')?.value.trim() || '';
      try {
        const data = await api('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, phone })
        });
        saveSession(data.token, data.user);
        showToast(`Royal Patronage registered for ${data.user.name}`);
        await renderDashboard(data.user);
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Please contact concierge@anarkaliatelier.com to reset your password.');
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
      clearSession();
      showToast('You have safely signed out of your royal patronage account.');
      showAuthForms();
    });
  }

  async function checkSession() {
    const token = localStorage.getItem(USER_TOKEN_KEY);
    if (!token) {
      showAuthForms();
      return;
    }
    try {
      const data = await api('/api/auth/me');
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(data.user));
      await renderDashboard(data.user);
    } catch {
      clearSession();
      showAuthForms();
    }
  }

  async function renderOrders() {
    const cards = userDashboardView?.querySelectorAll('.dashboard-card');
    const ordersCard = cards?.[1];
    if (!ordersCard) return;
    try {
      const { items } = await api('/api/orders/mine');
      const body = ordersCard.querySelector('div');
      if (!body) return;
      if (!items.length) {
        body.innerHTML = `
          <p style="color:#8fa5c0; font-size:0.84rem;">You have no placed orders yet.</p>
          <a href="collection.html" class="auth-forgot-link" style="align-self:flex-start; margin-top:0.4rem;">Explore Archive for New Commissions →</a>
        `;
        return;
      }
      body.innerHTML = items.map((o) => `
        <div style="background: rgba(14, 27, 51, 0.6); padding: 1rem; border-radius: 8px; border: 1px solid rgba(126,200,255,0.18);">
          <div style="display:flex; justify-content:space-between; gap:0.5rem; margin-bottom:0.3rem;">
            <strong style="color:#ffffff;">Order ${esc(o.id)}</strong>
            <span style="color:#7ec8ff;">₹${Number(o.total).toLocaleString('en-IN')}</span>
          </div>
          <p style="color:#8fa5c0; font-size:0.76rem;">${o.items.map((i) => `${esc(i.title)} ×${i.quantity}`).join(', ')}</p>
          <div style="display:flex; align-items:center; justify-content:space-between; margin-top:0.55rem; font-size:0.74rem; color:#cad7e6;">
            <span>Status: <strong style="color:#5be0a4;">${esc(o.status)}</strong></span>
            <span>${new Date(o.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      `).join('') + `<a href="collection.html" class="auth-forgot-link" style="align-self:flex-start; margin-top:0.4rem;">Explore Archive for New Commissions →</a>`;
    } catch {
      // Keep default fallback markup
    }
  }

  async function renderDashboard(user) {
    if (authSection) authSection.style.display = 'none';
    if (userDashboardView) userDashboardView.classList.add('active');
    if (patronGreeting) patronGreeting.textContent = `Welcome, ${user.name}`;
    if (patronEmailDisplay) patronEmailDisplay.textContent = `${user.email} • ${user.tier || 'Bespoke Atelier Member'}`;
    if (accountHeading) {
      accountHeading.querySelector('.account-main-title').textContent = 'Patron Sanctuary';
      accountHeading.querySelector('.account-sub-lead').textContent = 'Private Atelier Dashboard & Bespoke Couture Archive';
    }
    await renderOrders();
  }

  function showAuthForms() {
    if (authSection) authSection.style.display = 'grid';
    if (userDashboardView) userDashboardView.classList.remove('active');
    if (registerFormWrap) registerFormWrap.classList.remove('active');
    if (toggleRegisterBtn) toggleRegisterBtn.textContent = 'REGISTER';
    if (accountHeading) {
      accountHeading.querySelector('.account-main-title').textContent = 'Log In';
      accountHeading.querySelector('.account-sub-lead').textContent = 'Welcome to the Royal Patronage of Anarkali Atelier';
    }
  }

  function showToast(msg) {
    let toast = document.getElementById('accountToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'accountToast';
      toast.style.cssText = `
        position: fixed; bottom: 2rem; right: 2rem;
        background: linear-gradient(135deg, #0e1b33, #060b14);
        border: 1px solid #7ec8ff; color: #ffffff;
        padding: 0.9rem 1.6rem; border-radius: 30px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.8), 0 0 20px rgba(126,200,255,0.4);
        font-family: var(--font-sans); font-size: 0.85rem; z-index: 9999;
        transition: all 0.3s ease;
      `;
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
    }, 3500);
  }
});
