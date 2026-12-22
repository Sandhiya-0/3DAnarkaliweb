import * as THREE from 'three';
import { gsap } from 'gsap';

/**
 * VIRTUAL WARDROBE 3D ENGINE
 * Interactive Three.js WebGL Dressing Room Experience
 * Displays photorealistic, volumetric, high-fashion Anarkali couture garments
 * with true 360° rotating view, natural fabric draping, authentic zardozi embroidery,
 * studio lighting, glowing pedestal, and responsive touch/drag interaction.
 */

export const ANARKALI_WARDROBE_DATA = {
  pink: {
    id: 'pink',
    title: 'The Gulabi Queen Silk Kalidar',
    category: 'Mughal Haute Couture',
    kalis: 28,
    flare: '20.8 Meters',
    fabric: 'Pure Mulberry Silk & Tissue Organza',
    craft: 'Zardozi, Dabka & Resham Bullion',
    colorName: 'Rose Quartz & Imperial Gold',
    price: '₹ 3,90,000',
    priceNum: 390000,
    emiText: '₹32,500/Mo EMI Available',
    frontTexture: 'assets/realistic_dresses/pink_front.png',
    backTexture: 'assets/realistic_dresses/pink_back.png',
    baseColor: 0xdc5587,
    rackX: 0,
    description: 'Bespoke rose pink kalidar featuring 28 fluted kalis adorned with hand-beaten gold bullion zardozi borders, scalloped hemline, and sweeping crystalline organza dupatta.'
  },
  ivory: {
    id: 'ivory',
    title: 'The Mumtaz Ivory & Pearl Kalidar',
    category: 'Imperial Court Couture',
    kalis: 32,
    flare: '22.0 Meters',
    fabric: 'Mulberry Silk & Chiffon',
    craft: 'Mukaish, Pearls & Marodi',
    colorName: 'Pearl Ivory & Heritage Gold',
    price: '₹ 3,65,000',
    priceNum: 365000,
    emiText: '₹30,416/Mo EMI Available',
    frontTexture: 'assets/realistic_dresses/ivory_front.png',
    backTexture: 'assets/realistic_dresses/ivory_back.png',
    baseColor: 0xf5eee2,
    rackX: -3.8,
    description: 'Radiant pearl ivory kalidar handcrafted with 32 flared kalis, luminous real freshwater pearl embroidery, antique gold mukaish needlework, and sheer scalloped veil.'
  },
  sapphire: {
    id: 'sapphire',
    title: 'The Sultana Sapphire Royal Silk Kalidar',
    category: 'Royal Banquet Kalidar',
    kalis: 28,
    flare: '20.5 Meters',
    fabric: 'Royal Sapphire Silk & Velvet',
    craft: 'Sterling Silver Zardozi & Dabka',
    colorName: 'Royal Sapphire Blue',
    price: '₹ 3,95,000',
    priceNum: 395000,
    emiText: '₹32,916/Mo EMI Available',
    frontTexture: 'assets/realistic_dresses/sapphire_front.png',
    backTexture: 'assets/realistic_dresses/sapphire_back.png',
    baseColor: 0x0e2a6b,
    rackX: -2.6,
    description: 'Majestic deep sapphire silk kalidar featuring 28 voluminous kalis, sterling silver bullion zardozi floral arches, and luminous velvet borders.'
  },
  turquoise: {
    id: 'turquoise',
    title: 'The Firuzeh Sky & Turquoise Kalidar',
    category: 'Silk Chanderi Couture',
    kalis: 30,
    flare: '21.4 Meters',
    fabric: 'Chanderi Silk & Tissue',
    craft: 'Silver Gota Patti & Marodi',
    colorName: 'Pastel Sky Turquoise',
    price: '₹ 3,55,000',
    priceNum: 355000,
    emiText: '₹29,583/Mo EMI Available',
    frontTexture: 'assets/realistic_dresses/turquoise_front.png',
    backTexture: 'assets/realistic_dresses/turquoise_back.png',
    baseColor: 0x48a6d6,
    rackX: -1.3,
    description: 'Luminous pastel turquoise chanderi silk with 30 pleated kalis, hand-stitched silver gota patti needlework, and sunburst shimmer dupatta.'
  },
  maroon: {
    id: 'maroon',
    title: 'The Shehzadi Crimson Velvet Kalidar',
    category: 'Heritage Velvet Couture',
    kalis: 26,
    flare: '19.5 Meters',
    fabric: 'Royal Heritage Velvet & Organza',
    craft: 'Antique Gold Zardozi & Bullion',
    colorName: 'Crimson Wine Velvet',
    price: '₹ 3,85,000',
    priceNum: 385000,
    emiText: '₹32,083/Mo EMI Available',
    frontTexture: 'assets/realistic_dresses/maroon_front.png',
    backTexture: 'assets/realistic_dresses/maroon_back.png',
    baseColor: 0x6e1026,
    rackX: 1.3,
    description: 'Grand royal banquet wine velvet with high-density gold bullion zardozi borders, scalloped sheer dupatta, and imperial floor-sweeping kalis.'
  },
  lavender: {
    id: 'lavender',
    title: 'The Kashmir Lilac & Lavender Kalidar',
    category: 'Georgette Silk Couture',
    kalis: 28,
    flare: '20.2 Meters',
    fabric: 'Pure Georgette & Organza',
    craft: 'Kashmiri Resham & Silver Sequins',
    colorName: 'Pastel Lilac Lavender',
    price: '₹ 3,45,000',
    priceNum: 345000,
    emiText: '₹28,750/Mo EMI Available',
    frontTexture: 'assets/realistic_dresses/lavender_front.png',
    backTexture: 'assets/realistic_dresses/lavender_back.png',
    baseColor: 0x8b68b8,
    rackX: 2.6,
    description: 'Ethereal pastel lavender georgette kalidar with 28 flared kalis, sparkling Kashmiri silver threadwork, and scalloped tissue veil.'
  },
  black: {
    id: 'black',
    title: 'The Shahzadi Midnight Noir Kalidar',
    category: 'Imperial Noir Couture',
    kalis: 32,
    flare: '22.8 Meters',
    fabric: 'Midnight Raw Silk & Organza',
    craft: 'Beaten Antique Gold & Crimson Dabka',
    colorName: 'Midnight Noir & Gold',
    price: '₹ 4,10,000',
    priceNum: 410000,
    emiText: '₹34,166/Mo EMI Available',
    frontTexture: 'assets/realistic_dresses/black_front.png',
    backTexture: 'assets/realistic_dresses/black_back.png',
    baseColor: 0x121622,
    rackX: 3.8,
    description: 'Breathtaking midnight black silk kalidar with 32 flared kalis, dense antique beaten gold zardozi jharokhas, and imperial crimson accents.'
  }
};

export class VirtualWardrobe3D {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.activeDressId = null;
    this.textureLoader = new THREE.TextureLoader();
    this.loadedTextures = new Map();
    this.normalMap = null;

    // Interaction state
    this.isDragging = false;
    this.previousPointerPosition = { x: 0, y: 0 };
    this.rotationVelocity = 0;
    this.autoRotateSpeed = 0.005;
    this.targetRotationY = 0;
    this.currentRotationY = 0;
    this.targetTiltX = 0;
    this.currentTiltX = 0;
    this.userInteracted = false;
    this.interactionTimeout = null;

    this.init();
  }

  init() {
    // 1. Scene & Perspective Camera
    this.scene = new THREE.Scene();
    const w = this.container.clientWidth || window.innerWidth || 1200;
    const h = this.container.clientHeight || window.innerHeight || 800;
    const aspect = (w && h && h > 0) ? (w / h) : (window.innerWidth / window.innerHeight);

    this.camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 100);
    if (w < 768) {
      this.camera.fov = 46;
      this.camera.position.set(0, 0.06, 7.0);
    } else {
      this.camera.fov = 38;
      this.camera.position.set(0, 0.05, 5.9);
    }

    // 2. High-Performance WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    // 3. Studio Lighting Rig
    this.setupLighting();

    // 4. Central Glowing Runway Pedestal
    this.createGlowingPedestal();

    // 5. Create Central Realistic 3D Dress Presentation Object
    this.createDressObject();

    // 6. Preload Normal Map and Textures
    this.preloadAssets();

    // 7. Bind Touch & Drag Events
    this.bindEvents();

    // 8. Start Render Loop
    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0x0e244d, 1.35);
    this.scene.add(ambientLight);

    // Key spotlight focusing down onto the central dress
    this.keySpot = new THREE.SpotLight(0xfff7ed, 3.8);
    this.keySpot.position.set(0, 5.2, 3.4);
    this.keySpot.angle = Math.PI / 4.2;
    this.keySpot.penumbra = 0.55;
    this.keySpot.decay = 1.3;
    this.keySpot.distance = 18;
    this.keySpot.castShadow = true;
    this.scene.add(this.keySpot);

    // Cyan backlight for rich architectural rim on the luxury silk fabric
    const cyanRim = new THREE.DirectionalLight(0x38bdf8, 2.4);
    cyanRim.position.set(-3.2, 2.4, -2.4);
    this.scene.add(cyanRim);

    // Warm gold rim for zardozi bullion sparkle
    const goldRim = new THREE.DirectionalLight(0xdfbe76, 2.2);
    goldRim.position.set(3.2, 2.2, -2.4);
    this.scene.add(goldRim);

    // Front soft fill
    const frontFill = new THREE.DirectionalLight(0xfff8ee, 1.4);
    frontFill.position.set(0, 1.2, 4.8);
    this.scene.add(frontFill);

    // Glowing Pedestal Light
    this.pedestalLight = new THREE.PointLight(0x7dd3fc, 2.6, 5.0, 1.2);
    this.pedestalLight.position.set(0, -1.65, 0);
    this.scene.add(this.pedestalLight);
  }

  createGlowingPedestal() {
    this.pedestalGroup = new THREE.Group();
    this.pedestalGroup.position.set(0, -1.65, 0);

    // Subtle soft pedestal glow light
    this.scene.add(this.pedestalGroup);
  }

  createDressObject() {
    // Paper-like dress mesh removed per user request
    this.dressGroup = null;
    this.frontMesh = null;
    this.backMesh = null;
  }

  preloadAssets() {
    this.textureLoader.load('assets/textures/embroidery_normal.jpg', (tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      this.normalMap = tex;
      if (this.frontMat) {
        this.frontMat.normalMap = tex;
        this.frontMat.normalScale = new THREE.Vector2(0.45, 0.45);
        this.frontMat.needsUpdate = true;
      }
      if (this.backMat) {
        this.backMat.normalMap = tex;
        this.backMat.normalScale = new THREE.Vector2(0.45, 0.45);
        this.backMat.needsUpdate = true;
      }
    });

    // Preload front and back textures for all 7 bespoke dresses
    Object.keys(ANARKALI_WARDROBE_DATA).forEach((key) => {
      const data = ANARKALI_WARDROBE_DATA[key];
      this.textureLoader.load(data.frontTexture, (fTex) => {
        this.loadedTextures.set(`${key}_front`, fTex);
        if (key === this.activeDressId) {
          this.applyDressTexture(key);
        }
      });
      this.textureLoader.load(data.backTexture, (bTex) => {
        this.loadedTextures.set(`${key}_back`, bTex);
        if (key === this.activeDressId) {
          this.applyDressTexture(key);
        }
      });
    });
  }

  applyDressTexture(dressId) {
    const fTex = this.loadedTextures.get(`${dressId}_front`);
    const bTex = this.loadedTextures.get(`${dressId}_back`);

    if (fTex && this.frontMat) {
      this.frontMat.map = fTex;
      this.frontMat.needsUpdate = true;
    }
    if (bTex && this.backMat) {
      this.backMat.map = bTex;
      this.backMat.needsUpdate = true;
    }
  }

  /**
   * Sets and focuses a bespoke dress on the central pedestal.
   * Completely eliminates floating procedural meshes from the scene!
   */
  focusDress(dressId, onComplete = null) {
    const dressData = ANARKALI_WARDROBE_DATA[dressId];
    if (!dressData) return;

    if (this.activeDressId === dressId) {
      this.spinDress360();
      if (onComplete) onComplete(dressData);
      return;
    }

    this.activeDressId = dressId;
    this.userInteracted = false;
    this.rotationVelocity = 0;

    // Apply textures
    this.applyDressTexture(dressId);

    // Graceful presentation motion & pedestal pulse
    if (this.dressGroup) {
      gsap.killTweensOf(this.dressGroup.scale);
      gsap.killTweensOf(this.dressGroup.position);

      gsap.fromTo(this.dressGroup.scale,
        { x: 0.90, y: 0.90, z: 0.90 },
        { x: 1.0, y: 1.0, z: 1.0, duration: 0.85, ease: 'back.out(1.4)' }
      );

      // Smooth spin to showcase the newly selected dress
      gsap.to(this, {
        targetRotationY: this.targetRotationY + Math.PI * 2,
        duration: 1.35,
        ease: 'power3.out',
        onComplete: () => {
          if (onComplete) onComplete(dressData);
        }
      });
    }

    // Pedestal LED glow pulse if available
    if (this.ledMat) gsap.to(this.ledMat, { opacity: 1.0, duration: 0.45 });
    if (this.pedestalLight) gsap.to(this.pedestalLight, { intensity: 3.4, duration: 0.55 });
    if (this.orbitRing) {
      gsap.fromTo(this.orbitRing.scale,
        { x: 0.75, y: 0.75, z: 0.75 },
        { x: 1.0, y: 1.0, z: 1.0, duration: 1.0, ease: 'elastic.out(1, 0.65)' }
      );
    }
    if (onComplete) onComplete(dressData);
  }

  returnToHanger(onComplete = null) {
    if (onComplete) onComplete();
  }

  bindEvents() {
    const dom = this.renderer.domElement;

    const onPointerDown = (e) => {
      this.isDragging = true;
      this.userInteracted = true;
      this.rotationVelocity = 0;
      let x = e.clientX;
      let y = e.clientY;
      if (e.touches && e.touches.length > 0) {
        x = e.touches[0].clientX;
        y = e.touches[0].clientY;
      }
      this.previousPointerPosition = { x: x || 0, y: y || 0 };

      if (this.interactionTimeout) clearTimeout(this.interactionTimeout);
      dom.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (!this.isDragging || !this.activeDressId) return;
      let x = e.clientX;
      let y = e.clientY;
      if (e.touches && e.touches.length > 0) {
        x = e.touches[0].clientX;
        y = e.touches[0].clientY;
      }

      const deltaX = (x || 0) - this.previousPointerPosition.x;
      const deltaY = (y || 0) - this.previousPointerPosition.y;

      // Allow natural vertical scrolling on mobile when movement is mostly vertical
      if (e.touches && Math.abs(deltaX) > Math.abs(deltaY) && e.cancelable) {
        e.preventDefault();
      }

      const clientW = this.container.clientWidth || window.innerWidth || 1200;
      const clientH = this.container.clientHeight || window.innerHeight || 800;

      const radDeltaY = (deltaX / clientW) * (Math.PI * 2.2);
      this.targetRotationY += radDeltaY;
      this.rotationVelocity = radDeltaY;

      const radDeltaX = (deltaY / clientH) * 0.35;
      this.targetTiltX = Math.max(-0.18, Math.min(0.18, this.targetTiltX + radDeltaX));

      this.previousPointerPosition = { x: x || 0, y: y || 0 };
    };

    const onPointerUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      dom.style.cursor = 'grab';

      this.interactionTimeout = setTimeout(() => {
        this.userInteracted = false;
      }, 2500);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    dom.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);
    window.addEventListener('touchcancel', onPointerUp);

    dom.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('mouseup', onPointerUp);

    window.addEventListener('resize', () => {
      this.onResize();
    });
  }

  spinDress360(direction = 1) {
    if (!this.activeDressId) return;
    this.userInteracted = true;
    this.rotationVelocity = 0;
    gsap.to(this, {
      targetRotationY: this.targetRotationY + direction * Math.PI * 2,
      duration: 1.45,
      ease: 'power2.inOut',
      onComplete: () => {
        setTimeout(() => {
          this.userInteracted = false;
        }, 1200);
      }
    });
  }

  onResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const w = this.container.clientWidth || window.innerWidth || 1200;
    const h = this.container.clientHeight || window.innerHeight || 800;
    if (w && h && h > 0) {
      this.camera.aspect = w / h;
      if (w < 768) {
        this.camera.fov = 46;
        this.camera.position.set(0, 0.06, 7.0);
      } else {
        this.camera.fov = 38;
        this.camera.position.set(0, 0.05, 5.9);
      }
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
  }

  animate() {
    requestAnimationFrame(this.animate);
    const now = performance.now();
    const delta = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;

    if (this.orbitRing) {
      this.orbitRing.rotation.z += delta * 0.55;
    }
    if (this.orbitParticles) {
      this.orbitParticles.rotation.y += delta * 0.35;
    }

    if (this.dressGroup) {
      // Rotational momentum on release
      if (!this.isDragging && Math.abs(this.rotationVelocity) > 0.0001) {
        this.targetRotationY += this.rotationVelocity;
        this.rotationVelocity *= 0.92;
      }

      // Gentle auto-rotation when idle
      if (!this.isDragging && !this.userInteracted) {
        this.targetRotationY += this.autoRotateSpeed;
      }

      this.currentRotationY += (this.targetRotationY - this.currentRotationY) * 0.12;
      this.currentTiltX += (this.targetTiltX - this.currentTiltX) * 0.12;

      this.dressGroup.rotation.y = this.currentRotationY;
      this.dressGroup.rotation.x = this.currentTiltX;

      // Soft contact shadow rotates slightly with dress
      if (this.shadowMesh) {
        this.shadowMesh.rotation.z = -this.currentRotationY * 0.15;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
