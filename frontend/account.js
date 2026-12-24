/**
 * ANARKALI ATELIER — Patron Account Controller
 * Handles user authentication, register drawers, and patron dashboard view.
 */

const USER_SESSION_KEY = 'anarkali_patron_session';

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

  // Check existing session
  checkSession();

  // Toggle Register Drawer
  if (toggleRegisterBtn && registerFormWrap) {
    toggleRegisterBtn.addEventListener('click', () => {
      const isVisible = registerFormWrap.classList.contains('active');
      if (isVisible) {
        registerFormWrap.classList.remove('active');
        toggleRegisterBtn.textContent = 'REGISTER';
      } else {
        registerFormWrap.classList.add('active');
        toggleRegisterBtn.textContent = 'CLOSE REGISTRATION';
        const nameInput = document.getElementById('regFullName');
        if (nameInput) nameInput.focus();
      }
    });
  }

  // Handle Login
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;

      if (!email || !password) {
        alert('Please provide your registered patron email and password.');
        return;
      }

      // Simulate authentication
      const user = {
        name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        email: email,
        tier: 'Royal Patron • Diamond Circle',
        loggedInAt: new Date().toISOString()
      };

      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
      showToast(`Welcome back, ${user.name}`);
      renderDashboard(user);
    });
  }

  // Handle Registration
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('regFullName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value;

      if (!name || !email || !password) {
        alert('Please fill out all mandatory registration fields.');
        return;
      }

      if (password.length < 6) {
        alert('Your master password must contain at least 6 characters.');
        return;
      }

      const user = {
        name: name,
        email: email,
        tier: 'Bespoke Atelier Member',
        registeredAt: new Date().toISOString()
      };

      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
      showToast(`Royal Patronage registered for ${name}`);
      renderDashboard(user);
    });
  }

  // Handle Forgot Password
  if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = prompt('Enter your registered patron email for secure password recovery:');
      if (email && email.includes('@')) {
        alert(`A private security code has been dispatched to ${email}. Please check your royal mailbox.`);
      }
    });
  }

  // Handle Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem(USER_SESSION_KEY);
      showToast('You have safely signed out of your royal patronage account.');
      showAuthForms();
    });
  }

  function checkSession() {
    try {
      const raw = localStorage.getItem(USER_SESSION_KEY);
      if (raw) {
        const user = JSON.parse(raw);
        renderDashboard(user);
      } else {
        showAuthForms();
      }
    } catch (e) {
      showAuthForms();
    }
  }

  function renderDashboard(user) {
    if (authSection) authSection.style.display = 'none';
    if (userDashboardView) userDashboardView.classList.add('active');
    if (patronGreeting) patronGreeting.textContent = `Welcome, ${user.name}`;
    if (patronEmailDisplay) patronEmailDisplay.textContent = `${user.email} • ${user.tier || 'Diamond Tier'}`;
    if (accountHeading) {
      accountHeading.querySelector('.account-main-title').textContent = 'Patron Sanctuary';
      accountHeading.querySelector('.account-sub-lead').textContent = 'Private Atelier Dashboard & Bespoke Couture Archive';
    }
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
      toast.style.position = 'fixed';
      toast.style.bottom = '2rem';
      toast.style.right = '2rem';
      toast.style.background = 'linear-gradient(135deg, #0e1b33, #060b14)';
      toast.style.border = '1px solid #7ec8ff';
      toast.style.color = '#ffffff';
      toast.style.padding = '0.9rem 1.6rem';
      toast.style.borderRadius = '30px';
      toast.style.boxShadow = '0 10px 30px rgba(0,0,0,0.8), 0 0 20px rgba(126,200,255,0.4)';
      toast.style.fontFamily = 'var(--font-sans)';
      toast.style.fontSize = '0.85rem';
      toast.style.zIndex = '9999';
      toast.style.transition = 'all 0.3s ease';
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
