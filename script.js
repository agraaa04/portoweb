(() => {
  /* ---------- Scroll-driven frame animation ---------- */
  const FRAME_COUNT = 97;
  const src = i => `frames/ezgif-frame-${String(i + 1).padStart(3, '0')}.jpg`;
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const frames = new Array(FRAME_COUNT);
  let current = 0, target = 0, lastDrawn = -1;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    lastDrawn = -1;
  }
  const ok = img => img && img.complete && img.naturalWidth;
  function getFrame(i) {
    for (let d = 0; d < FRAME_COUNT; d++) {
      if (ok(frames[i - d])) return frames[i - d];
      if (ok(frames[i + d])) return frames[i + d];
    }
    return null;
  }
  function drawImg(img, alpha) {
    const cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  function render(pos) {
    const i = Math.floor(pos), t = pos - i;
    const a = getFrame(i);
    if (!a) return;
    drawImg(a, 1);
    if (t > 0.001 && i + 1 < FRAME_COUNT && ok(frames[i + 1])) drawImg(frames[i + 1], t);
    ctx.globalAlpha = 1;
  }
  function updateTarget() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0;
    target = p * (FRAME_COUNT - 1);
    hdr.classList.toggle('scrolled', scrollY > 40);
  }
  function tick() {
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.001) current = target;
    const key = Math.round(current * 1000);
    if (key !== lastDrawn) { render(current); lastDrawn = key; }
    requestAnimationFrame(tick);
  }
  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { lastDrawn = -1; };
    img.src = src(i);
    frames[i] = img;
  }
  const hdr = document.getElementById('hdr');
  addEventListener('resize', () => { resize(); updateTarget(); });
  addEventListener('scroll', updateTarget, { passive: true });
  resize(); updateTarget(); current = target;
  requestAnimationFrame(tick);

  /* ---------- Reveal on scroll ---------- */
  let pending = [...document.querySelectorAll('.rv')];
  function reveal() {
    const limit = innerHeight * 0.9;
    pending = pending.filter(el => {
      if (el.getBoundingClientRect().top < limit) { el.classList.add('in'); return false; }
      return true;
    });
  }
  addEventListener('scroll', reveal, { passive: true });
  addEventListener('resize', reveal);
  addEventListener('load', reveal);
  reveal();

  /* ---------- View all projects toggle ---------- */
  const viewAll = document.getElementById('viewAll');
  const more = document.getElementById('more-projects');
  viewAll.addEventListener('click', e => {
    e.preventDefault();
    const open = !more.classList.contains('open');
    more.classList.toggle('open', open);
    viewAll.setAttribute('aria-expanded', String(open));
    more.inert = !open;
    viewAll.querySelector('.lbl').textContent = open ? 'SHOW LESS' : 'VIEW ALL PROJECTS';
    if (open) setTimeout(() => more.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 350);
  });
  // Page height changes while expanding: keep the frame animation mapped to the new height
  more.addEventListener('transitionend', updateTarget);

  /* ---------- Thumbnail image lightbox ---------- */
  const ibox = document.getElementById('ibox');
  const iview = document.getElementById('iview');
  function openImage(el) {
    iview.src = el.dataset.image;
    iview.alt = (el.querySelector('img') || {}).alt || '';
    ibox.classList.add('open');
    ibox.setAttribute('aria-hidden', 'false');
  }
  function closeImage() {
    ibox.classList.remove('open');
    ibox.setAttribute('aria-hidden', 'true');
  }
  document.querySelectorAll('[data-image]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    openImage(el);
  }));
  document.getElementById('iclose').addEventListener('click', closeImage);
  ibox.addEventListener('click', e => { if (e.target !== iview) closeImage(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && ibox.classList.contains('open')) closeImage(); });

  /* ---------- Demo video lightbox ---------- */
  const vbox = document.getElementById('vbox');
  const vplayer = document.getElementById('vplayer');
  let sources = [];
  function tryNext() {
    const s = sources.shift();
    if (!s) { vbox.classList.add('failed'); return; }
    vplayer.src = s;
    vplayer.play().catch(() => {});
  }
  vplayer.addEventListener('error', () => { if (vbox.classList.contains('open')) tryNext(); });
  function openVideo(src) {
    const base = src.replace(/\.(mov|mp4)$/i, '');
    sources = [src, base + '.mp4', base + '.mov'].filter((v, i, a) => a.indexOf(v) === i);
    vbox.classList.remove('failed');
    vbox.classList.add('open');
    vbox.setAttribute('aria-hidden', 'false');
    tryNext();
  }
  function closeVideo() {
    vbox.classList.remove('open');
    vbox.setAttribute('aria-hidden', 'true');
    vplayer.pause();
    vplayer.removeAttribute('src');
    vplayer.load();
  }
  document.querySelectorAll('[data-video]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    openVideo(el.dataset.video);
  }));
  document.getElementById('vclose').addEventListener('click', closeVideo);
  vbox.addEventListener('click', e => { if (e.target === vbox) closeVideo(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && vbox.classList.contains('open')) closeVideo(); });
})();
