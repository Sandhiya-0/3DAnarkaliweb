/**
 * ANARKALI ATELIER — Royal Haute Couture Experience
 * Dual-Act Experience Engine:
 * Act 1: 240-Frame Boutique 3D Video Runway Animation (Scroll & Drag Scrubbing)
 * Act 2: Royal Sapphire Velvet Curtain Unveiling -> Interactive 3D Virtual Wardrobe
 * Powered by Three.js & GSAP
 */

import { VirtualWardrobe3D, ANARKALI_WARDROBE_DATA } from './virtual-wardrobe-3d.js';
import { fetchWardrobe } from './api.js';
import { initCoutureShowroom } from './couture-showroom.js';
import { gsap } from 'gsap';
import { addToCart } from './cart-manager.js';

function initAtelier() {
  // -------------------------------------------------------------------------
  // 1. Elements
  // -------------------------------------------------------------------------
  const heroContainer = document.getElementById('hero');
  const stickyViewport = document.getElementById('stickyViewport');
  const canvasStage = document.getElementById('canvasStage');
  const canvas = document.getElementById('anarkaliCanvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const fallbackPoster = document.getElementById('canvasFallbackPoster');
  const canvasLoader = document.getElementById('canvasLoader');
  const loaderText = document.getElementById('loaderText');
  const heroInteractionHint = document.getElementById('heroInteractionHint');
  const heroReferencePanel = document.querySelector('.hero-reference-left-panel');
  const jumpToWardrobeBtn = document.getElementById('jumpToWardrobeBtn');

  // Curtain & Wardrobe Elements
  const royalCurtainTheatre = document.getElementById('royalCurtainTheatre');
  const curtainLeft = document.getElementById('curtainLeft');
  const curtainRight = document.getElementById('curtainRight');
  const curtainScrollCue = document.getElementById('curtainScrollCue');
  const curtainCueLabel = document.getElementById('curtainCueLabel');
  const curtainCueMouse = document.getElementById('curtainCueMouse');
  const curtainCueChevrons = document.getElementById('curtainCueChevrons');
  const closeCurtainsBtn = document.getElementById('closeCurtainsBtn');
  const virtualWardrobeRoom = document.getElementById('virtualWardrobeRoom');
  const wardrobe3dContainer = document.getElementById('wardrobe3dCanvasContainer');
  const wardrobeDragHint = document.getElementById('wardrobeDragHint');
  const dragHintText = document.getElementById('dragHintText');
  const dragHandIndicator = document.getElementById('dragHandIndicator');
  const rackGarmentItems = document.querySelectorAll('.rack-garment-item');
  const navDressingRoomLink = document.getElementById('navDressingRoomLink');
  const mobileDressingRoomLink = document.getElementById('mobileDressingRoomLink');

  // HUD Elements
  const wardrobeSpecsHud = document.getElementById('wardrobeSpecsHud');
  const hudReturnBtn = document.getElementById('hudReturnBtn');
  const hudEyebrow = document.getElementById('hudEyebrow');
  const hudTitle = document.getElementById('hudTitle');
  const hudPrice = document.getElementById('hudPrice');
  const hudEmi = document.getElementById('hudEmi');
  const hudKalis = document.getElementById('hudKalis');
  const hudFlare = document.getElementById('hudFlare');
  const hudCraft = document.getElementById('hudCraft');
  const hudDesc = document.getElementById('hudDesc');
  const hudFabric = document.getElementById('hudFabric');
  const hudColor = document.getElementById('hudColor');
  const selectorSwatches = document.getElementById('selectorSwatches');
  const hudAddToCartBtn = document.getElementById('hudAddToCartBtn');

  // Navigation & Drawer Elements
  const masterHeader = document.getElementById('masterHeader');
  const siteHeader = document.getElementById('siteHeader');
  const collectionDrawer = document.getElementById('collectionDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const openCollectionBtn = document.getElementById('openCollectionBtn');
  const navCollectionLink = document.getElementById('navCollectionLink');
  const galleryMainImg = document.getElementById('galleryMainImg');
  const thumbBtns = document.querySelectorAll('.thumb-btn');

  // Mobile Nav Elements
  const navToggle = document.getElementById('navToggle');
  const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
  const mobileCloseBtn = document.getElementById('mobileCloseBtn');
  const mobileExploreBtn = document.getElementById('mobileExploreBtn');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  // Forms
  const consultationForm = document.getElementById('consultationForm');
  const formStatus = document.getElementById('formStatus');
  const newsletterForm = document.getElementById('newsletterForm');

  // -------------------------------------------------------------------------
  // 2. High-Performance Boutique Video Frame Animation Engine (240 Frames)
  // -------------------------------------------------------------------------
  const TOTAL_FRAMES = 240;
  const FRAME_BASE = 'assets/sapphire_sequence/frame_';
  const getFrameUrl = (idx) => `${FRAME_BASE}${String(idx).padStart(3, '0')}.webp?v=boutique_hd_2026`;

  const images = new Array(TOTAL_FRAMES);
  const loadedMap = new Array(TOTAL_FRAMES).fill(false);
  let loadedCount = 0;
  let targetFrame = 0;
  let currentFrame = 0;
  let lastDrawnFrame = -1;
  let isHeroVisible = true;
  let hasInteracted = false;

  function dismissInteractionHint() {
    if (!hasInteracted && heroInteractionHint) {
      hasInteracted = true;
      heroInteractionHint.classList.add('fade-out');
    }
  }

  function initPreloader() {
    const firstImg = new Image();
    firstImg.src = getFrameUrl(0);
    images[0] = firstImg;

    firstImg.onload = () => {
      loadedMap[0] = true;
      loadedCount++;
      drawFrame(0);
      if (fallbackPoster) {
        fallbackPoster.classList.add('loaded');
      }
      preloadRemainingFrames();
    };

    firstImg.onerror = () => {
      preloadRemainingFrames();
    };
  }

  function preloadRemainingFrames() {
    const keyframes = [];
    const intermediates = [];
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      if (i % 4 === 0) keyframes.push(i);
      else intermediates.push(i);
    }
    const loadQueue = [...keyframes, ...intermediates];
    let queueIdx = 0;
    const CONCURRENT_LIMIT = 8;
    let activeWorkers = 0;

    function pump() {
      while (activeWorkers < CONCURRENT_LIMIT && queueIdx < loadQueue.length) {
        const i = loadQueue[queueIdx++];
        activeWorkers++;
        const img = new Image();
        img.src = getFrameUrl(i);
        images[i] = img;

        img.onload = () => {
          loadedMap[i] = true;
          loadedCount++;
          activeWorkers--;
          const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
          if (loaderText) loaderText.textContent = `CALIBRATING CINEMATIC ATELIER • ${pct}%`;

          if (loadedCount >= TOTAL_FRAMES - 10 && canvasLoader) {
            canvasLoader.classList.add('hidden');
          }
          pump();
        };

        img.onerror = () => {
          loadedCount++;
          activeWorkers--;
          pump();
        };
      }
    }
    pump();
  }

  function getNearestLoadedIndex(target) {
    const idx = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(target)));
    if (loadedMap[idx]) return idx;

    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const down = idx - offset;
      if (down >= 0 && loadedMap[down]) return down;
      const up = idx + offset;
      if (up < TOTAL_FRAMES && loadedMap[up]) return up;
    }
    return 0;
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastDrawnFrame = -1;
      drawFrame(currentFrame);
    }
  }

  function drawFrame(idx) {
    if (!ctx || !canvas) return;
    const actualIdx = getNearestLoadedIndex(idx);
    const img = images[actualIdx];

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const scale = Math.max(cw / iw, ch / ih);
    const nw = iw * scale;
    const nh = ih * scale;
    const nx = (cw - nw) / 2;
    const ny = (ch - nh) / 2;

    ctx.drawImage(img, nx, ny, nw, nh);
    lastDrawnFrame = actualIdx;
  }

  function animationLoop() {
    if (isHeroVisible) {
      const diff = targetFrame - currentFrame;
      if (Math.abs(diff) > 0.01) {
        currentFrame += diff * 0.18;
        drawFrame(currentFrame);
      } else if (Math.round(currentFrame) !== lastDrawnFrame) {
        drawFrame(currentFrame);
      }
    }
    requestAnimationFrame(animationLoop);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 100);
  }, { passive: true });

  // Scrubbing & Drag Interactivity on Video Canvas
  let isVideoDragging = false;
  let videoStartX = 0;
  let videoStartFrame = 0;

  function onVideoPointerDown(e) {
    if (e.target !== canvas) return;
    isVideoDragging = true;
    videoStartX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    videoStartFrame = targetFrame;
    canvas?.classList.add('is-dragging');
    dismissInteractionHint();
  }

  function onVideoPointerMove(e) {
    if (!isVideoDragging) return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const deltaX = clientX - videoStartX;
    const frameDelta = (deltaX / (window.innerWidth * 0.85)) * TOTAL_FRAMES;
    targetFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, videoStartFrame - frameDelta));
    currentFrame = targetFrame;
  }

  function onVideoPointerUp() {
    if (!isVideoDragging) return;
    isVideoDragging = false;
    canvas?.classList.remove('is-dragging');

    // If user dragged to the end of the video (doors closing, frame >= 200),
    // smoothly scroll to the closed curtain plateau!
    if (targetFrame >= 200 && heroContainer) {
      const scrollableDist = heroContainer.offsetHeight - window.innerHeight;
      window.scrollTo({
        top: scrollableDist * 0.45,
        behavior: 'smooth'
      });
    }
  }

  if (canvas) {
    canvas.addEventListener('mousedown', onVideoPointerDown);
    window.addEventListener('mousemove', onVideoPointerMove, { passive: true });
    window.addEventListener('mouseup', onVideoPointerUp);

    canvas.addEventListener('touchstart', onVideoPointerDown, { passive: true });
    window.addEventListener('touchmove', onVideoPointerMove, { passive: true });
    window.addEventListener('touchend', onVideoPointerUp);
  }

  // Act 1: Initialize Boutique Video Runway Engine
  resizeCanvas();
  initPreloader();
  requestAnimationFrame(animationLoop);

  // -------------------------------------------------------------------------
  // 3. Three.js 3D Virtual Wardrobe Engine Initialization
  // -------------------------------------------------------------------------
  let wardrobe3d = null;
  let wardrobeData = ANARKALI_WARDROBE_DATA;
  let isCurtainOpen = false;
  let isCurtainManualOpen = false;
  let currentActiveDressId = 'pink';

  function init3DWardrobe() {
    try {
      if (!wardrobe3d && wardrobe3dContainer) {
        wardrobe3d = new VirtualWardrobe3D(wardrobe3dContainer);
        populateHudSwatches();
        selectDress('pink');
      }
    } catch (err) {
      console.warn('3D initialization note:', err);
    }
  }

  function populateHudSwatches() {
    if (!selectorSwatches) return;
    selectorSwatches.innerHTML = '';

    const colorHexMap = {
      pink: '#ec4899',
      ivory: '#f5eee2',
      sapphire: '#1e40af',
      turquoise: '#38bdf8',
      maroon: '#881337',
      lavender: '#a855f7',
      black: '#1f2937'
    };

    Object.keys(wardrobeData).forEach((key) => {
      const data = wardrobeData[key];
      const btn = document.createElement('button');
      btn.className = `swatch-btn ${key === currentActiveDressId ? 'active' : ''}`;
      btn.style.backgroundColor = colorHexMap[key] || '#dfbe76';
      btn.title = data.title;
      btn.setAttribute('aria-label', `Select ${data.title}`);
      btn.dataset.dressId = key;

      const onSelectSwatch = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        selectDress(key);
      };

      btn.addEventListener('click', onSelectSwatch);
      btn.addEventListener('touchend', onSelectSwatch);

      selectorSwatches.appendChild(btn);
    });
  }

  function updateHud(dressData) {
    if (!wardrobeSpecsHud || !dressData) return;

    wardrobeSpecsHud.classList.remove('hidden');
    if (hudEyebrow) hudEyebrow.textContent = dressData.category;
    if (hudTitle) hudTitle.textContent = dressData.title;
    if (hudPrice) hudPrice.textContent = dressData.price;
    if (hudEmi) hudEmi.textContent = dressData.emiText;
    if (hudKalis) hudKalis.textContent = `✦ ${dressData.kalis} KALIS`;
    if (hudFlare) hudFlare.textContent = `✦ ${dressData.flare}`;
    if (hudCraft) hudCraft.textContent = `✦ ${dressData.craft}`;
    if (hudDesc) hudDesc.textContent = dressData.description;
    if (hudFabric) hudFabric.textContent = dressData.fabric;
    if (hudColor) hudColor.textContent = dressData.colorName;

    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      if (btn.dataset.dressId === dressData.id) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    rackGarmentItems.forEach((item) => {
      if (item.dataset.dressId === dressData.id) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  function selectDress(dressId) {
    currentActiveDressId = dressId;
    const data = wardrobeData[dressId];
    if (!data) return;

    if (wardrobe3d) {
      wardrobe3d.focusDress(dressId, (d) => {
        updateHud(d);
      });
    }
    updateHud(data);

    if (dragHintText) {
      dragHintText.textContent = `Drag to Rotate 360°`;
    }

    rackGarmentItems.forEach((item) => {
      item.classList.toggle('active', item.dataset.dressId === dressId);
    });
  }

  let showroomInitialized = false;
  fetchWardrobe().then((data) => {
    wardrobeData = data;
    if (!showroomInitialized) {
      showroomInitialized = true;
      initCoutureShowroom(virtualWardrobeRoom, wardrobeData, selectDress);
    }
    populateHudSwatches();
    if (wardrobeData[currentActiveDressId]) {
      updateHud(wardrobeData[currentActiveDressId]);
    }
  });

  // -------------------------------------------------------------------------
  // 4. Velvet Curtain Unveiling & Dressing Room Revealed
  // -------------------------------------------------------------------------
  function openCurtainSequence() {
    isCurtainManualOpen = true;
    isCurtainOpen = true;

    // 1. Fade out scroll cue gently
    if (curtainScrollCue) {
      gsap.to(curtainScrollCue, {
        opacity: 0,
        scale: 0.92,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => {
          curtainScrollCue.style.visibility = 'hidden';
        }
      });
    }

    // 2. Prepare and reveal the 3D dressing room
    if (virtualWardrobeRoom) {
      virtualWardrobeRoom.style.visibility = 'visible';
      virtualWardrobeRoom.style.pointerEvents = 'auto';
      gsap.to(virtualWardrobeRoom, {
        opacity: 1,
        duration: 1.15,
        ease: 'power2.out'
      });
    }

    // 3. Initialize 3D WebGL Engine & load default dress
    init3DWardrobe();

    // 4. Smoothly glide royal velvet curtains open
    if (curtainLeft && curtainRight) {
      gsap.to(curtainLeft, {
        xPercent: -102,
        duration: 2.2,
        ease: 'power3.inOut'
      });
      gsap.to(curtainRight, {
        xPercent: 102,
        duration: 2.2,
        ease: 'power3.inOut',
        onComplete: () => {
          if (royalCurtainTheatre) {
            royalCurtainTheatre.style.pointerEvents = 'none';
          }
        }
      });
    }

    // 5. Synchronize scroll position smoothly to the dressing room stage
    if (heroContainer) {
      const scrollableDist = heroContainer.offsetHeight - window.innerHeight;
      window.scrollTo({
        top: scrollableDist * 0.86,
        behavior: 'smooth'
      });
    }
  }

  function closeCurtainSequence() {
    isCurtainManualOpen = false;
    isCurtainOpen = false;

    if (royalCurtainTheatre) {
      royalCurtainTheatre.style.pointerEvents = 'auto';
      royalCurtainTheatre.style.opacity = '1';
      royalCurtainTheatre.style.visibility = 'visible';
    }

    if (curtainScrollCue) {
      curtainScrollCue.style.visibility = 'visible';
      if (curtainCueLabel) curtainCueLabel.textContent = 'SCROLL DOWN';
      if (curtainCueMouse) curtainCueMouse.style.display = 'none';
      if (curtainCueChevrons) curtainCueChevrons.style.display = 'flex';
      gsap.to(curtainScrollCue, {
        opacity: 1,
        scale: 1,
        duration: 0.5,
        delay: 0.25,
        ease: 'power2.out'
      });
    }

    if (curtainLeft && curtainRight) {
      gsap.to(curtainLeft, {
        xPercent: 0,
        duration: 1.9,
        ease: 'power3.inOut'
      });
      gsap.to(curtainRight, {
        xPercent: 0,
        duration: 1.9,
        ease: 'power3.inOut',
        onComplete: () => {
          if (virtualWardrobeRoom) {
            virtualWardrobeRoom.style.opacity = '0';
            virtualWardrobeRoom.style.visibility = 'hidden';
            virtualWardrobeRoom.style.pointerEvents = 'none';
          }
        }
      });
    }

    if (heroContainer) {
      const scrollableDist = heroContainer.offsetHeight - window.innerHeight;
      window.scrollTo({
        top: scrollableDist * 0.45,
        behavior: 'smooth'
      });
    }
  }

  // Click & Touch anywhere on curtain to open smoothly
  const handleCurtainClick = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    openCurtainSequence();
  };

  royalCurtainTheatre?.addEventListener('click', handleCurtainClick);
  royalCurtainTheatre?.addEventListener('touchend', handleCurtainClick);
  curtainScrollCue?.addEventListener('click', handleCurtainClick);
  curtainScrollCue?.addEventListener('touchend', handleCurtainClick);
  curtainLeft?.addEventListener('click', handleCurtainClick);
  curtainLeft?.addEventListener('touchend', handleCurtainClick);
  curtainRight?.addEventListener('click', handleCurtainClick);
  curtainRight?.addEventListener('touchend', handleCurtainClick);

  // Close Curtains inside dressing room -> smoothly slide shut
  closeCurtainsBtn?.addEventListener('click', (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    closeCurtainSequence();
  });
  closeCurtainsBtn?.addEventListener('touchend', (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    closeCurtainSequence();
  });

  // Jump from Navigation directly into 3D Virtual Dressing Room
  function jumpToDressingRoom(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    openCurtainSequence();
  }

  jumpToWardrobeBtn?.addEventListener('click', jumpToDressingRoom);
  navDressingRoomLink?.addEventListener('click', jumpToDressingRoom);
  mobileDressingRoomLink?.addEventListener('click', (e) => {
    jumpToDressingRoom(e);
    mobileMenuOverlay?.classList.remove('active');
  });

  // Interactive Drag Hint Pill (Clicking pill triggers smooth 360° spin)
  if (wardrobeDragHint) {
    const onDragHintClick = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (wardrobe3d) {
        wardrobe3d.spinDress360();
      }
      if (dragHandIndicator) {
        gsap.to(dragHandIndicator, {
          opacity: 0,
          duration: 0.35,
          onComplete: () => {
            dragHandIndicator.style.display = 'none';
          }
        });
      }
    };
    wardrobeDragHint.addEventListener('click', onDragHintClick);
    wardrobeDragHint.addEventListener('touchend', onDragHintClick);
  }

  // -------------------------------------------------------------------------
  // 5. Wall Hanger Garment Interactions
  // -------------------------------------------------------------------------
  rackGarmentItems.forEach((item) => {
    const handleSelectDress = (e) => {
      if (e) {
        e.stopPropagation();
      }
      const dressId = item.dataset.dressId;
      if (dressId) {
        selectDress(dressId);
      }
    };

    item.addEventListener('click', handleSelectDress);
    item.addEventListener('touchend', (e) => {
      e.preventDefault();
      handleSelectDress(e);
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSelectDress(e);
      }
    });
  });

  hudReturnBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (wardrobe3d) {
      wardrobe3d.returnToHanger(() => {
        wardrobeSpecsHud?.classList.add('hidden');
        rackGarmentItems.forEach(i => i.classList.remove('active'));
      });
    }
  });
  hudReturnBtn?.addEventListener('touchend', (e) => {
    e.preventDefault();
    e.stopPropagation();
    hudReturnBtn.click();
  });

  const handleAddToCart = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const data = wardrobeData[currentActiveDressId];
    if (!data) return;

    addToCart({
      id: `wardrobe-${data.id}`,
      title: data.title,
      category: data.category,
      kalis: data.kalis,
      flareMeters: parseFloat(data.flare) || 20.0,
      color: data.id,
      colorName: data.colorName,
      price: data.priceNum,
      image: `assets/hangers/hanger_${data.id}.jpg`,
      badge: `${data.kalis}-KALI FLARE`,
      craft: data.craft,
      fabric: data.fabric
    }, 'Bespoke Custom Fitting');

    showLuxuryToast(`✦ Added to Couture Bag — ${data.title}`);
  };

  hudAddToCartBtn?.addEventListener('click', handleAddToCart);
  hudAddToCartBtn?.addEventListener('touchend', handleAddToCart);

  function showLuxuryToast(message) {
    let toast = document.getElementById('coutureToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'coutureToast';
      toast.style.cssText = `
        position: fixed;
        bottom: 2.5rem;
        right: 2.5rem;
        background: linear-gradient(135deg, rgba(8, 22, 52, 0.96) 0%, rgba(4, 12, 28, 0.98) 100%);
        border: 1.5px solid #dfbe76;
        border-radius: 30px;
        padding: 0.85rem 1.8rem;
        color: #fffdf9;
        font-family: var(--font-sans);
        font-size: 0.78rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        font-weight: 600;
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.9), 0 0 25px rgba(223, 190, 118, 0.4);
        z-index: 9999;
        backdrop-filter: blur(14px);
        transform: translateY(20px);
        opacity: 0;
        transition: all 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
        pointer-events: none;
      `;
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
    }, 3200);
  }

  // -------------------------------------------------------------------------
  // 6. Scroll & Navigation Behaviors (The Dual-Act Scroll Controller)
  // -------------------------------------------------------------------------
  function onScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (scrollY > 40) {
      siteHeader?.classList.add('scrolled');
    } else {
      siteHeader?.classList.remove('scrolled');
    }

    if (heroContainer) {
      const heroRect = heroContainer.getBoundingClientRect();
      const heroHeight = heroContainer.offsetHeight;
      const scrollableDist = heroHeight - window.innerHeight;

      if (scrollableDist > 0) {
        const currentHeroScroll = Math.max(0, -heroRect.top);
        const progress = Math.max(0, Math.min(1, currentHeroScroll / scrollableDist));

        // =============================================================
        // 3-ACT CHRONOLOGICAL SEQUENCE:
        // 1. Boutique Video (Model Runway & 360° Twirl -> Boutique Doors Closing)
        // 2. Screen Opening (Closed Royal Blue Curtain -> Smooth Parting from Center)
        // 3. Dressing Room (Royal Blue Haveli Dressing Room, Chandelier, Wall Rack & 3D Rotating Model)
        // =============================================================
        const ACT1_VIDEO_END = 0.38;       // Video sequence completes & doors finish closing
        const ACT2_CURTAIN_PLATEAU = 0.50; // Closed curtain duration
        const ACT2_OPEN_END = 0.80;        // Curtains fully opened

        const curtainsTweening = Boolean(
          (curtainLeft && gsap.isTweening(curtainLeft)) ||
          (curtainRight && gsap.isTweening(curtainRight))
        );

        if (progress <= ACT1_VIDEO_END) {
          // -----------------------------------------------------------
          // ACT 1: BOUTIQUE VIDEO RUNWAY (Frames 0 to 239)
          // -----------------------------------------------------------
          const vProgress = Math.min(1, Math.max(0, progress / (ACT1_VIDEO_END - 0.02)));
          targetFrame = Math.round(vProgress * (TOTAL_FRAMES - 1));

          // Canvas stage is active
          if (canvasStage) {
            canvasStage.style.opacity = '1';
            canvasStage.style.visibility = 'visible';
            canvasStage.style.pointerEvents = 'auto';
          }

          // Left panel typography fades as doors begin closing
          if (heroReferencePanel) {
            if (progress <= 0.24) {
              heroReferencePanel.style.opacity = '1';
              heroReferencePanel.style.visibility = 'visible';
            } else if (progress <= 0.34) {
              const panelOp = Math.max(0, 1 - (progress - 0.24) / 0.10);
              heroReferencePanel.style.opacity = String(panelOp);
              heroReferencePanel.style.visibility = panelOp > 0.05 ? 'visible' : 'hidden';
            } else {
              heroReferencePanel.style.opacity = '0';
              heroReferencePanel.style.visibility = 'hidden';
            }
          }

          // Royal curtains are hidden during boutique video
          if (royalCurtainTheatre && !curtainsTweening) {
            royalCurtainTheatre.style.opacity = '0';
            royalCurtainTheatre.style.visibility = 'hidden';
            royalCurtainTheatre.style.pointerEvents = 'none';
          }

          // Dressing room is hidden
          if (virtualWardrobeRoom && !curtainsTweening) {
            virtualWardrobeRoom.style.opacity = '0';
            virtualWardrobeRoom.style.visibility = 'hidden';
            virtualWardrobeRoom.style.pointerEvents = 'none';
          }

          if (curtainLeft && curtainRight && !curtainsTweening) {
            gsap.set(curtainLeft, { xPercent: 0 });
            gsap.set(curtainRight, { xPercent: 0 });
          }

        } else if (progress <= ACT2_CURTAIN_PLATEAU) {
          // -----------------------------------------------------------
          // ACT 2A: CLOSED ROYAL BLUE CURTAIN (Appears after door closing)
          // -----------------------------------------------------------
          targetFrame = TOTAL_FRAMES - 1; // Doors stay closed

          const curtainFade = Math.min(1, (progress - ACT1_VIDEO_END) / 0.04);

          // Curtains cover the closed doors
          if (royalCurtainTheatre && !curtainsTweening) {
            royalCurtainTheatre.style.opacity = String(curtainFade);
            royalCurtainTheatre.style.visibility = 'visible';
            royalCurtainTheatre.style.pointerEvents = 'auto';
            royalCurtainTheatre.style.setProperty('--curtain-trim-opacity', '0');
          }

          if (curtainScrollCue && !curtainsTweening) {
            curtainScrollCue.style.visibility = 'visible';
            curtainScrollCue.style.opacity = String(curtainFade);
            if (curtainCueLabel) curtainCueLabel.textContent = 'SCROLL DOWN';
            if (curtainCueMouse) curtainCueMouse.style.display = 'none';
            if (curtainCueChevrons) curtainCueChevrons.style.display = 'flex';
          }

          if (curtainLeft && curtainRight && !curtainsTweening) {
            gsap.set(curtainLeft, { xPercent: 0 });
            gsap.set(curtainRight, { xPercent: 0 });
          }

          if (canvasStage && progress >= 0.44) {
            canvasStage.style.opacity = '0';
            canvasStage.style.pointerEvents = 'none';
          }

          if (heroReferencePanel) {
            heroReferencePanel.style.opacity = '0';
            heroReferencePanel.style.visibility = 'hidden';
          }

          if (virtualWardrobeRoom && !curtainsTweening) {
            virtualWardrobeRoom.style.opacity = '0';
            virtualWardrobeRoom.style.visibility = 'hidden';
            virtualWardrobeRoom.style.pointerEvents = 'none';
          }

        } else if (progress < ACT2_OPEN_END) {
          // -----------------------------------------------------------
          // ACT 2B: SCREEN OPENING (Curtains smoothly parting from center)
          // -----------------------------------------------------------
          const openRatio = (progress - ACT2_CURTAIN_PLATEAU) / (ACT2_OPEN_END - ACT2_CURTAIN_PLATEAU);

          if (royalCurtainTheatre && !curtainsTweening) {
            royalCurtainTheatre.style.opacity = '1';
            royalCurtainTheatre.style.visibility = 'visible';
            royalCurtainTheatre.style.pointerEvents = openRatio > 0.85 ? 'none' : 'auto';
            royalCurtainTheatre.style.setProperty('--curtain-trim-opacity', String(Math.min(1, openRatio * 3)));
          }

          if (curtainScrollCue && !curtainsTweening) {
            const cueOp = Math.max(0, 1 - openRatio * 2.2);
            curtainScrollCue.style.opacity = String(cueOp);
            curtainScrollCue.style.visibility = cueOp > 0.05 ? 'visible' : 'hidden';
          }

          if (virtualWardrobeRoom && !curtainsTweening) {
            virtualWardrobeRoom.style.opacity = String(Math.min(1, openRatio * 1.4));
            virtualWardrobeRoom.style.visibility = 'visible';
            virtualWardrobeRoom.style.pointerEvents = openRatio > 0.85 ? 'auto' : 'none';
          }

          if (!wardrobe3d && openRatio > 0.08) {
            init3DWardrobe();
          }

          const leftOffset = -openRatio * 102;
          const rightOffset = openRatio * 102;
          if (curtainLeft && curtainRight && !curtainsTweening) {
            gsap.set(curtainLeft, { xPercent: leftOffset });
            gsap.set(curtainRight, { xPercent: rightOffset });
          }

          if (canvasStage) {
            canvasStage.style.opacity = '0';
            canvasStage.style.pointerEvents = 'none';
          }

        } else {
          // -----------------------------------------------------------
          // ACT 3: DRESSING ROOM (Full blue-themed room & 3D rotating Anarkali)
          // -----------------------------------------------------------
          if (royalCurtainTheatre && !curtainsTweening) {
            royalCurtainTheatre.style.opacity = '1';
            royalCurtainTheatre.style.visibility = 'visible';
            royalCurtainTheatre.style.pointerEvents = 'none';
            royalCurtainTheatre.style.setProperty('--curtain-trim-opacity', '1');
          }

          if (curtainScrollCue && !curtainsTweening) {
            curtainScrollCue.style.visibility = 'hidden';
            curtainScrollCue.style.opacity = '0';
          }

          if (virtualWardrobeRoom && !curtainsTweening) {
            virtualWardrobeRoom.style.opacity = '1';
            virtualWardrobeRoom.style.visibility = 'visible';
            virtualWardrobeRoom.style.pointerEvents = 'auto';
          }

          if (curtainLeft && curtainRight && !curtainsTweening) {
            gsap.set(curtainLeft, { xPercent: -102 });
            gsap.set(curtainRight, { xPercent: 102 });
          }

          if (!wardrobe3d) {
            init3DWardrobe();
          }

          if (canvasStage) {
            canvasStage.style.opacity = '0';
            canvasStage.style.pointerEvents = 'none';
          }
        }

        const isPastHero = progress >= 0.95 || currentHeroScroll >= scrollableDist * 0.95 || heroRect.bottom <= window.innerHeight + 50;
        if (isPastHero) {
          masterHeader?.classList.add('is-visible');
        } else {
          masterHeader?.classList.remove('is-visible');
        }
      } else {
        masterHeader?.classList.add('is-visible');
      }

      if (heroRect.bottom <= 0) {
        masterHeader?.classList.add('is-visible');
      }
    } else {
      masterHeader?.classList.add('is-visible');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Support ?scroll=0.4 or ?scroll=0.8 for testing / direct deep-linking
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('scroll') && heroContainer) {
    const targetRatio = parseFloat(urlParams.get('scroll')) || 0;
    const scrollableDist = heroContainer.offsetHeight - window.innerHeight;
    window.scrollTo({ top: scrollableDist * targetRatio, behavior: 'instant' });
    onScroll();
  }

  // -------------------------------------------------------------------------
  // 7. Interactive Collection Drawer & Modals
  // -------------------------------------------------------------------------
  const openDrawer = () => {
    collectionDrawer?.classList.add('active');
    collectionDrawer?.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    collectionDrawer?.classList.remove('active');
    collectionDrawer?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openCollectionBtn?.addEventListener('click', openDrawer);
  navCollectionLink?.addEventListener('click', (e) => {
    e.preventDefault();
    openDrawer();
  });

  mobileExploreBtn?.addEventListener('click', () => {
    closeMobileMenu();
    openDrawer();
  });

  closeDrawerBtn?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (collectionDrawer?.classList.contains('active')) closeDrawer();
      if (mobileMenuOverlay?.classList.contains('active')) closeMobileMenu();
    }
  });

  thumbBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-src');
      if (src && galleryMainImg) {
        galleryMainImg.style.opacity = '0.4';
        galleryMainImg.src = src;
        setTimeout(() => { galleryMainImg.style.opacity = '1'; }, 150);
      }
      thumbBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.getElementById('inquireLookBtn')?.addEventListener('click', () => {
    closeDrawer();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('clientName')?.focus();
  });

  // -------------------------------------------------------------------------
  // 8. Mobile Menu
  // -------------------------------------------------------------------------
  const openMobileMenu = () => {
    mobileMenuOverlay?.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeMobileMenu = () => {
    mobileMenuOverlay?.classList.remove('active');
    document.body.style.overflow = '';
  };

  navToggle?.addEventListener('click', openMobileMenu);
  mobileCloseBtn?.addEventListener('click', closeMobileMenu);
  mobileMenuOverlay?.addEventListener('click', (e) => {
    if (e.target === mobileMenuOverlay) closeMobileMenu();
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMobileMenu();
      if (link.classList.contains('mobile-collection-trigger')) {
        openDrawer();
      }
    });
  });

  // -------------------------------------------------------------------------
  // 9. Consultation Form & Newsletter (persisted to SQLite backend)
  // -------------------------------------------------------------------------
  consultationForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName')?.value.trim() || '';
    const email = document.getElementById('clientEmail')?.value.trim() || '';
    const serviceInterest = document.getElementById('serviceInterest')?.value || 'sapphire-anarkali';
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, serviceInterest })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not submit request.');
      if (formStatus) {
        formStatus.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'form-status success';
        span.textContent = `✦ Thank you, ${name || 'Esteemed Guest'}. Your private couture consultation request has been received. Our senior stylist will connect with you within 24 hours.`;
        formStatus.appendChild(span);
      }
      consultationForm.reset();
    } catch (err) {
      if (formStatus) {
        formStatus.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'form-status error';
        span.textContent = err.message;
        formStatus.appendChild(span);
      }
    }
  });

  newsletterForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input[type="email"]');
    const email = input?.value.trim() || '';
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not subscribe.');
      alert('Welcome to The Royal Dispatch. You have been added to our private salon guestlist.');
      newsletterForm.reset();
    } catch (err) {
      alert(err.message);
    }
  });

  // -------------------------------------------------------------------------
  // 10. Royal Flare & Kalidar Yardage Calculator
  // -------------------------------------------------------------------------
  const kaliPills = document.querySelectorAll('.kali-pill');
  const heightSlider = document.getElementById('clientHeightSlider');
  const zariSelect = document.getElementById('zariGradeSelect');
  const heightDisp = document.getElementById('heightValueDisp');
  const selectedKalisLbl = document.getElementById('selectedKalisLabel');

  const metricFlare = document.getElementById('metricFlareVal');
  const metricMeters = document.getElementById('metricMetersVal');
  const metricHours = document.getElementById('metricHoursVal');
  const metricPrice = document.getElementById('metricPriceVal');
  const calcReserveBtn = document.getElementById('calcReserveBtn');

  let currentKalis = 24;
  let baseFlare = 18.4;
  let baseHours = 140;
  let baseMeters = 28.0;
  let basePrice = 345000;

  function updateCalculator() {
    const heightCm = heightSlider ? parseInt(heightSlider.value, 10) : 168;
    const zariMultiplier = zariSelect ? parseFloat(zariSelect.value) : 1.0;

    const totalInches = heightCm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    if (heightDisp) heightDisp.textContent = `${feet}' ${inches}" (${heightCm} cm)`;

    const heightRatio = heightCm / 168;
    const calculatedMeters = (baseMeters * heightRatio).toFixed(1);
    const calculatedHours = Math.round(baseHours * (0.8 + 0.2 * heightRatio));
    const calculatedPrice = Math.round(basePrice * heightRatio * zariMultiplier);

    if (metricFlare) metricFlare.textContent = baseFlare.toFixed(1);
    if (metricMeters) metricMeters.textContent = calculatedMeters;
    if (metricHours) metricHours.textContent = calculatedHours;
    if (metricPrice) metricPrice.textContent = `₹ ${calculatedPrice.toLocaleString('en-IN')}`;
  }

  kaliPills.forEach(pill => {
    pill.addEventListener('click', () => {
      kaliPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      currentKalis = parseInt(pill.dataset.kalis, 10);
      baseFlare = parseFloat(pill.dataset.flare);
      baseHours = parseInt(pill.dataset.hours, 10);
      baseMeters = parseFloat(pill.dataset.meters);
      basePrice = parseInt(pill.dataset.price, 10);

      if (selectedKalisLbl) {
        selectedKalisLbl.textContent = `${currentKalis} Kalis (${pill.querySelector('.kali-flare-tag')?.textContent || ''})`;
      }
      updateCalculator();
    });
  });

  heightSlider?.addEventListener('input', updateCalculator);
  zariSelect?.addEventListener('change', updateCalculator);

  calcReserveBtn?.addEventListener('click', () => {
    const interestSelect = document.getElementById('serviceInterest');
    if (interestSelect) {
      interestSelect.value = 'sapphire-anarkali';
    }
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('clientName')?.focus();
  });

  // -------------------------------------------------------------------------
  // 11. Interactive Swatch Cluster
  // -------------------------------------------------------------------------
  const craftSwatches = document.querySelectorAll('#craftSwatchCluster .swatch');
  craftSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      craftSwatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
    });
  });
}

// Immediate execution check for deferred ES module environments
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAtelier);
} else {
  initAtelier();
}
