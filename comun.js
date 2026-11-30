// Partes comunes a todas las páginas: cabecera, menú, pie, idioma, videos, lightbox,
// contacto y animaciones de entrada. Cada página marca su área con <body data-page="...">.
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hover = matchMedia('(hover:hover)').matches;
const page = document.body.dataset.page || 'inicio';
window.PJ = { $, $$, reduce, hover, wait: ms => new Promise(r => setTimeout(r, ms)) };

/* ---------- cabecera, menú y pie ---------- */
const NAV = [['desarrollo', 'desarrollo.html', 'nav.dev', 'Desarrollo'], ['ia', 'ia.html', 'nav.ia', 'Ingeniería IA'],
  ['infra', 'infraestructura.html', 'nav.infra', 'Infraestructura'], ['juegos', 'juegos.html', 'nav.juegos', 'Juegos'],
  ['sobre', 'sobre.html', 'nav.sobre', 'Sobre mí']];
const links = NAV.map(([id, href, k, t], i) => `<a href="${href}"${id === page ? ' class="act" aria-current="page"' : ''}><i class="mono">0${i + 1}</i><span data-i18n="${k}" data-scr>${t}</span></a>`).join('');
const mlinks = NAV.map(([id, href, k, t], i) => `<a href="${href}"><i class="mono">0${i + 1}</i><span data-i18n="${k}">${t}</span></a>`).join('');
document.body.insertAdjacentHTML('afterbegin', `
<a class="skip" href="#main" data-i18n="skip">Saltar al contenido</a>
<div id="prog"></div><div id="glow"></div>
<header class="nav" id="nav">
  <a class="brand" href="index.html" aria-label="Juan Prada, inicio">
    <span class="bav"><img src="media/avatar-96.png" alt="" width="36" height="36"><i class="st"></i></span>
    <span class="btxt"><b>Juan Prada</b><span class="mono brole" id="brole">full-stack · ai · infra</span></span>
  </a>
  <nav class="links" aria-label="Secciones"><span class="pill" aria-hidden="true"></span>${links}</nav>
  <div class="nav-r">
    <button class="cmdk mono" id="cmdk" aria-label="Buscar o ir a… (Ctrl+K)"><span>⌘K</span></button>
    <button id="lang" class="lang mono" aria-label="Cambiar idioma / Switch language"><span data-l="es">ES</span>/<span data-l="en">EN</span></button>
    <a class="btn sm primary hire" href="index.html#contacto"><span class="dotw"></span><span data-i18n="nav.hire">Hablemos</span></a>
    <button class="burger" id="burger" aria-label="Menú" aria-expanded="false"><i></i><i></i></button>
  </div>
</header>
<div class="menu" id="menu" hidden><a href="index.html"><i class="mono">00</i><span data-i18n="nav.inicio">Inicio</span></a>${mlinks}<a href="index.html#contacto"><i class="mono">→</i><span data-i18n="nav.contacto">Contacto</span></a></div>
<div class="palette" id="palette" hidden><div class="pal-box" role="dialog" aria-label="Paleta de comandos">
  <div class="pal-in"><span class="mono">›</span><input id="palQ" placeholder="Ir a una página, proyecto o acción…" autocomplete="off"><kbd class="mono">esc</kbd></div>
  <ul id="palList"></ul></div></div>`);
document.body.insertAdjacentHTML('beforeend', `
<footer class="foot">
  <div class="foot-cta">
    <img class="foot-avatar" src="media/irreboy.jpg" alt="Avatar irreboy" width="64" height="64">
    <div><b data-i18n="f.h">¿Hablamos?</b><span class="mut" data-i18n="f.sub">Disponible ahora · Santiago / remoto</span></div>
    <div class="foot-links">
      <a class="btn sm" href="mailto:jdpber@gmail.com">jdpber@gmail.com</a>
      <a class="btn sm" href="https://wa.me/56935054823" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn sm" href="https://github.com/irreboy" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </div>
  <div class="foot-bottom"><span class="mono">© 2026 Juan David Prada Bernate · <span class="acc">irreboy</span></span><span class="mono mut" data-i18n="foot">HTML, CSS y JavaScript a mano, sin build · hecho junto a mis agentes</span></div>
</footer>
<div id="toast" class="toast mono" role="status" aria-live="polite"></div>
<div id="lightbox" class="lightbox" hidden><button class="lb-x" aria-label="Cerrar">×</button><div class="lb-body"></div></div>`);

/* ---------- idioma ---------- */
const ES = {}; $$('[data-i18n]').forEach(el => { ES[el.dataset.i18n] = el.textContent; });
let lang = localStorage.getItem('lang') || ((navigator.language || 'es').startsWith('es') ? 'es' : 'en');
const listeners = [];
PJ.lang = () => lang;
PJ.onLang = fn => listeners.push(fn);
function applyLang() {
  document.documentElement.lang = lang;
  const EN = window.I18N_EN || {};
  $$('[data-i18n]').forEach(el => { const v = lang === 'en' ? EN[el.dataset.i18n] : ES[el.dataset.i18n]; if (v) el.textContent = v; });
  $$('#lang span').forEach(s => s.classList.toggle('on', s.dataset.l === lang));
  localStorage.setItem('lang', lang);
  movePill(); listeners.forEach(f => f(lang));
}
$('#lang').addEventListener('click', () => { lang = lang === 'es' ? 'en' : 'es'; applyLang(); });

/* ---------- navbar ---------- */
const nav = $('#nav'), pill = $('.pill');
function movePill() {
  const a = $('.links a.act');
  if (!a) { pill.style.opacity = 0; return; }
  pill.style.opacity = 1; pill.style.left = a.offsetLeft + 'px'; pill.style.width = a.offsetWidth + 'px';
}
addEventListener('resize', movePill);
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY, h = document.documentElement;
  $('#prog').style.transform = `scaleX(${y / (h.scrollHeight - innerHeight || 1)})`;
  nav.classList.toggle('oculta', y > lastY && y > 400 && $('#menu').hidden);
  nav.classList.toggle('solida', y > 40);
  lastY = y;
}, { passive: true });
const burger = $('#burger'), menu = $('#menu');
const setMenu = open => { menu.hidden = !open; burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : '';
  if (open && window.gsap && !reduce) gsap.from('#menu a', { y: 40, opacity: 0, stagger: .05, duration: .5, ease: 'power3.out' }); };
burger.addEventListener('click', () => setMenu(menu.hidden));
$$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---------- rol rotativo de la marca ---------- */
const ROLES = ['full-stack · ai · infra', 'react · next.js · node', 'agents · mcp · context', 'vmware vcap certified'];
let ri = 0; if (!reduce) setInterval(() => { const el = $('#brole'); el.classList.add('out');
  setTimeout(() => { ri = (ri + 1) % ROLES.length; el.textContent = ROLES[ri]; el.classList.remove('out'); }, 300); }, 3200);
/* ---------- efecto scramble en los enlaces ---------- */
const GL = '01<>/{}#$%&';
$$('[data-scr]').forEach(el => el.parentElement.addEventListener('pointerenter', () => { if (reduce) return;
  const txt = el.textContent; let f = 0; clearInterval(el._s);
  el._s = setInterval(() => { f++; el.textContent = [...txt].map((c, i) => i < f / 1.6 ? c : (c === ' ' ? ' ' : GL[Math.random() * GL.length | 0])).join('');
    if (f > txt.length * 1.6) { clearInterval(el._s); el.textContent = txt; } }, 22); }));
/* ---------- paleta de comandos (Ctrl/⌘+K) ---------- */
const CMDS = () => { const en = lang === 'en'; return [
  ...[['index.html', en ? 'Home' : 'Inicio'], ...NAV.map(n => [n[1], en ? (window.I18N_EN || {})[n[2]] || n[3] : n[3]])].map(([h, t]) => ({ t, k: en ? 'page' : 'página', go: () => location.href = h })),
  ...[['desarrollo.html#clandestina', 'Clandestina'], ['desarrollo.html#casa', 'Casa a Distancia'], ['desarrollo.html#informes', en ? 'Reports Center' : 'Centro de Informes'], ['desarrollo.html#intranet', 'Intranet'], ['desarrollo.html#cajas', en ? 'Desktop Boxes' : 'Cajas de Escritorio'], ['desarrollo.html#duo', 'Duo'], ['infraestructura.html#deploy', en ? 'From commit to datacenter' : 'Del commit al datacenter']]
    .map(([h, t]) => ({ t, k: en ? 'project' : 'proyecto', go: () => location.href = h })),
  { t: en ? 'Copy email' : 'Copiar correo', k: en ? 'action' : 'acción', go: () => { navigator.clipboard && navigator.clipboard.writeText('jdpber@gmail.com'); PJ.toast(en ? 'Email copied ✓' : 'Correo copiado ✓'); } },
  { t: 'WhatsApp', k: en ? 'action' : 'acción', go: () => open('https://wa.me/56935054823', '_blank') },
  { t: en ? 'Download résumé' : 'Descargar CV', k: en ? 'action' : 'acción', go: () => location.href = 'cv/CV_Juan_Prada_Desarrollo.pdf' },
  { t: en ? 'Cambiar a español' : 'Switch to English', k: en ? 'action' : 'acción', go: () => $('#lang').click() }]; };
const pal = $('#palette'), palQ = $('#palQ'), palList = $('#palList'); let palSel = 0, palItems = [];
function palRender() { const q = palQ.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  palItems = CMDS().filter(c => c.t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q)); palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
  palList.innerHTML = palItems.map((c, i) => `<li class="${i === palSel ? 'sel' : ''}" data-i="${i}"><span>${c.t}</span><em class="mono">${c.k}</em></li>`).join('') || `<li class="none">—</li>`; }
const palOpen = () => { pal.hidden = false; palQ.value = ''; palSel = 0; palRender(); palQ.focus(); if (window.gsap && !reduce) gsap.from('.pal-box', { y: -20, scale: .97, opacity: 0, duration: .3, ease: 'power3.out' }); };
const palClose = () => { pal.hidden = true; };
$('#cmdk').addEventListener('click', palOpen);
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? palOpen() : palClose(); }
  if (pal.hidden) return;
  if (e.key === 'Escape') palClose();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + palItems.length) % palItems.length; palRender(); }
  if (e.key === 'Enter' && palItems[palSel]) { palClose(); palItems[palSel].go(); } });
palQ.addEventListener('input', () => { palSel = 0; palRender(); });
palList.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) { palClose(); palItems[+li.dataset.i].go(); } });
pal.addEventListener('click', e => { if (e.target === pal) palClose(); });
/* ---------- anclas con desplazamiento suave ---------- */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault();
  scrollTo({ top: t.getBoundingClientRect().top + scrollY - 90, behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href')); });

/* ---------- videos: cargar y reproducir al verse ---------- */
const vio = new IntersectionObserver(es => es.forEach(en => { const v = en.target;
  if (en.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); } else v.pause(); }), { threshold: .2 });
$$('video[data-src]').forEach(v => vio.observe(v));
// tarjetas con video al pasar el mouse
$$('[data-hover-video]').forEach(card => { const v = $('video', card); if (!v) return;
  card.addEventListener('pointerenter', () => { if (!v.src) v.src = v.dataset.vsrc; v.play().catch(() => {}); });
  card.addEventListener('pointerleave', () => v.pause()); });

/* ---------- lightbox ---------- */
const lb = $('#lightbox'), lbBody = $('.lb-body', lb);
PJ.openLB = node => { lbBody.innerHTML = ''; lbBody.appendChild(node); lb.hidden = false; document.body.style.overflow = 'hidden'; };
const closeLB = () => { lb.hidden = true; lbBody.innerHTML = ''; document.body.style.overflow = ''; };
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-x')) closeLB(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeLB(); setMenu(false); } });
$$('.zoom').forEach(b => b.addEventListener('click', () => { const s = b.parentElement.querySelector('video');
  const v = document.createElement('video'); Object.assign(v, { src: s.src || s.dataset.src, poster: s.poster, muted: true, loop: true, controls: true, autoplay: true, playsInline: true }); PJ.openLB(v); }));

/* ---------- contacto ---------- */
PJ.toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1800); };
$$('.copy').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { const t = document.createElement('textarea'); t.value = b.dataset.copy; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
  PJ.toast(lang === 'en' ? 'Email copied ✓' : 'Correo copiado ✓');
}));
const form = $('#cform');
if (form) form.addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(form);
  const asunto = (lang === 'en' ? 'Contact from portfolio — ' : 'Contacto desde portafolio — ') + f.get('n') + (f.get('e') ? ' (' + f.get('e') + ')' : '');
  location.href = `mailto:jdpber@gmail.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(f.get('m'))}`;
  PJ.toast(lang === 'en' ? 'Opening your email app…' : 'Abriendo tu correo…');
});

/* ---------- índice "Ir a" de los casos: resalta la sección visible ---------- */
const chips = $$('.ir-a a');
if (chips.length) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) chips.forEach(c => c.classList.toggle('on', c.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  chips.forEach(c => { const s = $(c.getAttribute('href')); s && io.observe(s); }); }

/* ---------- figuras ampliables ---------- */
$$('[data-zoom]').forEach(f => { let moved = false;
  f.addEventListener('pointerdown', () => moved = false); f.addEventListener('pointermove', () => moved = true);
  f.addEventListener('click', () => { if (moved) return; const i = new Image(); i.src = f.dataset.zoom; i.alt = f.querySelector('img').alt; PJ.openLB(i); }); });

/* ---------- galerías arrastrables ---------- */
$$('.gallery').forEach(g => { let down = false, sx = 0, sl = 0;
  g.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = g.scrollLeft; g.classList.add('drag'); });
  addEventListener('pointerup', () => { down = false; g.classList.remove('drag'); });
  g.addEventListener('pointermove', e => { if (down) g.scrollLeft = sl - (e.clientX - sx); }); });

/* ---------- red de partículas y luz del cursor ---------- */
const cv = $('#net');
if (cv && !reduce) {
  const ctx = cv.getContext('2d'); let W, H, pts = [], mx = -999, my = -999, vis = true;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(90, W * H / 16000)); pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, c: Math.random() < .5 ? '#e040fb' : '#a855f7' })); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(cv);
  (function loop() { requestAnimationFrame(loop); if (!vis) return; ctx.clearRect(0, 0, W, H);
    for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy); if (d < 150 && d > 0) { p.x += dx / d * 1.3; p.y += dy / d * 1.3; }
      ctx.globalAlpha = .8; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 1.7, 0, 6.3); ctx.fill(); }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) { ctx.globalAlpha = (1 - d / 130) * .3; ctx.strokeStyle = '#c084fc'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
    ctx.globalAlpha = 1; })();
}
if (hover && !reduce) { const glow = $('#glow'); addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true }); }

applyLang();

/* ---------- animaciones de entrada (GSAP) ---------- */
addEventListener('load', () => {
  movePill();
  if (!window.gsap || !window.ScrollTrigger || reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  // título principal letra por letra
  $$('[data-split] .ln').forEach(l => { const t = l.textContent; l.innerHTML = [...t].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); });
  $$('[data-split] .grad .ch').forEach((c, i, a) => c.style.backgroundPosition = `${(i / Math.max(1, a.length - 1)) * 100}% 0`);
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  if ($('[data-split]')) tl.from('[data-split] .ch', { yPercent: 115, rotate: 8, opacity: 0, duration: 1, stagger: .025 });
  tl.from('.intro > :not(h1)', { y: 24, opacity: 0, duration: .7, stagger: .08 }, '-=.7');
  // revelado genérico
  $$('[data-rev]').forEach(el => gsap.from(el.dataset.rev === 'kids' ? el.children : el, { y: 40, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  // marcos de video: aparecen y flotan con el scroll
  $$('.show').forEach(s => { const f = $('.frame', s), info = $('.info', s);
    gsap.from(f, { clipPath: 'inset(12% 12% 12% 12% round 24px)', scale: .92, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 82%', once: true } });
    gsap.fromTo(f, { y: 30 }, { y: -30, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: .6 } });
    if (info) gsap.from(info.children, { x: s.classList.contains('rev2') ? -40 : 40, opacity: 0, stagger: .07, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
    if (hover) { const sh = $('.shot', s);
      sh.addEventListener('pointermove', e => { const r = sh.getBoundingClientRect(); gsap.to(f, { rotateY: ((e.clientX - r.left) / r.width - .5) * 8, rotateX: -((e.clientY - r.top) / r.height - .5) * 8, transformPerspective: 1000, duration: .4 }); });
      sh.addEventListener('pointerleave', () => gsap.to(f, { rotateX: 0, rotateY: 0, duration: .6 })); }
  });
  // tarjetas con inclinación
  if (hover) $$('[data-tilt]').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(c, { rotateY: x * 7, rotateX: -y * 7, transformPerspective: 900, duration: .35 }); c.style.setProperty('--x', (x + .5) * 100 + '%'); c.style.setProperty('--y', (y + .5) * 100 + '%'); });
    c.addEventListener('pointerleave', () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: .6 }));
  });
  if (hover) $$('.btn').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .12, y: (e.clientY - r.top - r.height / 2) * .2, duration: .3 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }));
  });
  $$('video').forEach(v => v.addEventListener('loadedmetadata', () => ScrollTrigger.refresh(), { once: true }));
  setTimeout(() => ScrollTrigger.refresh(), 1500);
  // capítulos de proyecto: línea divisoria, número y contenido
  $$('.chapter').forEach(ch => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: ch, start: 'top 78%', once: true } });
    tl.from($('.ch-div i', ch), { scaleX: 0, duration: 1, ease: 'power3.inOut' })
      .from($$('.ch-div span', ch), { opacity: 0, y: 10, stagger: .1, duration: .5 }, '-=.6')
      .from($$('.ch-head > *', ch), { y: 40, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out' }, '-=.4');
    const n = $('.ch-num', ch); if (n) gsap.fromTo(n, { y: 120 }, { y: -120, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: .5 } });
    const g = $$('.gallery > figure', ch); if (g.length) gsap.from(g, { x: 80, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: $('.gallery', ch), start: 'top 88%', once: true } });
    const f = $$('.feat', ch); if (f.length) gsap.from(f, { y: 40, opacity: 0, stagger: .07, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: f[0], start: 'top 90%', once: true } });
  });
  $$('.feat').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));
  document.dispatchEvent(new Event('pj:gsap'));
});
})();
