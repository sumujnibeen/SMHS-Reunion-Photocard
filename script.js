(() => {
  // card 2048*2048 or 1:1
  const WIN = { cx: 1390.2, cy: 1030.5, w: 870, h: 1016, deg: 11.75 };
  const SAFE = 1.04;
  const TH = WIN.deg * Math.PI / 180;
  const COS = Math.cos(TH), SIN = Math.sin(TH);

  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const stage = $('stage'), fileIn = $('file'), zoomEl = $('zoom');
  const nameEl = $('name'), batchEl = $('batch');

  const card = new Image();
  card.src = 'image/card.png';

  let photo = null;
  let st = { zoom: 1, ox: 0, oy: 0 };
  const boxes = {};                       

  const baseScale = () => Math.max(WIN.w * SAFE / photo.width, WIN.h * SAFE / photo.height);

  function clamp() {
    if (!photo) return;
    const s = baseScale() * st.zoom;
    const mx = Math.max(0, (photo.width * s - WIN.w) / 2);
    const my = Math.max(0, (photo.height * s - WIN.h) / 2);
    st.ox = Math.min(mx, Math.max(-mx, st.ox));
    st.oy = Math.min(my, Math.max(-my, st.oy));
  }

  const isBn = t => /[\u0980-\u09FF]/.test(t);
  function fontStr(t, px) {
    return isBn(t) ? `700 ${px}px "Anek Bangla", sans-serif` : `400 ${px}px "Russo One", sans-serif`;
  }
  function needFont(t) {
    const f = fontStr(t, 40);
    if (document.fonts && !document.fonts.check(f, t)) document.fonts.load(f, t).then(render).catch(() => {});
  }

  
  function anchor(dist) {
    return {
      x: WIN.cx - SIN * (WIN.h / 2 + dist),
      y: WIN.cy + COS * (WIN.h / 2 + dist)
    };
  }

  function fitSize(text, size, maxW) {
    ctx.font = fontStr(text, size);
    const w = ctx.measureText(text).width;
    return w > maxW ? Math.floor(size * maxW / w) : size;
  }

  function drawName(text) {
    needFont(text);
    const a = anchor(175);
    const fs = fitSize(text, 105, 960);
    ctx.save();
    ctx.translate(a.x, a.y); ctx.rotate(TH);
    ctx.font = fontStr(text, fs);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111';
    const w = ctx.measureText(text).width;
    ctx.fillText(text, 0, 0);
    ctx.restore();
    boxes.name = { x: a.x, y: a.y, w: Math.max(w, 300) + 40, h: fs * 1.5 };
  }

  function drawBatch(text) {
    needFont(text);
    const a = anchor(315);
    const fs = fitSize(text, 76, 620);
    ctx.save();
    ctx.translate(a.x, a.y); ctx.rotate(TH);
    ctx.font = fontStr(text, fs);
    const tw = ctx.measureText(text).width;
    const bw = tw + 90, bh = fs * 1.6, r = 18;
    ctx.fillStyle = '#0d47a1';
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, r);
    ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(text, 0, 0);
    ctx.restore();
    boxes.batch = { x: a.x, y: a.y, w: bw, h: bh };
  }

  function render() {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 2048, 2048);

    
    ctx.save();
    ctx.translate(WIN.cx, WIN.cy);
    ctx.rotate(TH);
    if (photo) {
      const s = baseScale() * st.zoom;
      ctx.translate(st.ox, st.oy);
      ctx.scale(s, s);
      ctx.drawImage(photo, -photo.width / 2, -photo.height / 2);
    } else {
      ctx.fillStyle = '#e9edf5';
      ctx.fillRect(-WIN.w / 2 - 20, -WIN.h / 2 - 20, WIN.w + 40, WIN.h + 40);
    }
    ctx.restore();

   
    if (card.complete && card.naturalWidth) ctx.drawImage(card, 0, 0, 2048, 2048);

    drawName(nameEl.value.trim() || 'Your Name');
    drawBatch('Batch - ' + (batchEl.value.trim() || '0000'));
  }

  function setPhoto(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      photo = img; st = { zoom: 1, ox: 0, oy: 0 };
      zoomEl.value = 1; stage.classList.add('has');
      URL.revokeObjectURL(url); render();
    };
    img.src = url;
  }


  const openPicker = () => { fileIn.value = ''; fileIn.click(); };
  $('pickBtn').onclick = openPicker;
  $('changeBtn').onclick = openPicker;
  fileIn.onchange = e => setPhoto(e.target.files[0]);

  const setZoom = z => { st.zoom = Math.min(4, Math.max(1, z)); zoomEl.value = st.zoom; clamp(); render(); };
  zoomEl.oninput = () => setZoom(+zoomEl.value);
  $('zin').onclick = () => setZoom(st.zoom + 0.1);
  $('zout').onclick = () => setZoom(st.zoom - 0.1);
  $('resetBtn').onclick = () => { st = { zoom: 1, ox: 0, oy: 0 }; zoomEl.value = 1; render(); };

  document.querySelectorAll('[data-mv]').forEach(b => {
    b.onclick = () => {
      if (!photo) return;
      const [x, y] = b.dataset.mv.split(',').map(Number);
      st.ox += x * 20; st.oy += y * 20; clamp(); render();
    };
  });

  nameEl.oninput = render;
  batchEl.oninput = () => { batchEl.value = batchEl.value.replace(/[^0-9\u09E6-\u09EF]/g, ''); render(); };

  function toCanvas(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 2048 / r.width, y: (e.clientY - r.top) * 2048 / r.height };
  }
  function hitText(e) {
    const p = toCanvas(e);
    for (const k of ['batch', 'name']) {
      const b = boxes[k]; if (!b) continue;
      const dx = p.x - b.x, dy = p.y - b.y;
      const u = dx * COS + dy * SIN, v = -dx * SIN + dy * COS;
      if (Math.abs(u) <= b.w / 2 && Math.abs(v) <= b.h / 2) return k;
    }
    return null;
  }
  function jumpTo(k) {
    const el = k === 'batch' ? batchEl : nameEl;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => { el.focus({ preventScroll: true }); el.select(); }, 250);
  }

  const ptrs = new Map();
  let lastDist = 0, tap = null;
  const ratio = () => 2048 / cv.getBoundingClientRect().width;

  cv.addEventListener('pointerdown', e => {
    const hit = hitText(e);
    if (hit) { tap = { id: e.pointerId, hit, x: e.clientX, y: e.clientY }; return; }
    if (!photo) return;
    cv.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cv.classList.add('drag');
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; lastDist = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  cv.addEventListener('pointermove', e => {
    if (!ptrs.size && !tap) { cv.classList.toggle('over', !!hitText(e)); return; }
    if (!ptrs.has(e.pointerId)) return;
    const p = ptrs.get(e.pointerId);
    if (ptrs.size === 1) {
      const dx = (e.clientX - p.x) * ratio(), dy = (e.clientY - p.y) * ratio();
      st.ox += dx * COS + dy * SIN;
      st.oy += -dx * SIN + dy * COS;
      clamp();
    }
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastDist) { st.zoom = Math.min(4, Math.max(1, st.zoom * d / lastDist)); zoomEl.value = st.zoom; clamp(); }
      lastDist = d;
    }
    render();
  });
  const endPtr = e => {
    if (tap && tap.id === e.pointerId) {
      if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && e.type === 'pointerup') jumpTo(tap.hit);
      tap = null; return;
    }
    ptrs.delete(e.pointerId); lastDist = 0;
    if (!ptrs.size) cv.classList.remove('drag');
  };
  cv.addEventListener('pointerup', endPtr);
  cv.addEventListener('pointercancel', endPtr);
  cv.addEventListener('wheel', e => {
    if (!photo) return;
    e.preventDefault();
    setZoom(st.zoom * (e.deltaY < 0 ? 1.06 : 1 / 1.06));
  }, { passive: false });

  const modal = $('modal'), outImg = $('outImg'), dlHelp = $('dlHelp'), shareBtn = $('shareImg');
  const ua = navigator.userAgent;
  const fbApp = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram/i.test(ua);
  const inApp = fbApp || /Line\/|; wv\)/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  let lastUrl = null, lastDataUrl = null, lastBlob = null;

  // Popup (Messenger / Facebook / Instagram)
  const popup = $('popup'), popupBox = $('popupBox'), guideImg = $('guideImg');
  let popupTimer = null;
  function closePopup() { clearTimeout(popupTimer); popup.hidden = true; }
  if (fbApp) {
    popup.hidden = false;
    popupTimer = setTimeout(closePopup, 10000);
  }
  $('popupClose').onclick = closePopup;
  popup.onclick = e => { if (e.target === popup) closePopup(); };
  $('guideBtn').onclick = () => {
    clearTimeout(popupTimer);
    guideImg.src = 'image/guide.png';
    popupBox.classList.add('guide');
  };

  // In-app notice
  if (inApp) {
    $('inapp').hidden = false;
    if (isAndroid) $('openChrome').hidden = false;
  }
  $('openChrome').onclick = () => {
    location.href = 'intent://' + location.host + location.pathname + location.search +
      '#Intent;scheme=https;package=com.android.chrome;end';
  };
  $('copyLink').onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); alert('লিংক কপি হয়েছে। Chrome বা Safari-তে পেস্ট করে খুলুন।'); }
    catch (e) { prompt('লিংকটি কপি করুন:', location.href); }
  };

  function showModal() {
    if (!lastDataUrl) return;
    outImg.src = lastDataUrl;
    shareBtn.hidden = !(lastBlob && navigator.canShare && navigator.canShare({ files: [new File([lastBlob], 'card.png', { type: 'image/png' })] }));
    modal.hidden = false;
  }
  $('closeModal').onclick = () => { modal.hidden = true; };
  $('showImg').onclick = showModal;
  modal.onclick = e => { if (e.target === modal) modal.hidden = true; };
  shareBtn.onclick = async () => {
    try { await navigator.share({ files: [new File([lastBlob], 'shishukoli-punormilon-2027.png', { type: 'image/png' })] }); }
    catch (e) { /* cancelled */ }
  };

  function download() {
    if (!photo) { alert('আগে একটি ছবি আপলোড করুন।'); return; }
    render();
    try {
      lastDataUrl = cv.toDataURL('image/png');
    } catch (err) {
      alert('Rendering failed. Please try again or use a different browser.');
      return;
    }
    cv.toBlob(blob => {
      if (!blob) { alert('ডাউনলোড করা যায়নি, আবার চেষ্টা করুন।'); return; }
      lastBlob = blob;
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(blob);
      dlHelp.hidden = false;
      if (inApp || isIOS) { showModal(); return; }
      const a = document.createElement('a');
      a.href = lastUrl;
      a.download = 'shishukoli-punormilon-2027.png';
      document.body.appendChild(a); a.click(); a.remove();
    }, 'image/png');
  }
  $('dl').onclick = download;


  card.onload = render;
  if (document.fonts) {
    Promise.all([
      document.fonts.load('700 40px "Anek Bangla"', 'অআকখ ০১২৩'),
      document.fonts.load('400 40px "Russo One"', 'Batch Abc 0123')
    ]).then(render).catch(render);
  }
  render();
})();
