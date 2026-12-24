/**
 * ANARKALI ATELIER — Royal Live Search Overlay Controller
 * Real-time filter across 24 royal Anarkali silhouettes with thumbnail cards and instant navigation
 */
import { ANARKALI_COLLECTION as FALLBACK_COLLECTION } from './anarkali-data.js';
import { fetchProducts } from './api.js';
import { updateHeaderCartBadges } from './cart-manager.js';

export function initSearchOverlay() {
  let catalog = FALLBACK_COLLECTION;
  // Check if search modal already exists; if not, inject it
  let modal = document.getElementById('searchModalOverlay');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'searchModalOverlay';
    modal.className = 'search-modal-overlay';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="search-modal-backdrop" id="searchModalBackdrop"></div>
      <div class="search-modal-panel">
        <div class="search-modal-header">
          <div class="search-input-wrap">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" class="search-input-icon">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="globalSearchInput" placeholder="Search 24 royal Anarkalis by color, fabric, kalis, or craft..." autocomplete="off" spellcheck="false">
            <button type="button" class="search-clear-btn" id="searchClearBtn" aria-label="Clear Search Input">✕</button>
          </div>
          <button type="button" class="search-close-btn" id="searchCloseBtn" aria-label="Close Search">✕</button>
        </div>

        <div class="search-quick-tags" id="searchQuickTags">
          <span class="quick-tag-label">POPULAR ARCHIVES:</span>
          <button type="button" class="search-tag-chip" data-query="Velvet">Velvet Peshwas</button>
          <button type="button" class="search-tag-chip" data-query="Emerald">Emerald Green</button>
          <button type="button" class="search-tag-chip" data-query="36">36-Kali Maharani</button>
          <button type="button" class="search-tag-chip" data-query="Zardozi">Silver Zardozi</button>
          <button type="button" class="search-tag-chip" data-query="Ivory">Pearl Ivory</button>
          <button type="button" class="search-tag-chip" data-query="Violet">Royal Violet</button>
        </div>

        <div class="search-results-stats" id="searchResultsStats">
          <span>Showing all 24 curated royal couture ensembles</span>
        </div>

        <div class="search-results-grid" id="searchResultsGrid">
          <!-- Dynamically populated -->
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const searchInput = document.getElementById('globalSearchInput');
  const searchCloseBtn = document.getElementById('searchCloseBtn');
  const searchBackdrop = document.getElementById('searchModalBackdrop');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const resultsGrid = document.getElementById('searchResultsGrid');
  const resultsStats = document.getElementById('searchResultsStats');
  const tagChips = document.querySelectorAll('.search-tag-chip');
  const openSearchBtns = document.querySelectorAll('#openSearchBtn, .open-search-trigger');

  function renderResults(query = '') {
    const q = query.trim().toLowerCase();
    const matches = catalog.filter(item => {
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.color.toLowerCase().includes(q) ||
        item.colorName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.craft.toLowerCase().includes(q) ||
        item.fabric.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        `${item.kalis}`.includes(q)
      );
    });

    resultsStats.innerHTML = q
      ? `<span>Found <strong>${matches.length}</strong> matching royal ${matches.length === 1 ? 'ensemble' : 'ensembles'} for "<em>${query}</em>"</span>`
      : `<span>Showing all <strong>${catalog.length}</strong> bespoke Anarkali silhouettes</span>`;

    if (matches.length === 0) {
      resultsGrid.innerHTML = `
        <div class="search-no-results">
          <span class="no-results-icon">✦</span>
          <h4>No Royal Ensembles Found</h4>
          <p>We could not find any haute couture piece matching "${query}". Try searching for colors like <em>Emerald, Violet, Ruby, Sapphire</em> or <em>36 Kalis</em>.</p>
        </div>
      `;
      return;
    }

    resultsGrid.innerHTML = matches.map(item => `
      <a href="collection.html#${item.id}" class="search-result-card" data-id="${item.id}">
        <div class="search-card-thumb">
          <img src="${item.image}" alt="${item.title}" loading="lazy">
          <span class="search-badge">${item.badge}</span>
        </div>
        <div class="search-card-info">
          <span class="search-card-kalis">${item.kalis} Kalis • ${item.flareMeters}m Flare</span>
          <h4 class="search-card-title">${item.title}</h4>
          <span class="search-card-craft">${item.fabric} • ${item.craft}</span>
          <div class="search-card-price-row">
            <span class="search-card-price">₹ ${item.price.toLocaleString('en-IN')}</span>
            <span class="search-inspect-link">View Ensemble →</span>
          </div>
        </div>
      </a>
    `).join('');
  }

  function openSearch() {
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderResults(searchInput.value || '');
    setTimeout(() => searchInput.focus(), 100);
  }

  function closeSearch() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openSearchBtns.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openSearch();
  }));

  searchCloseBtn?.addEventListener('click', closeSearch);
  searchBackdrop?.addEventListener('click', closeSearch);

  searchInput?.addEventListener('input', (e) => {
    const val = e.target.value;
    if (searchClearBtn) searchClearBtn.style.display = val ? 'block' : 'none';
    renderResults(val);
  });

  searchClearBtn?.addEventListener('click', () => {
    searchInput.value = '';
    searchClearBtn.style.display = 'none';
    searchInput.focus();
    renderResults('');
  });

  tagChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.getAttribute('data-query');
      searchInput.value = q;
      if (searchClearBtn) searchClearBtn.style.display = 'block';
      renderResults(q);
      searchInput.focus();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeSearch();
    }
    // Command/Ctrl + K shortcut for search
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      if (modal.classList.contains('active')) closeSearch();
      else openSearch();
    }
  });

  // Update header cart badges on init
  updateHeaderCartBadges();

  // Load live catalog from backend API (falls back to bundled data offline)
  fetchProducts().then(items => {
    catalog = items;
    if (modal.classList.contains('active')) {
      renderResults(searchInput?.value || '');
    }
  });
}

// Auto initialize on DOM ready
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', initSearchOverlay);
}
