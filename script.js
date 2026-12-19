// Starfield + a different constellation for each scroll step
(() => {
  const c = document.getElementById('stars'), x = c.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CON = [
    { n: 'Orion', p: [[.25,.1],[.75,.15],[.4,.5],[.5,.5],[.6,.5],[.3,.92],[.72,.88]], e: [[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[0,1]] },
    { n: 'Big Dipper', p: [[.05,.4],[.25,.45],[.42,.55],[.58,.65],[.62,.92],[.95,.85],[.92,.55]], e: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]] },
    { n: 'Cassiopeia', p: [[.05,.7],[.27,.25],[.5,.65],[.73,.2],[.95,.6]], e: [[0,1],[1,2],[2,3],[3,4]] },
    { n: 'Leo', p: [[.1,.65],[.25,.45],[.3,.2],[.45,.08],[.55,.28],[.5,.55],[.8,.6],[.95,.4]], e: [[0,1],[1,2],[2,3],[3,4],[4,1],[1,5],[5,6],[6,7]] },
    { n: 'Scorpius', p: [[.9,.1],[.75,.2],[.6,.3],[.5,.45],[.45,.6],[.5,.75],[.65,.85],[.8,.8],[.88,.68]], e: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]] },
    { n: 'Cygnus', p: [[.5,.05],[.5,.38],[.5,.95],[.12,.42],[.88,.42]], e: [[0,1],[1,2],[3,1],[1,4]] },
    { n: 'Lyra', p: [[.5,.05],[.3,.5],[.7,.55],[.75,.95],[.35,.9]], e: [[0,1],[0,2],[1,2],[2,3],[3,4],[4,1]] }
  ];
  let w, h, stars = [], mx = 0, my = 0, cur = 0, prev = -1, fade = 1;

  function resize() {
    const d = devicePixelRatio || 1;
    w = innerWidth; h = innerHeight;
    c.width = w * d; c.height = h * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(160, Math.floor(w * h / 9000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.4 + .3,
      p: Math.random() * 6.28, s: Math.random() * .02 + .005, gold: Math.random() < .25, z: Math.random() * 12 + 2
    }));
    if (still) render(0);
  }

  function drawCon(i, a) {
    if (i < 0 || a <= 0) return;
    const k = CON[i], size = Math.min(w * .9, h * .62, 520);
    const ox = i % 2 ? w - size - w * .04 : w * .04, oy = h * .16 + (i % 3) * h * .07;
    const P = k.p.map(([px, py]) => [ox + px * size, oy + py * size * .8]);
    x.lineWidth = 1.2;
    x.strokeStyle = `rgba(229,184,93,${.4 * a})`;
    k.e.forEach(([m, n]) => { x.beginPath(); x.moveTo(...P[m]); x.lineTo(...P[n]); x.stroke(); });
    P.forEach(([px, py]) => {
      x.beginPath(); x.arc(px, py, 5, 0, 6.28); x.fillStyle = `rgba(229,184,93,${.15 * a})`; x.fill();
      x.beginPath(); x.arc(px, py, 2.4, 0, 6.28); x.fillStyle = `rgba(249,246,238,${.95 * a})`; x.fill();
    });
    x.font = 'italic 700 15px Fraunces, serif';
    x.fillStyle = `rgba(229,184,93,${.7 * a})`;
    x.fillText(k.n, ox, oy + size * .8 + 26);
  }

  function render(t) {
    x.clearRect(0, 0, w, h);
    for (const s of stars) {
      const a = .35 + .65 * Math.abs(Math.sin(s.p + t * s.s * .06));
      x.beginPath();
      x.arc(s.x + (mx - w / 2) / s.z * .12, s.y + (my - h / 2) / s.z * .12, s.r, 0, 6.28);
      x.fillStyle = s.gold ? `rgba(229,184,93,${a})` : `rgba(249,246,238,${a})`;
      x.fill();
    }
    drawCon(prev, 1 - fade);
    drawCon(cur, fade);
  }

  function loop(t) {
    if (fade < 1) fade = Math.min(1, fade + .03);
    render(t);
    requestAnimationFrame(loop);
  }

  function onScroll() {
    const i = Math.floor(scrollY / (innerHeight * .7)) % CON.length;
    if (i === cur) return;
    prev = cur; cur = i; fade = still ? 1 : 0;
    if (still) { prev = -1; render(0); }
  }

  addEventListener('resize', resize);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  resize();
  if (!still) requestAnimationFrame(loop);
})();

// Mobile menu
const btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
btn.addEventListener('click', () => btn.setAttribute('aria-expanded', menu.classList.toggle('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('open'); btn.setAttribute('aria-expanded', false);
}));

// Highlight current section in the nav
const links = [...menu.querySelectorAll('a')];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));

// Work filters
const chips = document.querySelectorAll('.chip'), cards = document.querySelectorAll('.card');
chips.forEach(ch => ch.addEventListener('click', () => {
  chips.forEach(c => c.classList.toggle('active', c === ch));
  cards.forEach(cd => cd.classList.toggle('hide', ch.dataset.f !== 'all' && cd.dataset.cat !== ch.dataset.f));
}));

// Slideshow modal: images, looping videos, and 3D models (drag to rotate, pinch/scroll to zoom)
const modal = document.getElementById('modal'), stage = document.getElementById('stage');
const dots = document.getElementById('dots'), slider = modal.querySelector('.slider');
const isVideo = s => /\.(mp4|webm|mov)$/i.test(s);
const isModel = s => /\.(glb|gltf)$/i.test(s);
let media = [], idx = 0;

function show(i) {
  idx = (i + media.length) % media.length;
  stage.innerHTML = '';
  const src = media[idx];
  let el;
  if (isModel(src)) {
    el = document.createElement('model-viewer');
    el.setAttribute('camera-controls', '');
    el.setAttribute('auto-rotate', '');
    el.setAttribute('disable-pan', '');
    el.setAttribute('touch-action', 'pan-y');
    el.setAttribute('interaction-prompt', 'auto');
    el.setAttribute('shadow-intensity', '1');
    el.setAttribute('camera-orbit', '35deg 60deg auto');
    el.setAttribute('min-camera-orbit', 'auto auto 40%');
    el.setAttribute('max-camera-orbit', 'auto auto 250%');
    el.setAttribute('alt', document.getElementById('m-title').textContent);
    el.setAttribute('src', src);
  } else if (isVideo(src)) {
    el = document.createElement('video');
    el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; el.controls = true;
    el.onerror = () => el.remove();
    el.src = src;
    el.play().catch(() => {});
  } else {
    el = document.createElement('img');
    el.alt = document.getElementById('m-title').textContent;
    el.onerror = () => el.remove();
    el.src = src;
  }
  stage.append(el);
  if (isModel(src)) {
    const h = document.createElement('div');
    h.className = 'hint3d'; h.textContent = 'Drag to rotate · pinch or scroll to zoom';
    stage.append(h);
  }
  [...dots.children].forEach((d, n) => d.classList.toggle('on', n === idx));
}

function setDescWithLinks(el, raw) {
  el.textContent = '';
  const doc = new DOMParser().parseFromString(raw, 'text/html');

  for (const node of doc.body.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      el.append(node.textContent);
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'A') {
      const href = node.getAttribute('href') || '';
      if (/^https?:\/\//i.test(href)) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = node.textContent;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        el.append(a);
      } else {
        el.append(node.textContent);
      }
    } else {
      el.append(node.textContent);
    }
  }
}

function openCard(cd) {
  media = cd.dataset.media.split(',').map(s => s.trim()).filter(Boolean);
  document.getElementById('m-title').textContent = cd.dataset.title;
  setDescWithLinks(document.getElementById('m-desc'), cd.dataset.desc);
  slider.classList.toggle('single', media.length < 2);
  dots.innerHTML = '';
  if (media.length > 1) media.forEach((_, n) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Go to item ' + (n + 1));
    b.onclick = () => show(n);
    dots.append(b);
  });
  show(0);
  modal.hidden = false; document.body.style.overflow = 'hidden';
  modal.querySelector('.close').focus();
}
function closeModal() { stage.innerHTML = ''; modal.hidden = true; document.body.style.overflow = ''; }

// Card covers: every card is the same size; media is fitted inside. Videos loop and play only while visible.
const vio = new IntersectionObserver(es => es.forEach(e => {
  e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
}));
cards.forEach(cd => {
  const list = cd.dataset.media.split(',').map(s => s.trim());
  const cover = cd.dataset.cover || list.find(s => !isModel(s));
  if (cover) {
    const el = document.createElement(isVideo(cover) ? 'video' : 'img');
    el.className = 'cover';
    if (isVideo(cover)) { el.muted = true; el.loop = true; el.playsInline = true; el.preload = 'metadata'; }
    else { el.alt = ''; el.loading = 'lazy'; }
    el.onerror = () => el.remove();
    el.src = cover;
    cd.prepend(el);
    if (isVideo(cover)) vio.observe(el);
  }
  cd.tabIndex = 0; cd.setAttribute('role', 'button');
  cd.addEventListener('click', () => openCard(cd));
  cd.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(cd); } });
});
modal.querySelector('.prev').onclick = () => show(idx - 1);
modal.querySelector('.next').onclick = () => show(idx + 1);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
modal.querySelector('.close').onclick = closeModal;
addEventListener('keydown', e => {
  if (modal.hidden) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft' && media.length > 1) show(idx - 1);
  if (e.key === 'ArrowRight' && media.length > 1) show(idx + 1);
});
let sx = 0;
stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
stage.addEventListener('touchend', e => {
  if (isModel(media[idx])) return; // let 3D models use the swipe to rotate
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 50 && media.length > 1) show(idx + (dx < 0 ? 1 : -1));
});

document.getElementById('year').textContent = new Date().getFullYear();

// Shooting star cursor trail
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let lastSpawn = 0;

  addEventListener('pointermove', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - lastSpawn < 28) return;
    lastSpawn = now;

    const star = document.createElement('span');
    star.className = 'shooting-star';
    star.textContent = Math.random() < 0.35 ? '✦' : '✧';

    const size = 10 + Math.random() * 10;
    const dx = (Math.random() - 0.5) * 44;
    const dy = 14 + Math.random() * 34;
    const rot = (Math.random() - 0.5) * 140;

    star.style.left = `${e.clientX}px`;
    star.style.top = `${e.clientY}px`;
    star.style.fontSize = `${size}px`;
    star.style.setProperty('--dx', `${dx}px`);
    star.style.setProperty('--dy', `${dy}px`);
    star.style.setProperty('--rot', `${rot}deg`);

    document.body.appendChild(star);
    star.addEventListener('animationend', () => star.remove(), { once: true });
  }, { passive: true });
})();

// Deter casual image saving (not foolproof against DevTools or screenshots)
document.addEventListener('contextmenu', e => {
  if (e.target.closest('img, .card, .stage')) e.preventDefault();
});
document.addEventListener('dragstart', e => {
  if (e.target.closest('img, .card, .cover, .stage')) e.preventDefault();
});