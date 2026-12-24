const TOKEN_KEY = 'anarkali_admin_token';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatInr = (n) => `₹ ${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

const authShell = document.getElementById('authShell');
const adminApp = document.getElementById('adminApp');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const adminEmailLabel = document.getElementById('adminEmailLabel');
const toastEl = document.getElementById('adminToast');

let token = sessionStorage.getItem(TOKEN_KEY) || '';
let products = [];
let wardrobe = {};
let siteSettings = {};
let orders = [];
let customers = [];
let consultations = [];
let subscribers = [];
let editingProductId = null;

// Point Storefront links to the main website port when running on dedicated admin port
const storeOrigin = location.port === '4000' ? 'http://127.0.0.1:3001' : '';
const storefrontLink = document.getElementById('storefrontLink');
const authBackLink = document.getElementById('authBackLink');
if (storeOrigin) {
  if (storefrontLink) storefrontLink.href = `${storeOrigin}/`;
  if (authBackLink) authBackLink.href = `${storeOrigin}/`;
} else {
  if (storefrontLink) storefrontLink.href = 'index.html';
  if (authBackLink) authBackLink.href = 'index.html';
}

let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

async function api(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && url !== '/api/admin/login') {
    setSession('', '');
    showAuth('Session expired. Please sign in again.');
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function setSession(newToken, email) {
  token = newToken;
  if (newToken) sessionStorage.setItem(TOKEN_KEY, newToken);
  else sessionStorage.removeItem(TOKEN_KEY);
  adminEmailLabel.textContent = email || '';
}

function showAuth(errorMsg = '') {
  adminApp.hidden = true;
  authShell.hidden = false;
  if (errorMsg) {
    loginError.textContent = errorMsg;
    loginError.hidden = false;
  } else {
    loginError.hidden = true;
  }
}

function showApp() {
  authShell.hidden = true;
  adminApp.hidden = false;
}

// -------------------------------------------------------------------------
// Auth
// -------------------------------------------------------------------------
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.hidden = true;
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  try {
    const data = await api('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    setSession(data.token, data.email);
    loginForm.reset();
    showApp();
    await loadAll();
    showToast(`Signed in as ${data.email}`);
  } catch (err) {
    loginError.textContent = err.message;
    loginError.hidden = false;
  }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  try { await api('/api/admin/logout', { method: 'POST' }); } catch {}
  setSession('', '');
  showAuth();
});

// -------------------------------------------------------------------------
// Tabs
// -------------------------------------------------------------------------
const tabBtns = document.querySelectorAll('.tab-btn');
const contentPanel = document.getElementById('contentPanel');
const productsPanel = document.getElementById('productsPanel');
const wardrobePanel = document.getElementById('wardrobePanel');
const ordersPanel = document.getElementById('ordersPanel');
const inquiriesPanel = document.getElementById('inquiriesPanel');

function switchTab(tab) {
  tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  contentPanel.hidden = tab !== 'content';
  productsPanel.hidden = tab !== 'products';
  wardrobePanel.hidden = tab !== 'wardrobe';
  ordersPanel.hidden = tab !== 'orders';
  inquiriesPanel.hidden = tab !== 'inquiries';
}

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('editCollectionBtn')?.addEventListener('click', () => {
  switchTab('products');
  productsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// -------------------------------------------------------------------------
// Load & Render
// -------------------------------------------------------------------------
async function loadAll() {
  const [stats, pData, wData, sData, oData, cData, conData, nData] = await Promise.all([
    api('/api/admin/stats'),
    api('/api/products'),
    api('/api/wardrobe'),
    api('/api/settings'),
    api('/api/admin/orders'),
    api('/api/admin/customers'),
    api('/api/admin/consultations'),
    api('/api/admin/newsletter')
  ]);
  products = pData.items || [];
  wardrobe = wData || {};
  siteSettings = sData || {};
  orders = oData.items || [];
  customers = cData.items || [];
  consultations = conData.items || [];
  subscribers = nData.items || [];
  renderStats(stats);
  populateSettingsForm(siteSettings);
  populateCategoryFilter();
  renderProducts();
  renderWardrobe();
  renderOrdersAndCustomers();
  renderInquiries();
}

// -------------------------------------------------------------------------
// Website Content & Theme Settings
// -------------------------------------------------------------------------
const settingsForm = document.getElementById('settingsForm');

function populateSettingsForm(settings) {
  document.querySelectorAll('[data-setting]').forEach((input) => {
    const key = input.dataset.setting;
    if (key in settings) input.value = settings[key];
  });
  document.querySelectorAll('[data-color-for]').forEach((picker) => {
    const key = picker.dataset.colorFor;
    const val = settings[key];
    if (val && /^#[0-9a-fA-F]{6}$/.test(val)) picker.value = val;
  });
}

document.querySelectorAll('[data-color-for]').forEach((picker) => {
  const key = picker.dataset.colorFor;
  const textInput = document.querySelector(`[data-setting="${key}"]`);
  picker.addEventListener('input', () => {
    if (textInput) textInput.value = picker.value;
  });
  textInput?.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(textInput.value.trim())) {
      picker.value = textInput.value.trim();
    }
  });
});

settingsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {};
  document.querySelectorAll('[data-setting]').forEach((input) => {
    payload[input.dataset.setting] = input.value.trim();
  });
  try {
    siteSettings = await api('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    populateSettingsForm(siteSettings);
    showToast('Website content & theme saved — refresh the storefront to view');
  } catch (err) {
    showToast(err.message);
  }
});

document.getElementById('resetSettingsBtn').addEventListener('click', async () => {
  if (!confirm('Reset all website text and theme colors back to defaults?')) return;
  try {
    siteSettings = await api('/api/admin/settings/reset', { method: 'POST' });
    populateSettingsForm(siteSettings);
    showToast('Website content reset to defaults');
  } catch (err) {
    showToast(err.message);
  }
});

async function refreshStats() {
  const stats = await api('/api/admin/stats');
  renderStats(stats);
}

function renderStats(stats) {
  document.getElementById('statTotalProducts').textContent = stats.totalProducts;
  document.getElementById('statInStock').textContent = stats.inStock;
  document.getElementById('statOutOfStock').textContent = stats.outOfStock;
  document.getElementById('statWardrobe').textContent = stats.wardrobeCount;
  document.getElementById('statAvgPrice').textContent = formatInr(stats.avgPrice);
  document.getElementById('statOrders').textContent = stats.ordersCount ?? 0;
  document.getElementById('statCustomers').textContent = stats.customersCount ?? 0;
  document.getElementById('statConsultations').textContent = stats.consultationsCount ?? 0;
  document.getElementById('statSubscribers').textContent = stats.subscribersCount ?? 0;
}

const categoryFilter = document.getElementById('categoryFilter');
const productSearch = document.getElementById('productSearch');

function populateCategoryFilter() {
  const current = categoryFilter.value;
  const cats = [...new Set(products.map((p) => p.category))].sort();
  categoryFilter.innerHTML = `<option value="">All Categories</option>` +
    cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  if (cats.includes(current)) categoryFilter.value = current;
}

function renderProducts() {
  const q = productSearch.value.trim().toLowerCase();
  const cat = categoryFilter.value;
  const list = products.filter((p) => {
    if (cat && p.category !== cat) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.colorName.toLowerCase().includes(q) ||
      p.fabric.toLowerCase().includes(q) ||
      p.craft.toLowerCase().includes(q)
    );
  });

  const tbody = document.getElementById('productsTableBody');
  document.getElementById('productsEmpty').hidden = list.length > 0;

  tbody.innerHTML = list.map((p) => `
    <tr>
      <td>
        <div class="product-cell">
          ${p.image
            ? `<img class="product-thumb" src="${esc(p.image)}" alt="" loading="lazy" data-fallback-thumb>`
            : `<div class="product-thumb-empty">No img</div>`}
          <div>
            <div class="product-name">${esc(p.title)}</div>
            <div class="product-id">${esc(p.id)}</div>
          </div>
        </div>
      </td>
      <td>${esc(p.category)}</td>
      <td>${esc(p.kalis)} Kalis • ${esc(p.flareMeters)}m</td>
      <td>${formatInr(p.price)}</td>
      <td>
        <button type="button" class="status-pill ${p.inStock ? 'in' : 'out'}" data-toggle-stock="${esc(p.id)}">
          ${p.inStock ? 'In Stock' : 'Out of Stock'}
        </button>
      </td>
      <td class="col-actions">
        <div class="row-actions">
          <button type="button" class="btn-sm" data-edit-product="${esc(p.id)}">Edit</button>
          <button type="button" class="btn-danger-sm" data-delete-product="${esc(p.id)}">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('img[data-fallback-thumb]').forEach((img) => {
    img.addEventListener('error', () => {
      const box = document.createElement('div');
      box.className = 'product-thumb-empty';
      box.textContent = 'No img';
      img.replaceWith(box);
    }, { once: true });
  });
}

productSearch.addEventListener('input', renderProducts);
categoryFilter.addEventListener('change', renderProducts);

document.getElementById('productsTableBody').addEventListener('click', async (e) => {
  const editBtn = e.target.closest('[data-edit-product]');
  if (editBtn) {
    const item = products.find((p) => p.id === editBtn.dataset.editProduct);
    if (item) openProductDialog(item);
    return;
  }
  const toggleBtn = e.target.closest('[data-toggle-stock]');
  if (toggleBtn) {
    const item = products.find((p) => p.id === toggleBtn.dataset.toggleStock);
    if (!item) return;
    try {
      const updated = await api(`/api/admin/products/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ inStock: !item.inStock })
      });
      const idx = products.findIndex((p) => p.id === item.id);
      if (idx !== -1) products[idx] = updated;
      renderProducts();
      await refreshStats();
      showToast(`${updated.title} marked ${updated.inStock ? 'In Stock' : 'Out of Stock'}`);
    } catch (err) {
      showToast(err.message);
    }
    return;
  }
  const delBtn = e.target.closest('[data-delete-product]');
  if (delBtn) {
    const item = products.find((p) => p.id === delBtn.dataset.deleteProduct);
    if (!item || !confirm(`Delete "${item.title}" permanently from SQLite?`)) return;
    try {
      await api(`/api/admin/products/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
      products = products.filter((p) => p.id !== item.id);
      populateCategoryFilter();
      renderProducts();
      await refreshStats();
      showToast(`Deleted "${item.title}"`);
    } catch (err) {
      showToast(err.message);
    }
  }
});

// -------------------------------------------------------------------------
// Product Modal
// -------------------------------------------------------------------------
const productDialog = document.getElementById('productDialog');
const productForm = document.getElementById('productForm');
const productFormError = document.getElementById('productFormError');
const pId = document.getElementById('pId');
const pImage = document.getElementById('pImage');
const pImgBox = document.getElementById('pImgBox');
const pImgPreview = document.getElementById('pImgPreview');
const pImageFile = document.getElementById('pImageFile');
const removeProductImgBtn = document.getElementById('removeProductImgBtn');

function setProductPreview(src) {
  const val = String(src || '').trim();
  if (!val) {
    pImgPreview.removeAttribute('src');
    pImgBox.classList.add('is-empty');
    removeProductImgBtn.disabled = true;
    return;
  }
  pImgBox.classList.remove('is-empty');
  removeProductImgBtn.disabled = false;
  pImgPreview.src = val;
}

pImgPreview.addEventListener('error', () => {
  pImgBox.classList.add('is-empty');
  document.getElementById('pImgPlaceholder').textContent = 'Image not found';
});
pImgPreview.addEventListener('load', () => {
  pImgBox.classList.remove('is-empty');
  document.getElementById('pImgPlaceholder').textContent = 'No Image';
});

pImage.addEventListener('input', () => {
  document.getElementById('pImgPlaceholder').textContent = 'No Image';
  setProductPreview(pImage.value);
});

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read selected file'));
    reader.readAsDataURL(file);
  });
}

async function uploadImageFile(file) {
  if (!file) return null;
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Image must be smaller than 8 MB.');
  }
  const dataUrl = await readFileAsDataUrl(file);
  const res = await api('/api/admin/upload', {
    method: 'POST',
    body: JSON.stringify({ filename: file.name, dataUrl })
  });
  return res.url;
}

async function deleteUploadedIfManaged(url) {
  if (typeof url === 'string' && url.startsWith('/uploads/')) {
    const name = url.slice('/uploads/'.length);
    if (name) {
      try {
        await api(`/api/admin/upload/${encodeURIComponent(name)}`, { method: 'DELETE' });
      } catch {
        // Ignore if file was already deleted
      }
    }
  }
}

document.getElementById('uploadProductImgBtn').addEventListener('click', () => {
  pImageFile.value = '';
  pImageFile.click();
});

pImageFile.addEventListener('change', async () => {
  const file = pImageFile.files?.[0];
  if (!file) return;
  productFormError.hidden = true;
  try {
    const url = await uploadImageFile(file);
    pImage.value = url;
    document.getElementById('pImgPlaceholder').textContent = 'No Image';
    setProductPreview(url);
    showToast('Image uploaded — click Save Product to apply');
  } catch (err) {
    productFormError.textContent = err.message;
    productFormError.hidden = false;
  }
});

removeProductImgBtn.addEventListener('click', async () => {
  const old = pImage.value.trim();
  pImage.value = '';
  document.getElementById('pImgPlaceholder').textContent = 'No Image';
  setProductPreview('');
  if (old.startsWith('/uploads/')) {
    await deleteUploadedIfManaged(old);
  }
  showToast('Image removed — click Save Product to confirm');
});

function openProductDialog(item = null) {
  editingProductId = item ? item.id : null;
  productFormError.hidden = true;
  document.getElementById('productDialogTitle').textContent = item ? 'Edit Product' : 'Add Product';
  document.getElementById('pTitle').value = item?.title || '';
  pId.value = item?.id || '';
  pId.disabled = Boolean(item);
  document.getElementById('pCategory').value = item?.category || 'Kalidar';
  document.getElementById('pPrice').value = item?.price ?? 325000;
  document.getElementById('pKalis').value = item?.kalis ?? 24;
  document.getElementById('pFlare').value = item?.flareMeters ?? 18.4;
  document.getElementById('pColor').value = item?.color || '';
  document.getElementById('pColorName').value = item?.colorName || '';
  document.getElementById('pFabric').value = item?.fabric || '';
  document.getElementById('pCraft').value = item?.craft || '';
  pImage.value = item?.image ?? '';
  document.getElementById('pImgPlaceholder').textContent = 'No Image';
  setProductPreview(pImage.value);
  document.getElementById('pBadge').value = item?.badge || 'HAUTE COUTURE';
  document.getElementById('pSizes').value = (item?.sizes || ['XS', 'S', 'M', 'L', 'XL', 'Bespoke']).join(', ');
  document.getElementById('pInStock').checked = item ? Boolean(item.inStock) : true;
  document.getElementById('pDescription').value = item?.description || '';
  productDialog.showModal();
}

document.getElementById('addProductBtn').addEventListener('click', () => openProductDialog(null));
document.getElementById('closeProductDialog').addEventListener('click', () => productDialog.close());
document.getElementById('cancelProductBtn').addEventListener('click', () => productDialog.close());

productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  productFormError.hidden = true;
  const payload = {
    id: pId.value.trim(),
    title: document.getElementById('pTitle').value.trim(),
    category: document.getElementById('pCategory').value.trim(),
    price: Number(document.getElementById('pPrice').value),
    kalis: Number(document.getElementById('pKalis').value),
    flareMeters: Number(document.getElementById('pFlare').value),
    color: document.getElementById('pColor').value.trim(),
    colorName: document.getElementById('pColorName').value.trim(),
    fabric: document.getElementById('pFabric').value.trim(),
    craft: document.getElementById('pCraft').value.trim(),
    image: pImage.value.trim(),
    badge: document.getElementById('pBadge').value.trim(),
    sizes: document.getElementById('pSizes').value.split(',').map((s) => s.trim()).filter(Boolean),
    inStock: document.getElementById('pInStock').checked,
    description: document.getElementById('pDescription').value.trim()
  };

  try {
    if (editingProductId) {
      const updated = await api(`/api/admin/products/${encodeURIComponent(editingProductId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      const idx = products.findIndex((p) => p.id === editingProductId);
      if (idx !== -1) products[idx] = updated;
      showToast(`Saved "${updated.title}"`);
    } else {
      const created = await api('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      products.push(created);
      showToast(`Added "${created.title}"`);
    }
    productDialog.close();
    populateCategoryFilter();
    renderProducts();
    await refreshStats();
  } catch (err) {
    productFormError.textContent = err.message;
    productFormError.hidden = false;
  }
});

// -------------------------------------------------------------------------
// Wardrobe
// -------------------------------------------------------------------------
function renderWardrobe() {
  const grid = document.getElementById('wardrobeGrid');
  grid.innerHTML = Object.values(wardrobe).map((w) => `
    <article class="wardrobe-card">
      <div class="wardrobe-card-head">
        <div>
          <h3>${esc(w.title)}</h3>
          <div class="wardrobe-meta">${esc(w.category)} • ${esc(w.kalis)} Kalis • ${esc(w.flare)}</div>
        </div>
        <span class="product-id">${esc(w.id)}</span>
      </div>
      <div class="wardrobe-meta">${esc(w.fabric)} — ${esc(w.craft)}</div>
      <p class="wardrobe-desc">${esc(w.description)}</p>
      <div class="wardrobe-foot">
        <span class="wardrobe-price">${esc(w.price)}</span>
        <button type="button" class="btn-sm" data-edit-wardrobe="${esc(w.id)}">Edit</button>
      </div>
    </article>
  `).join('');
}

const wardrobeDialog = document.getElementById('wardrobeDialog');
const wardrobeForm = document.getElementById('wardrobeForm');
const wardrobeFormError = document.getElementById('wardrobeFormError');

document.getElementById('wardrobeGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-edit-wardrobe]');
  if (!btn) return;
  const w = wardrobe[btn.dataset.editWardrobe];
  if (!w) return;
  wardrobeFormError.hidden = true;
  document.getElementById('wardrobeDialogTitle').textContent = `Edit ${w.id} Gown`;
  document.getElementById('wId').value = w.id;
  document.getElementById('wTitle').value = w.title;
  document.getElementById('wCategory').value = w.category;
  document.getElementById('wPriceNum').value = w.priceNum;
  document.getElementById('wKalis').value = w.kalis;
  document.getElementById('wFlare').value = w.flare;
  document.getElementById('wFabric').value = w.fabric;
  document.getElementById('wCraft').value = w.craft;
  document.getElementById('wColorName').value = w.colorName;
  document.getElementById('wEmiText').value = w.emiText;
  document.getElementById('wDescription').value = w.description;
  document.getElementById('wFrontTexture').value = w.frontTexture || '';
  document.getElementById('wBackTexture').value = w.backTexture || '';
  wardrobeDialog.showModal();
});

function bindWardrobeUpload(btnId, removeBtnId, fileId, inputId) {
  const fileEl = document.getElementById(fileId);
  const inputEl = document.getElementById(inputId);
  document.getElementById(btnId).addEventListener('click', () => {
    fileEl.value = '';
    fileEl.click();
  });
  fileEl.addEventListener('change', async () => {
    const file = fileEl.files?.[0];
    if (!file) return;
    wardrobeFormError.hidden = true;
    try {
      inputEl.value = await uploadImageFile(file);
      showToast('Wardrobe image uploaded — click Save Changes to apply');
    } catch (err) {
      wardrobeFormError.textContent = err.message;
      wardrobeFormError.hidden = false;
    }
  });
  document.getElementById(removeBtnId).addEventListener('click', async () => {
    const old = inputEl.value.trim();
    inputEl.value = '';
    if (old.startsWith('/uploads/')) await deleteUploadedIfManaged(old);
    showToast('Wardrobe image removed — click Save Changes to confirm');
  });
}
bindWardrobeUpload('uploadWardrobeFrontBtn', 'removeWardrobeFrontBtn', 'wFrontFile', 'wFrontTexture');
bindWardrobeUpload('uploadWardrobeBackBtn', 'removeWardrobeBackBtn', 'wBackFile', 'wBackTexture');

document.getElementById('closeWardrobeDialog').addEventListener('click', () => wardrobeDialog.close());
document.getElementById('cancelWardrobeBtn').addEventListener('click', () => wardrobeDialog.close());

wardrobeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  wardrobeFormError.hidden = true;
  const id = document.getElementById('wId').value;
  const priceNum = Number(document.getElementById('wPriceNum').value);
  try {
    const updated = await api(`/api/admin/wardrobe/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: document.getElementById('wTitle').value.trim(),
        category: document.getElementById('wCategory').value.trim(),
        priceNum,
        kalis: Number(document.getElementById('wKalis').value),
        flare: document.getElementById('wFlare').value.trim(),
        fabric: document.getElementById('wFabric').value.trim(),
        craft: document.getElementById('wCraft').value.trim(),
        colorName: document.getElementById('wColorName').value.trim(),
        emiText: document.getElementById('wEmiText').value.trim(),
        frontTexture: document.getElementById('wFrontTexture').value.trim(),
        backTexture: document.getElementById('wBackTexture').value.trim(),
        description: document.getElementById('wDescription').value.trim()
      })
    });
    wardrobe[id] = updated;
    wardrobeDialog.close();
    renderWardrobe();
    showToast(`Updated "${updated.title}"`);
  } catch (err) {
    wardrobeFormError.textContent = err.message;
    wardrobeFormError.hidden = false;
  }
});

// -------------------------------------------------------------------------
// Orders, Customers, Consultations & Newsletter
// -------------------------------------------------------------------------
const ORDER_STATUSES = ['Pending', 'Confirmed', 'In Production', 'Shipped', 'Delivered', 'Cancelled'];
const CONSULT_STATUSES = ['New', 'Contacted', 'Scheduled', 'Closed'];

function renderOrdersAndCustomers() {
  const oBody = document.getElementById('ordersTableBody');
  document.getElementById('ordersEmpty').hidden = orders.length > 0;
  oBody.innerHTML = orders.map((o) => `
    <tr>
      <td><span class="product-id">${esc(o.id)}</span></td>
      <td>
        <div class="product-name">${esc(o.customerName)}</div>
        <div class="product-id">${esc(o.customerEmail)}${o.customerPhone ? ` • ${esc(o.customerPhone)}` : ''}</div>
      </td>
      <td>${o.items.map((i) => `${esc(i.title)} ×${i.quantity}`).join('<br>')}</td>
      <td>${formatInr(o.total)}</td>
      <td>${new Date(o.createdAt).toLocaleDateString()}</td>
      <td>
        <select data-order-status="${esc(o.id)}" aria-label="Order status">
          ${ORDER_STATUSES.map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
      </td>
    </tr>
  `).join('');

  const cBody = document.getElementById('customersTableBody');
  document.getElementById('customersEmpty').hidden = customers.length > 0;
  cBody.innerHTML = customers.map((c) => `
    <tr>
      <td>${esc(c.name)}</td>
      <td>${esc(c.email)}</td>
      <td>${esc(c.phone || '—')}</td>
      <td>${esc(c.tier)}</td>
      <td>${c.orderCount ?? 0}</td>
      <td>${new Date(c.created_at).toLocaleDateString()}</td>
    </tr>
  `).join('');
}

document.getElementById('ordersTableBody').addEventListener('change', async (e) => {
  const sel = e.target.closest('[data-order-status]');
  if (!sel) return;
  try {
    const updated = await api(`/api/admin/orders/${encodeURIComponent(sel.dataset.orderStatus)}`, {
      method: 'PUT',
      body: JSON.stringify({ status: sel.value })
    });
    const idx = orders.findIndex((o) => o.id === updated.id);
    if (idx !== -1) orders[idx] = updated;
    showToast(`Order ${updated.id} → ${updated.status}`);
  } catch (err) {
    showToast(err.message);
  }
});

function renderInquiries() {
  const conBody = document.getElementById('consultationsTableBody');
  document.getElementById('consultationsEmpty').hidden = consultations.length > 0;
  conBody.innerHTML = consultations.map((c) => `
    <tr>
      <td>${esc(c.name)}</td>
      <td>${esc(c.email)}</td>
      <td>${esc(c.serviceInterest)}</td>
      <td>${new Date(c.createdAt).toLocaleDateString()}</td>
      <td>
        <select data-consult-status="${c.id}" aria-label="Consultation status">
          ${CONSULT_STATUSES.map((st) => `<option value="${st}" ${c.status === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
      </td>
      <td class="col-actions">
        <button type="button" class="btn-danger-sm" data-delete-consult="${c.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  const nBody = document.getElementById('newsletterTableBody');
  document.getElementById('newsletterEmpty').hidden = subscribers.length > 0;
  nBody.innerHTML = subscribers.map((s) => `
    <tr>
      <td>${esc(s.email)}</td>
      <td>${new Date(s.createdAt).toLocaleDateString()}</td>
      <td class="col-actions">
        <button type="button" class="btn-danger-sm" data-delete-sub="${s.id}">Remove</button>
      </td>
    </tr>
  `).join('');
}

document.getElementById('consultationsTableBody').addEventListener('change', async (e) => {
  const sel = e.target.closest('[data-consult-status]');
  if (!sel) return;
  try {
    await api(`/api/admin/consultations/${sel.dataset.consultStatus}`, {
      method: 'PUT',
      body: JSON.stringify({ status: sel.value })
    });
    showToast('Consultation status updated');
  } catch (err) {
    showToast(err.message);
  }
});

document.getElementById('consultationsTableBody').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-delete-consult]');
  if (!btn || !confirm('Delete this consultation request?')) return;
  try {
    await api(`/api/admin/consultations/${btn.dataset.deleteConsult}`, { method: 'DELETE' });
    consultations = consultations.filter((c) => String(c.id) !== btn.dataset.deleteConsult);
    renderInquiries();
    await refreshStats();
    showToast('Consultation deleted');
  } catch (err) {
    showToast(err.message);
  }
});

document.getElementById('newsletterTableBody').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-delete-sub]');
  if (!btn || !confirm('Remove this newsletter subscriber?')) return;
  try {
    await api(`/api/admin/newsletter/${btn.dataset.deleteSub}`, { method: 'DELETE' });
    subscribers = subscribers.filter((s) => String(s.id) !== btn.dataset.deleteSub);
    renderInquiries();
    await refreshStats();
    showToast('Subscriber removed');
  } catch (err) {
    showToast(err.message);
  }
});

// Boot
(async function init() {
  if (!token) {
    showAuth();
    return;
  }
  try {
    const me = await api('/api/admin/me');
    adminEmailLabel.textContent = me.email;
    showApp();
    await loadAll();
  } catch {
    showAuth();
  }
})();
