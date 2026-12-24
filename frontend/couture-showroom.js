/** Couture showroom shown when the theatre curtains open. */
import './couture-showroom.css';

const photos = import.meta.glob('./assets/couture/*.jpg', { eager: true, query: '?url', import: 'default' });
const photo = (id, side) => photos[`./assets/couture/${id}_${side}.jpg`];

export function initCoutureShowroom(room, data, onSelect) {
  if (!room) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ids = Object.keys(data).filter((id) => photo(id, 'front'));

  const salon = document.createElement('div');
  salon.className = 'salon';
  salon.innerHTML = `
    <header class="salon-head"><h2>The Couture Salon</h2>
      <p>Move or swipe across a gown to turn it. Select it to study the work.</p></header>
    <div class="salon-runway">${ids.map((id) => {
      const d = data[id];
      const back = photo(id, 'back');
      return `<figure class="gown" data-id="${id}">
        <div class="gown-stage" tabindex="0" role="button" aria-label="${d.title}: view in detail">
          <div class="gown-turn">
            <img class="gown-face" src="${photo(id, 'front')}" alt="${d.title}, front" width="848" height="1264" loading="lazy" decoding="async" draggable="false">
            ${back ? `<img class="gown-face gown-back" data-src="${back}" alt="${d.title}, back" width="848" height="1264" decoding="async" draggable="false">` : ''}
          </div>
        </div>
        <figcaption><h3>${d.title}</h3><p>${d.fabric}</p><strong>${d.price}</strong></figcaption>
      </figure>`;
    }).join('')}</div>
    <nav class="salon-nav">
      <button type="button" data-step="-1" aria-label="Previous gowns">‹</button>
      <button type="button" data-room>View dressing room</button>
      <button type="button" data-step="1" aria-label="Next gowns">›</button>
    </nav>`;
  room.appendChild(salon);

  const runway = salon.querySelector('.salon-runway');
  salon.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const step = runway.querySelector('.gown').offsetWidth + 40;
    runway.scrollBy({ left: step * Number(b.dataset.step), behavior: calm ? 'auto' : 'smooth' });
  }));
  const roomBtn = salon.querySelector('[data-room]');
  roomBtn.addEventListener('click', () => {
    const hidden = salon.classList.toggle('is-aside');
    roomBtn.textContent = hidden ? 'Return to couture salon' : 'View dressing room';
  });

  // One animation loop, running only while a gown is still moving
  const moving = new Set();
  let frame = 0;
  let last = 0;
  const tick = (now) => {
    const k = calm ? 1 : 1 - Math.exp(-Math.min(now - last, 50) / 140);
    last = now;
    moving.forEach((s) => {
      s.y += (s.ty - s.y) * k;
      s.x += (s.tx - s.x) * k;
      s.lift += (s.tl - s.lift) * k;
      const done = Math.abs(s.ty - s.y) < 0.05 && Math.abs(s.tx - s.x) < 0.05 && Math.abs(s.tl - s.lift) < 0.002;
      if (done) { s.y = s.ty; s.x = s.tx; s.lift = s.tl; moving.delete(s); }
      s.turn.style.transform = `translateZ(${s.lift * 40}px) rotateX(${s.x}deg) rotateY(${s.y}deg)`;
      s.stage.style.setProperty('--glint', `${50 + Math.sin((s.y * Math.PI) / 180) * 60}%`);
      s.stage.style.setProperty('--lift', s.lift);
    });
    frame = moving.size ? requestAnimationFrame(tick) : 0;
  };
  const wake = (s) => {
    moving.add(s);
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };

  salon.querySelectorAll('.gown').forEach((gown) => {
    const id = gown.dataset.id;
    const stage = gown.querySelector('.gown-stage');
    const back = gown.querySelector('.gown-back');
    const s = { stage, turn: gown.querySelector('.gown-turn'), x: 0, y: 0, lift: 0, tx: 0, ty: 0, tl: 0 };
    // Without a back photograph the gown only sways, so no false reverse is shown
    const sweep = back ? 420 : 60;
    const limit = (a) => (back ? a : Math.max(-30, Math.min(30, a)));
    let startX = null;
    let downX = 0;
    let dragged = false;

    const loadBack = () => { if (back && !back.getAttribute('src')) back.src = back.dataset.src; };
    const rest = () => {
      startX = null;
      s.ty = Math.round(s.y / 360) * 360;
      s.tx = 0;
      s.tl = 0;
      wake(s);
    };

    stage.addEventListener('pointerenter', loadBack);
    stage.addEventListener('pointerdown', (e) => {
      loadBack();
      downX = e.clientX;
      dragged = false;
      if (e.pointerType !== 'mouse') { startX = e.clientX - (s.ty / sweep) * stage.offsetWidth; stage.setPointerCapture(e.pointerId); }
    });
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && startX === null) return;
      const r = stage.getBoundingClientRect();
      if (startX === null) startX = e.clientX - (s.y / sweep) * r.width;
      if (e.pointerType !== 'mouse' && Math.abs(e.clientX - downX) > 8) dragged = true;
      s.ty = limit(((e.clientX - startX) / r.width) * sweep);
      s.tx = e.pointerType === 'mouse' ? (0.5 - (e.clientY - r.top) / r.height) * 8 : 0;
      s.tl = 1;
      wake(s);
    });
    stage.addEventListener('pointerleave', rest);
    stage.addEventListener('pointercancel', rest);
    stage.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') rest(); });
    stage.addEventListener('click', () => { if (!dragged) openDetail(id); });
    stage.addEventListener('blur', rest);
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(id); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        loadBack();
        s.ty = limit(s.ty + (e.key === 'ArrowRight' ? 45 : -45));
        wake(s);
      }
    });
  });

  // Full-resolution detail view
  const dialog = document.createElement('dialog');
  dialog.className = 'gown-detail';
  dialog.innerHTML = `<div class="detail-view"><img alt="" draggable="false"></div>
    <aside><h3></h3><p data-desc></p><p data-craft></p><strong></strong>
      <button type="button" data-side></button>
      <button type="button" data-try>See in dressing room</button>
      <button type="button" data-close>Close</button>
      <small>Click the photograph to magnify.</small></aside>`;
  document.body.appendChild(dialog);
  const view = dialog.querySelector('.detail-view');
  const img = view.querySelector('img');
  const sideBtn = dialog.querySelector('[data-side]');
  let current = null;
  let side = 'front';

  const show = () => {
    img.src = photo(current, side);
    img.alt = `${data[current].title}, ${side}`;
    view.classList.remove('zoomed');
    sideBtn.hidden = !photo(current, 'back');
    sideBtn.textContent = side === 'front' ? 'View back' : 'View front';
  };
  function openDetail(id) {
    current = id;
    side = 'front';
    const d = data[id];
    dialog.querySelector('h3').textContent = d.title;
    dialog.querySelector('[data-desc]').textContent = d.description;
    dialog.querySelector('[data-craft]').textContent = `${d.craft}. ${d.kalis} kalis, ${d.flare} flare.`;
    dialog.querySelector('strong').textContent = d.price;
    show();
    dialog.showModal();
  }
  const pan = (e) => {
    const r = view.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };
  view.addEventListener('click', (e) => { pan(e); view.classList.toggle('zoomed'); });
  view.addEventListener('pointermove', pan);
  sideBtn.addEventListener('click', () => { side = side === 'front' ? 'back' : 'front'; show(); });
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-try]').addEventListener('click', () => {
    dialog.close();
    onSelect(current);
    if (!salon.classList.contains('is-aside')) roomBtn.click();
  });
}
