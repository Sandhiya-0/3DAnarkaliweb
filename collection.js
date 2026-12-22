/**
 * ANARKALI ATELIER — Collection Catalog Controller
 * Interactive Left Sidebar Filters, Multi-Column Switcher, Sorting, Quick View Modal
 */

import { addToCart } from './cart-manager.js';

document.addEventListener('DOMContentLoaded', () => {
  // -------------------------------------------------------------------------
  // 1. Ensemble Catalog Database (12 Regal Anarkalis)
  // -------------------------------------------------------------------------
  const ANARKALI_COLLECTION = [
    // --- PAGE 1 (Items 1 to 8) ---
    {
      id: 'mehrunissa-amethyst',
      title: 'The Mehrunissa Amethyst Velvet Peshwas',
      category: 'Peshwas',
      kalis: 28,
      flareMeters: 20.5,
      color: 'purple',
      colorName: 'Royal Amethyst',
      price: 375000,
      emiText: '₹31,250/Mo EMI',
      image: 'assets/collections/amethyst_anarkali.jpg',
      badge: 'VELVET COUTURE',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Royal Silk Velvet & Organza',
      description: 'Grand Mughal peshwas tailored in royal amethyst silk velvet, featuring 28 fluted kalis, antique bullion zardozi floral arches, and scalloped tissue dupatta.'
    },
    {
      id: 'firuzeh-turquoise',
      title: 'The Firuzeh Seafoam & Turquoise Kalidar',
      category: 'Kalidar',
      kalis: 32,
      flareMeters: 22.4,
      color: 'turquoise',
      colorName: 'Seafoam Turquoise',
      price: 355000,
      emiText: '₹29,583/Mo EMI',
      image: 'assets/collections/turquoise_anarkali.jpg',
      badge: 'SILK CHANDERI',
      inStock: true,
      sizes: ['S', 'M', 'L', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Chanderi Silk & Tissue',
      description: 'Luminous turquoise and seafoam chanderi silk with 32 pleated kalis, silver gota patti needlework, and a crystalline scalloped veil.'
    },
    {
      id: 'shehzadi-wine',
      title: 'The Shehzadi Royal Wine Velvet Kalidar',
      category: 'Kalidar',
      kalis: 24,
      flareMeters: 18.2,
      color: 'wine',
      colorName: 'Royal Wine',
      price: 335000,
      emiText: '₹27,916/Mo EMI',
      image: 'assets/collections/wine_anarkali.jpg',
      badge: 'VELVET HERITAGE',
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Heritage Silk Velvet',
      description: 'Grand royal banquet wine velvet with high-density gold bullion zardozi borders, scalloped sheer dupatta, and imperial floor-sweeping flare.'
    },
    {
      id: 'surya-rust',
      title: 'The Suryavanshi Amber Rust Kalidar',
      category: 'Kalidar',
      kalis: 28,
      flareMeters: 20.2,
      color: 'rust',
      colorName: 'Amber Rust',
      price: 345000,
      emiText: '₹28,750/Mo EMI',
      image: 'assets/collections/rust_anarkali.jpg',
      badge: 'BEATEN GOTA PATTI',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Raw Silk & Tissue',
      description: 'Radiant amber rust and burnt orange raw silk kalidar with 28 flared kalis, exquisite beaten antique gold gota patti embroidery, and sunburst organza veil.'
    },
    {
      id: 'noor-emerald',
      title: 'The Noor-e-Jahan Emerald Peshwas',
      category: 'Peshwas',
      kalis: 24,
      flareMeters: 18.4,
      color: 'emerald',
      colorName: 'Emerald Green',
      price: 325000,
      emiText: '₹27,083/Mo EMI',
      image: 'assets/collections/emerald_anarkali.jpg',
      badge: '24-KALI FLARE',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Mulberry Silk & Organza',
      description: 'Handcrafted with 24 flared kalis in luminous emerald silk, adorned with antique gold zardozi bullion threadwork and scalloped lace borders.'
    },
    {
      id: 'mumtaz-ivory',
      title: 'The Mumtaz Ivory & Pearl Kalidar',
      category: 'Kalidar',
      kalis: 32,
      flareMeters: 22.0,
      color: 'ivory',
      colorName: 'Ivory Pearl',
      price: 385000,
      emiText: '₹32,083/Mo EMI',
      image: 'assets/collections/ivory_anarkali.jpg',
      badge: 'ROYAL HERITAGE',
      inStock: true,
      sizes: ['S', 'M', 'L', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Chanderi Silk & Organza',
      description: 'Ethereal chanderi silk with 32 hand-pleated kalis, sprinkled with seed pearls and beaten gold gota patti reflecting the morning sun.'
    },
    {
      id: 'gulbadan-ruby',
      title: 'The Gulbadan Crimson Bridal Anarkali',
      category: 'Bridal',
      kalis: 36,
      flareMeters: 26.5,
      color: 'ruby',
      colorName: 'Crimson Ruby',
      price: 450000,
      emiText: '₹37,500/Mo EMI',
      image: 'assets/collections/ruby_anarkali.jpg',
      badge: '36-KALI MAHARANI',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Raw Silk & Velvet',
      description: 'Grand bridal silhouette crafted with 36 tiered kalis, heavy dabka wirework, kasab borders, and sheer hand-embroidered veil.'
    },
    {
      id: 'padmavati-mustard',
      title: 'The Padmavati Haldi Gold Kalidar',
      category: 'Festive',
      kalis: 24,
      flareMeters: 17.5,
      color: 'mustard',
      colorName: 'Mustard Gold',
      price: 290000,
      emiText: '₹24,166/Mo EMI',
      image: 'assets/collections/mustard_anarkali.jpg',
      badge: 'FESTIVE COUTURE',
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Banarasi Brocade & Georgette',
      description: 'Radiant saffron gold banarasi brocade paired with marodi needlework and amber silk tassels for court celebrations.'
    },

    // --- PAGE 2 (Items 9 to 16) ---
    {
      id: 'zeenat-plum',
      title: 'The Zeenat Midnight Plum Angrakha',
      category: 'Angrakha',
      kalis: 28,
      flareMeters: 19.8,
      color: 'plum',
      colorName: 'Midnight Plum',
      price: 365000,
      emiText: '₹30,416/Mo EMI',
      image: 'assets/collections/plum_anarkali.jpg',
      badge: 'VELVET EDITION',
      inStock: true,
      sizes: ['S', 'M', 'L', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Pure Silk Velvet',
      description: 'Mughal crossover angrakha cut in 380 GSM silk velvet with silver tilla lace and opulent floor-length sweep.'
    },
    {
      id: 'jahanara-pink',
      title: 'The Jahanara Powder Rose Chikankari',
      category: 'Kalidar',
      kalis: 30,
      flareMeters: 21.0,
      color: 'pink',
      colorName: 'Rose Pink',
      price: 340000,
      emiText: '₹28,333/Mo EMI',
      image: 'assets/collections/pink_anarkali.jpg',
      badge: 'CHIKANKARI ART',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
      craft: 'Chikankari & Mukaish',
      fabric: 'Pure Silk Georgette & Net',
      description: 'Master artisan hand-embroidered Lucknowi chikankari adorned with silver mukaish dots on powder rose silk georgette.'
    },
    {
      id: 'dariya-teal',
      title: 'The Dariya-i-Noor Peacock Teal Anarkali',
      category: 'Kalidar',
      kalis: 24,
      flareMeters: 18.0,
      color: 'teal',
      colorName: 'Peacock Teal',
      price: 315000,
      emiText: '₹26,250/Mo EMI',
      image: 'assets/collections/teal_anarkali.jpg',
      badge: 'OMBRE SILK',
      inStock: true,
      sizes: ['S', 'M', 'L', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Handwoven Satin Silk',
      description: 'Graduated ombre peacock teal to turquoise silk adorned with delicate silver filigree border and scalloped hem.'
    },
    {
      id: 'sheesh-black',
      title: 'The Sheesh Mahal Obsidian & Silver Anarkali',
      category: 'Kalidar',
      kalis: 24,
      flareMeters: 18.5,
      color: 'black',
      colorName: 'Obsidian Black',
      price: 395000,
      emiText: '₹32,916/Mo EMI',
      image: 'assets/collections/black_anarkali.jpg',
      badge: 'MIRROR WORK',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Mirror Work',
      fabric: 'Silk Velvet & Organza',
      description: 'Palatial jharokha mirrorwork embedded with platinum silver zari threadwork over midnight black velvet.'
    },
    {
      id: 'kareena-sapphire',
      title: 'The Sultana Sapphire Royal Silk Kalidar',
      category: 'Kalidar',
      kalis: 28,
      flareMeters: 20.8,
      color: 'sapphire',
      colorName: 'Royal Sapphire',
      price: 390000,
      emiText: '₹32,500/Mo EMI',
      image: 'assets/collections/sapphire_anarkali.jpg',
      badge: 'STERLING SILVER ZARI',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Pure Mulberry Silk',
      description: 'Regal sapphire silk kalidar with 28 flared kalis, sterling silver bullion zardozi borders, and delicate sheer veil.'
    },
    {
      id: 'nur-champagne',
      title: 'The Nur Mahal Champagne Gold & Pearl Kalidar',
      category: 'Kalidar',
      kalis: 32,
      flareMeters: 23.5,
      color: 'champagne',
      colorName: 'Champagne Gold',
      price: 425000,
      emiText: '₹35,416/Mo EMI',
      image: 'assets/collections/champagne_anarkali.jpg',
      badge: 'BASRA SEED PEARLS',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Tissue Organza & Silk',
      description: 'Opulent champagne gold tissue organza with 32 kalis, hand-embroidered Basra pearls, and beaten gold gota patti lace.'
    },
    {
      id: 'roshani-magenta',
      title: 'The Roshani Royal Violet & Magenta Peshwas',
      category: 'Peshwas',
      kalis: 28,
      flareMeters: 20.4,
      color: 'purple',
      colorName: 'Royal Violet & Magenta',
      price: 380000,
      emiText: '₹31,666/Mo EMI',
      image: 'assets/collections/magenta_anarkali.jpg',
      badge: 'ROYAL ORCHID VIOLET',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Royal Georgette & Silk Velvet',
      description: 'Luminous royal orchid violet and vibrant magenta kalidar with 28 flared flutes, handcrafted beaten gold zardozi jharokha border, and sheer veil overlooking the Jaipur palace.'
    },
    {
      id: 'samundar-ocean',
      title: 'The Samundar Ocean Peacock Blue Kalidar',
      category: 'Kalidar',
      kalis: 24,
      flareMeters: 18.6,
      color: 'teal',
      colorName: 'Peacock Ocean Blue',
      price: 330000,
      emiText: '₹27,500/Mo EMI',
      image: 'assets/collections/ocean_anarkali.jpg',
      badge: 'HANDWOVEN SILK',
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Handwoven Raw Silk',
      description: 'Deep ocean peacock blue raw silk with 24 umbrella kalis, antique bullion borders, and ethereal green-gold zardozi.'
    },

    // --- PAGE 3 (Items 17 to 24) ---
    {
      id: 'yasmin-lavender',
      title: 'The Yasmin Lilac Lavender Mukaish Kalidar',
      category: 'Kalidar',
      kalis: 30,
      flareMeters: 21.5,
      color: 'pink',
      colorName: 'Lilac Lavender',
      price: 345000,
      emiText: '₹28,750/Mo EMI',
      image: 'assets/collections/lavender_anarkali.jpg',
      badge: 'MUKAISH DOT EMBROIDERY',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
      craft: 'Chikankari & Mukaish',
      fabric: 'Pure Silk Georgette & Net',
      description: 'Ethereal lilac lavender silk georgette with 30 fluted kalis, sterling silver mukaish dots, and delicate scalloped borders.'
    },
    {
      id: 'dilshad-maroon',
      title: 'The Dilshad Garnet Maroon Velvet Peshwas',
      category: 'Bridal',
      kalis: 36,
      flareMeters: 26.0,
      color: 'wine',
      colorName: 'Garnet Maroon',
      price: 410000,
      emiText: '₹34,166/Mo EMI',
      image: 'assets/collections/maroon_anarkali.jpg',
      badge: '36-KALI MAHARANI',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Heritage Silk Velvet',
      description: 'Grand royal banquet garnet maroon velvet with 36 tiered kalis, high-density gold bullion zardozi borders, and sheer bridal veil.'
    },
    {
      id: 'sabz-sage',
      title: 'The Sabz-Bahar Mint Sage Green Kalidar',
      category: 'Kalidar',
      kalis: 24,
      flareMeters: 18.0,
      color: 'emerald',
      colorName: 'Mint Sage Green',
      price: 320000,
      emiText: '₹26,666/Mo EMI',
      image: 'assets/collections/sage_anarkali.jpg',
      badge: 'SILK TISSUE',
      inStock: true,
      sizes: ['S', 'M', 'L', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Chanderi Silk & Organza',
      description: 'Refreshing mint sage green chanderi silk with 24 flared kalis, beaten silver gota patti needlework, and gossamer tissue dupatta.'
    },
    {
      id: 'anarkali-scarlet',
      title: 'The Shahzadi Scarlet Crimson Brocade Kalidar',
      category: 'Bridal',
      kalis: 36,
      flareMeters: 27.0,
      color: 'ruby',
      colorName: 'Scarlet Crimson',
      price: 460000,
      emiText: '₹38,333/Mo EMI',
      image: 'assets/collections/scarlet_anarkali.jpg',
      badge: 'BANARASI BROCADE',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Banarasi Brocade & Velvet',
      description: 'Magnificent scarlet red banarasi brocade paired with kasab bullion needlework and 36 sweeping umbrella kalis.'
    },
    {
      id: 'gulnar-blush',
      title: 'The Gulnar Blush Coral Peach Kalidar',
      category: 'Festive',
      kalis: 24,
      flareMeters: 17.8,
      color: 'mustard',
      colorName: 'Blush Coral Peach',
      price: 295000,
      emiText: '₹24,583/Mo EMI',
      image: 'assets/collections/blush_anarkali.jpg',
      badge: 'SUMMER COUTURE',
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Pure Silk Georgette',
      description: 'Sunlit blush coral and peach silk georgette with 24 hand-pleated kalis, marodi wirework, and delicate floral inlays.'
    },
    {
      id: 'tamba-copper',
      title: 'The Tamba Antique Copper Bronze Kalidar',
      category: 'Kalidar',
      kalis: 28,
      flareMeters: 20.2,
      color: 'rust',
      colorName: 'Antique Copper Bronze',
      price: 350000,
      emiText: '₹29,166/Mo EMI',
      image: 'assets/collections/copper_anarkali.jpg',
      badge: 'ANTIQUE BROCADE',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Raw Silk & Tissue',
      description: 'Rare antique copper bronze raw silk with 28 flared kalis, beaten antique gold gota patti embroidery, and metallic tissue veil.'
    },
    {
      id: 'zarina-gold',
      title: 'The Zarina Radiant Pure Gold Court Kalidar',
      category: 'Bridal',
      kalis: 32,
      flareMeters: 24.0,
      color: 'champagne',
      colorName: 'Radiant Gold',
      price: 440000,
      emiText: '₹36,666/Mo EMI',
      image: 'assets/collections/gold_anarkali.jpg',
      badge: '24K GOLD EMBROIDERY',
      inStock: true,
      sizes: ['S', 'M', 'L', 'Bespoke'],
      craft: 'Zardozi & Dabka',
      fabric: 'Pure Gold Tissue & Silk',
      description: 'Court ceremonial kalidar in pure gold tissue, adorned with 32 flared kalis and high-density 24k gold zardozi bullion embroidery.'
    },
    {
      id: 'chandani-platinum',
      title: 'The Chandani Platinum Silver & Pearl Kalidar',
      category: 'Kalidar',
      kalis: 30,
      flareMeters: 22.0,
      color: 'ivory',
      colorName: 'Platinum Silver & Pearl',
      price: 395000,
      emiText: '₹32,916/Mo EMI',
      image: 'assets/collections/platinum_anarkali.jpg',
      badge: 'PLATINUM & PEARL',
      inStock: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      craft: 'Gota Patti & Marodi',
      fabric: 'Pure Ivory Georgette & Platinum Tissue',
      description: 'Radiant pearl ivory and platinum silver kalidar featuring 30 fluted kalis, delicate silver filigree zardozi embroidery, and scalloped sheer veil in Udaipur palace sunlight.'
    }
  ];

  // -------------------------------------------------------------------------
  // 2. DOM Elements
  // -------------------------------------------------------------------------
  const productsGrid = document.getElementById('productsGrid');
  const resultsCountText = document.getElementById('resultsCountText');
  const sortDropdown = document.getElementById('sortDropdown');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');
  const activeTagsStrip = document.getElementById('activeTagsStrip');

  // Filter Inputs
  const inStockCheck = document.getElementById('filterInStock');
  const outOfStockCheck = document.getElementById('filterOutOfStock');
  const priceRangeInput = document.getElementById('priceRangeSlider');
  const priceSliderTrack = document.getElementById('priceSliderTrack');
  const minPriceInput = document.getElementById('minPriceInput');
  const maxPriceInput = document.getElementById('maxPriceInput');
  const sizeCheckboxes = document.querySelectorAll('.size-checkbox');
  const colorDots = document.querySelectorAll('.filter-color-dot');
  const silhouetteCheckboxes = document.querySelectorAll('.silhouette-checkbox');
  const craftCheckboxes = document.querySelectorAll('.craft-checkbox');

  // Grid Switchers
  const gridViewBtns = document.querySelectorAll('.grid-view-btn');

  // Quick View Modal
  const quickviewModal = document.getElementById('quickviewModal');
  const quickviewCloseBtn = document.getElementById('quickviewCloseBtn');
  const qvImg = document.getElementById('qvImg');
  const qvTitle = document.getElementById('qvTitle');
  const qvPrice = document.getElementById('qvPrice');
  const qvDesc = document.getElementById('qvDesc');
  const qvKalis = document.getElementById('qvKalis');
  const qvFabric = document.getElementById('qvFabric');
  const qvCraft = document.getElementById('qvCraft');
  const qvColor = document.getElementById('qvColor');
  const qvReserveBtn = document.getElementById('qvReserveBtn');
  const qvAddToCartBtn = document.getElementById('qvAddToCartBtn');
  let currentQuickViewItem = null;

  // Mobile Filter Drawer
  const mobileFilterBtn = document.getElementById('mobileFilterBtn');
  const filtersSidebar = document.getElementById('filtersSidebar');

  // State
  let currentFilters = {
    inStock: true,
    outOfStock: false,
    maxPrice: 500000,
    minPrice: 200000,
    sizes: [],
    selectedColor: null,
    silhouettes: [],
    crafts: []
  };

  let currentSort = 'featured';
  let wishlist = new Set();

  // Pagination State (8 items per page -> 3 full pages for 24 ensembles)
  const ITEMS_PER_PAGE = 8;
  let currentPage = 1;
  let filteredItems = [...ANARKALI_COLLECTION];

  // -------------------------------------------------------------------------
  // 3. Render Product Cards
  // -------------------------------------------------------------------------
  function renderProducts(items) {
    if (!productsGrid) return;
    productsGrid.innerHTML = '';

    if (items.length === 0) {
      productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 5rem 2rem;">
          <span style="font-size: 2.5rem; display: block; margin-bottom: 1rem; color: var(--color-gold-champagne, #dfbe76);">✦</span>
          <h3 style="font-family: var(--font-serif); font-size: 1.6rem; color: #fff; margin-bottom: 0.8rem;">No Ensembles Match Your Selected Filters</h3>
          <p style="color: var(--color-text-dim); font-size: 0.9rem; margin-bottom: 1.8rem;">Try clearing your filter parameters to explore the complete royal archive.</p>
          <button class="atelier-btn-gold-solid" id="emptyResetBtn" style="padding: 0.75rem 1.8rem;">Reset All Filters</button>
        </div>
      `;
      document.getElementById('emptyResetBtn')?.addEventListener('click', resetFilters);
      return;
    }

    items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'anarkali-product-card';
      card.setAttribute('data-id', item.id);

      const isWishlisted = wishlist.has(item.id);

      card.innerHTML = `
        <div class="card-media-wrap">
          <span class="card-badge-pill">${item.badge}</span>
          <button class="card-wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${item.id}" title="Save to Atelier Wishlist" aria-label="Save to Wishlist">
            ${isWishlisted ? '♥' : '♡'}
          </button>
          <img src="${item.image}" alt="${item.title}" class="card-product-img" loading="lazy">
          
          <div class="card-carousel-dots" aria-hidden="true">
            <span class="carousel-dot active"></span>
            <span class="carousel-dot"></span>
            <span class="carousel-dot"></span>
            <span class="carousel-dot"></span>
          </div>

          <div class="card-quick-overlay">
            <button class="card-quick-btn" data-id="${item.id}">✦ Quick View</button>
          </div>
        </div>

        <div class="card-info-wrap">
          <h3 class="card-ensemble-title">${item.title}</h3>
          <p class="card-specs-line">${item.kalis} Kalis • ${item.flareMeters}m Flare • ${item.fabric.split('&')[0]}</p>
          
          <div class="card-price-row">
            <span class="card-current-price">₹ ${item.price.toLocaleString('en-IN')}</span>
            <span class="card-emi-tag">${item.emiText}</span>
          </div>

          <div class="card-bottom-bar">
            <div class="card-swatch-list">
              <span class="card-swatch-pip dot-${item.color}" title="${item.colorName}"></span>
              <span class="card-swatch-pip dot-ivory" title="Ivory Resham"></span>
            </div>
            <button class="card-action-reserve" data-id="${item.id}">
              <span>Inspect</span>
              <span>→</span>
            </button>
          </div>
        </div>
      `;

      productsGrid.appendChild(card);
    });

    attachCardEventListeners();
  }

  // -------------------------------------------------------------------------
  // 3b. Interactive Pagination Engine (Pages 1, 2, 3...)
  // -------------------------------------------------------------------------
  function renderPagination(totalItems) {
    const paginationContainer = document.getElementById('catalogPagination') || document.querySelector('.catalog-pagination-wrap');
    if (!paginationContainer) return;

    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    if (totalItems <= ITEMS_PER_PAGE) {
      paginationContainer.style.display = 'none';
      return;
    }
    paginationContainer.style.display = 'flex';

    let html = '';
    if (currentPage > 1) {
      html += `<button class="page-btn" data-page="${currentPage - 1}" aria-label="Previous Page">‹</button>`;
    }

    for (let p = 1; p <= totalPages; p++) {
      html += `<button class="page-btn ${p === currentPage ? 'active' : ''}" data-page="${p}" ${p === currentPage ? 'aria-current="page"' : ''}>${p}</button>`;
    }

    if (currentPage < totalPages) {
      html += `<button class="page-btn" data-page="${currentPage + 1}" aria-label="Next Page">›</button>`;
    }

    paginationContainer.innerHTML = html;

    // Attach click listeners to all page buttons
    paginationContainer.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const pageTarget = parseInt(btn.dataset.page, 10);
        if (!isNaN(pageTarget) && pageTarget !== currentPage) {
          currentPage = pageTarget;
          displayCurrentPage();
          const targetSection = document.getElementById('productsGrid') || document.querySelector('.catalog-content-col');
          if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  function displayCurrentPage() {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredItems.length);
    const pageItems = filteredItems.slice(startIndex, endIndex);

    renderProducts(pageItems);
    renderPagination(filteredItems.length);

    if (resultsCountText) {
      if (filteredItems.length === 0) {
        resultsCountText.textContent = `0 Ensembles Found`;
      } else {
        const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE) || 1;
        resultsCountText.textContent = `Showing ${startIndex + 1}–${endIndex} of ${filteredItems.length} Royal Couture Ensembles (Page ${currentPage} of ${totalPages})`;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. Card Event Listeners (Wishlist & Quick View)
  // -------------------------------------------------------------------------
  function attachCardEventListeners() {
    document.querySelectorAll('.card-wishlist-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        if (wishlist.has(id)) {
          wishlist.delete(id);
          btn.classList.remove('active');
          btn.textContent = '♡';
        } else {
          wishlist.add(id);
          btn.classList.add('active');
          btn.textContent = '♥';
        }
      });
    });

    document.querySelectorAll('.card-quick-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openQuickView(btn.getAttribute('data-id'));
      });
    });

    document.querySelectorAll('.card-action-reserve').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openQuickView(btn.getAttribute('data-id'));
      });
    });

    document.querySelectorAll('.anarkali-product-card').forEach(card => {
      card.addEventListener('click', () => {
        openQuickView(card.getAttribute('data-id'));
      });
    });
  }

  // -------------------------------------------------------------------------
  // 5. Filtering & Sorting Engine
  // -------------------------------------------------------------------------
  function filterAndSortProducts() {
    let result = ANARKALI_COLLECTION.filter(item => {
      // In stock
      if (currentFilters.inStock && !currentFilters.outOfStock) {
        if (!item.inStock) return false;
      }

      // Price Range
      if (item.price > currentFilters.maxPrice || item.price < currentFilters.minPrice) {
        return false;
      }

      // Color filter
      if (currentFilters.selectedColor && item.color !== currentFilters.selectedColor) {
        return false;
      }

      // Sizes filter
      if (currentFilters.sizes.length > 0) {
        const matchesSize = currentFilters.sizes.some(sz => item.sizes.includes(sz));
        if (!matchesSize) return false;
      }

      // Silhouette / Kalis filter
      if (currentFilters.silhouettes.length > 0) {
        const matchesSil = currentFilters.silhouettes.some(sil => {
          if (sil === '24') return item.kalis === 24;
          if (sil === '28-32') return item.kalis >= 28 && item.kalis <= 32;
          if (sil === '36') return item.kalis >= 36;
          if (sil === 'angrakha') return item.category === 'Angrakha';
          if (sil === 'peshwas') return item.category === 'Peshwas';
          return true;
        });
        if (!matchesSil) return false;
      }

      // Craftsmanship filter
      if (currentFilters.crafts.length > 0) {
        const matchesCraft = currentFilters.crafts.some(c => item.craft.includes(c));
        if (!matchesCraft) return false;
      }

      return true;
    });

    // Sorting
    if (currentSort === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'flare') {
      result.sort((a, b) => b.flareMeters - a.flareMeters);
    } else if (currentSort === 'title') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    filteredItems = result;
    currentPage = 1;
    displayCurrentPage();
    renderActiveFilterTags();
  }

  // -------------------------------------------------------------------------
  // 6. Active Filter Tags
  // -------------------------------------------------------------------------
  function renderActiveFilterTags() {
    if (!activeTagsStrip) return;
    activeTagsStrip.innerHTML = '';

    const tags = [];

    if (currentFilters.selectedColor) {
      tags.push({ label: `Color: ${currentFilters.selectedColor.toUpperCase()}`, type: 'color' });
    }
    if (currentFilters.maxPrice < 500000) {
      tags.push({ label: `Under ₹${(currentFilters.maxPrice / 100000).toFixed(1)}L`, type: 'price' });
    }
    currentFilters.sizes.forEach(s => {
      tags.push({ label: `Size: ${s}`, type: 'size', val: s });
    });
    currentFilters.silhouettes.forEach(sil => {
      tags.push({ label: `Kalis: ${sil}`, type: 'sil', val: sil });
    });

    tags.forEach(t => {
      const tag = document.createElement('span');
      tag.className = 'filter-tag-pill';
      tag.innerHTML = `
        <span>${t.label}</span>
        <button class="filter-tag-remove" data-type="${t.type}" data-val="${t.val || ''}">×</button>
      `;
      activeTagsStrip.appendChild(tag);
    });

    document.querySelectorAll('.filter-tag-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const type = btn.getAttribute('data-type');
        const val = btn.getAttribute('data-val');

        if (type === 'color') {
          currentFilters.selectedColor = null;
          colorDots.forEach(d => d.classList.remove('active'));
        } else if (type === 'price') {
          currentFilters.maxPrice = 500000;
          if (priceRangeInput) priceRangeInput.value = 500000;
          if (maxPriceInput) maxPriceInput.value = '5,00,000';
          if (priceSliderTrack) priceSliderTrack.style.right = '0%';
        } else if (type === 'size') {
          currentFilters.sizes = currentFilters.sizes.filter(s => s !== val);
          sizeCheckboxes.forEach(cb => { if (cb.value === val) cb.checked = false; });
        } else if (type === 'sil') {
          currentFilters.silhouettes = currentFilters.silhouettes.filter(s => s !== val);
          silhouetteCheckboxes.forEach(cb => { if (cb.value === val) cb.checked = false; });
        }

        filterAndSortProducts();
      });
    });
  }

  function resetFilters() {
    currentFilters = {
      inStock: true,
      outOfStock: false,
      maxPrice: 500000,
      minPrice: 200000,
      sizes: [],
      selectedColor: null,
      silhouettes: [],
      crafts: []
    };

    if (inStockCheck) inStockCheck.checked = true;
    if (outOfStockCheck) outOfStockCheck.checked = false;
    if (priceRangeInput) priceRangeInput.value = 500000;
    if (maxPriceInput) maxPriceInput.value = '5,00,000';
    if (priceSliderTrack) priceSliderTrack.style.right = '0%';

    sizeCheckboxes.forEach(cb => cb.checked = false);
    silhouetteCheckboxes.forEach(cb => cb.checked = false);
    craftCheckboxes.forEach(cb => cb.checked = false);
    colorDots.forEach(d => d.classList.remove('active'));

    filterAndSortProducts();
  }

  clearFiltersBtn?.addEventListener('click', resetFilters);

  // -------------------------------------------------------------------------
  // 7. Filter Event Listeners
  // -------------------------------------------------------------------------
  inStockCheck?.addEventListener('change', () => {
    currentFilters.inStock = inStockCheck.checked;
    filterAndSortProducts();
  });

  outOfStockCheck?.addEventListener('change', () => {
    currentFilters.outOfStock = outOfStockCheck.checked;
    filterAndSortProducts();
  });

  // Price Slider Listener
  priceRangeInput?.addEventListener('input', () => {
    const val = parseInt(priceRangeInput.value, 10);
    currentFilters.maxPrice = val;
    if (maxPriceInput) maxPriceInput.value = val.toLocaleString('en-IN');
    const pct = ((val - 200000) / (500000 - 200000)) * 100;
    if (priceSliderTrack) {
      priceSliderTrack.style.right = `${100 - pct}%`;
    }
    filterAndSortProducts();
  });

  // Sizes
  sizeCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      currentFilters.sizes = Array.from(sizeCheckboxes).filter(c => c.checked).map(c => c.value);
      filterAndSortProducts();
    });
  });

  // Color Swatch Dots
  colorDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const color = dot.getAttribute('data-color');
      if (currentFilters.selectedColor === color) {
        currentFilters.selectedColor = null;
        dot.classList.remove('active');
      } else {
        colorDots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        currentFilters.selectedColor = color;
      }
      filterAndSortProducts();
    });
  });

  // Silhouette / Kalis
  silhouetteCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      currentFilters.silhouettes = Array.from(silhouetteCheckboxes).filter(c => c.checked).map(c => c.value);
      filterAndSortProducts();
    });
  });

  // Crafts
  craftCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      currentFilters.crafts = Array.from(craftCheckboxes).filter(c => c.checked).map(c => c.value);
      filterAndSortProducts();
    });
  });

  // Sort Dropdown
  sortDropdown?.addEventListener('change', () => {
    currentSort = sortDropdown.value;
    filterAndSortProducts();
  });

  // Accordion Toggle
  document.querySelectorAll('.filter-group-header').forEach(header => {
    header.addEventListener('click', () => {
      const group = header.closest('.filter-accordion-group');
      group?.classList.toggle('collapsed');
    });
  });

  // -------------------------------------------------------------------------
  // 8. Grid Column Switcher (2, 3, 4 Cols)
  // -------------------------------------------------------------------------
  gridViewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      gridViewBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cols = btn.getAttribute('data-cols');
      if (productsGrid) {
        productsGrid.classList.remove('cols-2', 'cols-3', 'cols-4');
        productsGrid.classList.add(`cols-${cols}`);
      }
    });
  });

  // -------------------------------------------------------------------------
  // 9. Quick View Modal
  // -------------------------------------------------------------------------
  function openQuickView(id) {
    const item = ANARKALI_COLLECTION.find(x => x.id === id);
    if (!item || !quickviewModal) return;

    currentQuickViewItem = item;

    if (qvImg) qvImg.src = item.image;
    if (qvTitle) qvTitle.textContent = item.title;
    if (qvPrice) qvPrice.textContent = `₹ ${item.price.toLocaleString('en-IN')}`;
    if (qvDesc) qvDesc.textContent = item.description;
    if (qvKalis) qvKalis.textContent = `${item.kalis} Fluted Panels (${item.flareMeters}m Flare)`;
    if (qvFabric) qvFabric.textContent = item.fabric;
    if (qvCraft) qvCraft.textContent = item.craft;
    if (qvColor) qvColor.textContent = item.colorName;
    if (qvAddToCartBtn) qvAddToCartBtn.innerHTML = '<span>Add to Couture Bag 🛍</span>';

    quickviewModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeQuickView() {
    quickviewModal?.classList.remove('active');
    document.body.style.overflow = '';
  }

  quickviewCloseBtn?.addEventListener('click', closeQuickView);
  quickviewModal?.addEventListener('click', (e) => {
    if (e.target === quickviewModal) closeQuickView();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && quickviewModal?.classList.contains('active')) {
      closeQuickView();
    }
  });

  qvAddToCartBtn?.addEventListener('click', () => {
    if (currentQuickViewItem) {
      addToCart(currentQuickViewItem);
      qvAddToCartBtn.innerHTML = '<span>✓ Added to Couture Bag!</span>';
      setTimeout(() => {
        if (qvAddToCartBtn) qvAddToCartBtn.innerHTML = '<span>Add to Couture Bag 🛍</span>';
      }, 2200);
    }
  });

  qvReserveBtn?.addEventListener('click', () => {
    closeQuickView();
    window.location.href = 'index.html#contact';
  });

  // -------------------------------------------------------------------------
  // 10. Mobile Filter Toggle
  // -------------------------------------------------------------------------
  mobileFilterBtn?.addEventListener('click', () => {
    filtersSidebar?.classList.toggle('mobile-open');
  });

  // -------------------------------------------------------------------------
  // 11. Initial Render
  // -------------------------------------------------------------------------
  filterAndSortProducts();
});
