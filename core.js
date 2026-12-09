/* core.js — chrome compartido del portafolio v2: HUD, barra, menú, paleta ⌘K, idioma, footer,
   Lenis, cursor retícula, transición entre páginas, lightbox, contacto. Expone window.PJ. */
const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger, window.SplitText, window.ScrambleTextPlugin, window.Draggable, window.InertiaPlugin, window.MotionPathPlugin);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hover = matchMedia('(hover:hover) and (pointer:fine)').matches;
const page = document.body.dataset.page || 'inicio';
const PJ = window.PJ = { $, $$, reduce, hover, gsap, ScrollTrigger, wait: ms => new Promise(r => setTimeout(r, ms)), lenis: null, page };

/* ---------- estructura: HUD, barra, menú, paleta, footer ---------- */
const NAV = [['desarrollo', 'desarrollo.html', 'nav.dev', 'Desarrollo'], ['web', 'diseno-web.html', 'nav.web', 'Diseño web'], ['ia', 'ia.html', 'nav.ia', 'IA aplicada'],
  ['infra', 'infraestructura.html', 'nav.infra', 'Infraestructura'], ['sobre', 'sobre.html', 'nav.sobre', 'Sobre mí']];
const links = NAV.map(([id, href, k, t], i) => `<a href="${href}"${id === page ? ' class="act" aria-current="page"' : ''}><i>0${i + 1}</i><span data-i18n="${k}">${t}</span></a>`).join('');
const mlinks = NAV.map(([, href, k, t], i) => `<a href="${href}"><i>0${i + 1}</i><span data-i18n="${k}">${t}</span></a>`).join('');
document.body.insertAdjacentHTML('afterbegin', `
<a class="skip" href="#main" data-i18n="skip">Saltar al contenido</a>
<div class="hud" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
<div class="ruler" id="ruler" aria-hidden="true"><b></b><span>000</span><span>100</span><em class="mono" id="rulerN">000%</em></div>
<div class="ret" id="ret" aria-hidden="true"><i></i><span></span></div>
<header class="bar" id="bar">
  <a class="brand" href="index.html" data-cur="Inicio"><span class="mark"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 20c.9-4 3.7-6 7.5-6s6.6 2 7.5 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span><span class="btxt"><b id="bname">Juan Prada</b><span class="mono brole" id="brole">full-stack · ai · infra</span></span></a>
  <nav class="links" aria-label="Secciones">${links}</nav>
  <div class="bar-r">
    <span class="clock mono" aria-hidden="true">SCL <b id="clock">--:--:--</b></span>
    <button class="sq cmdk mono" id="cmdk" aria-label="Buscar o ir a… (Ctrl+K)">⌘K</button>
    <button class="sq lang mono" id="lang" aria-label="Cambiar idioma / Switch language"><span data-l="es">ES</span>/<span data-l="en">EN</span></button>
    <a class="hire" href="index.html#contacto"><span class="dotw"></span><span data-i18n="nav.hire">Hablemos</span></a>
    <button class="burger" id="burger" aria-label="Menú" aria-expanded="false"><i></i><i></i></button>
  </div>
</header>
<div class="menu" id="menu" hidden><a href="index.html"><i>00</i><span data-i18n="nav.inicio">Inicio</span></a>${mlinks}<a href="index.html#contacto"><i>→</i><span data-i18n="nav.contacto">Contacto</span></a></div>
<div class="palette" id="palette" hidden><div class="pal-box" role="dialog" aria-label="Paleta de comandos">
  <div class="pal-in"><span class="mono acc">›</span><input id="palQ" placeholder="Ir a una página, proyecto o acción…" autocomplete="off"><kbd class="mono">esc</kbd></div><ul id="palList"></ul></div></div>
<div class="wipe" id="wipe" aria-hidden="true"></div>`);
document.body.insertAdjacentHTML('beforeend', `
<footer class="foot"><div class="wrap">
  <div class="foot-big disp" id="footBig" aria-hidden="true">Juan Prada</div>
  <div class="foot-row">
    <div><b class="disp" style="font-size:clamp(1.6rem,3vw,2.6rem);display:block" data-i18n="f.h">¿Tienes una vacante o un proyecto?</b><span class="mono mut" data-i18n="f.sub">Disponible ahora · Santiago / remoto</span></div>
    <div class="links2">
      <a class="btn sm" href="mailto:jdpber@gmail.com">jdpber@gmail.com</a>
      <a class="btn sm" href="https://wa.me/56935054823" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn sm" href="https://www.linkedin.com/in/juanpradab" target="_blank" rel="noopener">LinkedIn ↗</a>
      <a class="btn sm" href="https://github.com/irreboy" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </div>
  <div class="foot-bottom mono"><span>© 2026 Juan David Prada Bernate · <span class="acc">irreboy</span></span><span data-i18n="foot">HTML, CSS y JavaScript a mano, sin build · hecho junto a mis agentes</span></div>
</div></footer>
<div id="toast" class="toast mono" role="status" aria-live="polite"></div>
<div id="lightbox" class="lightbox" hidden><button class="lb-x" aria-label="Cerrar">×</button><div class="lb-body"></div></div>`);

/* ---------- Lenis ---------- */
if (!reduce && window.Lenis) {
  const lenis = PJ.lenis = new Lenis({ lerp: .1 });
  lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
PJ.scrollTo = (t, o = {}) => PJ.lenis ? PJ.lenis.scrollTo(t, { duration: 1.7, easing: x => 1 - Math.pow(1 - x, 4), ...o }) : (typeof t === 'number' ? scrollTo(0, t) : t.scrollIntoView());

/* ---------- idioma ---------- */
const ES = {}; $$('[data-i18n]').forEach(el => { ES[el.dataset.i18n] = el.textContent; });
let lang = localStorage.getItem('lang') || ((navigator.language || 'es').startsWith('es') ? 'es' : 'en');
const listeners = [];
PJ.lang = () => lang; PJ.onLang = fn => listeners.push(fn);
function applyLang() {
  document.documentElement.lang = lang;
  const EN = window.I18N_EN || {};
  $$('[data-i18n]').forEach(el => { const v = lang === 'en' ? EN[el.dataset.i18n] : ES[el.dataset.i18n]; if (v) el.textContent = v; });
  $$('#lang span').forEach(s => s.classList.toggle('on', s.dataset.l === lang));
  localStorage.setItem('lang', lang); listeners.forEach(f => f(lang));
}
$('#lang').addEventListener('click', () => { lang = lang === 'es' ? 'en' : 'es'; applyLang(); });

/* ---------- barra: ocultar al bajar, reloj, rol rotativo, regla ---------- */
const bar = $('#bar'); let lastY = scrollY;
addEventListener('scroll', () => { const y = scrollY; bar.classList.toggle('oculta', y > lastY + 4 && y > 500 && $('#menu').hidden); if (y < lastY - 4) bar.classList.remove('oculta'); lastY = y; }, { passive: true });
const clk = $('#clock'); const fmt = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const tick = () => { clk.textContent = fmt.format(new Date()); }; tick(); setInterval(tick, 1000);
const ROLES = ['full-stack · ai · infra', 'react · next.js · node', 'agents · mcp · context', 'vmware vcap certified'];
let ri = 0; if (!reduce) setInterval(() => { const el = $('#brole'); el.classList.add('out'); setTimeout(() => { ri = (ri + 1) % ROLES.length; el.textContent = ROLES[ri]; el.classList.remove('out'); }, 300); }, 3400);
// el nombre alterna entre el nombre real y el alias, con efecto de descifrado
if (!reduce) { const NM = ['irreboy', 'Juan Prada']; let ni = 1; const bn = $('#bname');
  setInterval(() => { ni = (ni + 1) % 2; gsap.to(bn, { duration: .9, scrambleText: { text: NM[ni], chars: 'JPirebyo01_', speed: .8 } }); }, 4800); }
const dotR = $('#ruler b'), nR = $('#rulerN');
const ruler = () => { const m = document.documentElement.scrollHeight - innerHeight, p = m > 0 ? scrollY / m : 0; dotR.style.top = p * 100 + '%'; nR.textContent = String(Math.round(p * 100)).padStart(3, '0') + '%'; };
addEventListener('scroll', ruler, { passive: true }); ruler();
const burger = $('#burger'), menu = $('#menu');
const setMenu = open => { menu.hidden = !open; burger.setAttribute('aria-expanded', open); PJ.lenis && (open ? PJ.lenis.stop() : PJ.lenis.start());
  if (open && !reduce) gsap.from('#menu a', { y: 50, opacity: 0, stagger: .05, duration: .6, ease: 'power3.out' }); };
burger.addEventListener('click', () => setMenu(menu.hidden)); $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---------- paleta de comandos ---------- */
const pr = (en, es) => lang === 'en' ? en : es;
const CMDS = () => [
  ...[['index.html', pr('Home', 'Inicio')], ...NAV.map(n => [n[1], lang === 'en' ? (window.I18N_EN || {})[n[2]] || n[3] : n[3]])].map(([h, t]) => ({ t, k: pr('page', 'página'), go: () => PJ.go(h) })),
  ...[['diseno-web.html#sindicato', pr('Union site redesign', 'Rediseño Sindicato JV')], ['diseno-web.html#tienda', pr('Online store demo', 'Tienda online (demo)')], ['desarrollo.html#clandestina', 'Clandestina'], ['desarrollo.html#casa', 'Casa a Distancia'], ['desarrollo.html#informes', pr('Reports Center', 'Centro de Informes')], ['desarrollo.html#intranet', 'Intranet'], ['desarrollo.html#cajas', pr('Desktop Boxes', 'Cajas de Escritorio')], ['desarrollo.html#duo', 'Duo'], ['infraestructura.html#deploy', pr('From commit to datacenter', 'Del commit al datacenter')]]
    .map(([h, t]) => ({ t, k: pr('project', 'proyecto'), go: () => PJ.go(h) })),
  { t: pr('Copy email', 'Copiar correo'), k: pr('action', 'acción'), go: () => { navigator.clipboard && navigator.clipboard.writeText('jdpber@gmail.com'); PJ.toast(pr('Email copied ✓', 'Correo copiado ✓')); } },
  { t: 'LinkedIn', k: pr('action', 'acción'), go: () => open('https://www.linkedin.com/in/juanpradab', '_blank') },
  { t: 'WhatsApp', k: pr('action', 'acción'), go: () => open('https://wa.me/56935054823', '_blank') },
  { t: pr('Download résumé', 'Descargar CV'), k: pr('action', 'acción'), go: () => location.href = 'cv/CV_Juan_Prada_Desarrollo.pdf' },
  { t: lang === 'en' ? 'Cambiar a español' : 'Switch to English', k: pr('action', 'acción'), go: () => $('#lang').click() }];
const pal = $('#palette'), palQ = $('#palQ'), palList = $('#palList'); let palSel = 0, palItems = [];
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function palRender() { const q = norm(palQ.value); palItems = CMDS().filter(c => norm(c.t).includes(q)); palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
  palList.innerHTML = palItems.map((c, i) => `<li class="${i === palSel ? 'sel' : ''}" data-i="${i}"><span>${c.t}</span><em class="mono">${c.k}</em></li>`).join('') || '<li>—</li>'; }
const palOpen = () => { pal.hidden = false; palQ.value = ''; palSel = 0; palRender(); palQ.focus(); if (!reduce) gsap.from('.pal-box', { y: -20, opacity: 0, duration: .3, ease: 'power3.out' }); };
const palClose = () => { pal.hidden = true; };
$('#cmdk').addEventListener('click', palOpen);
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? palOpen() : palClose(); }
  if (e.key === 'Escape') { closeLB(); setMenu(false); if (!pal.hidden) palClose(); }
  if (pal.hidden) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + palItems.length) % palItems.length; palRender(); }
  if (e.key === 'Enter' && palItems[palSel]) { palClose(); palItems[palSel].go(); } });
palQ.addEventListener('input', () => { palSel = 0; palRender(); });
palList.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) { palClose(); palItems[+li.dataset.i].go(); } });
pal.addEventListener('click', e => { if (e.target === pal) palClose(); });

/* ---------- navegación con cortina + anclas ---------- */
const wipe = $('#wipe');
const go = PJ.go = href => {
  const u = new URL(href, location.href);
  if (u.pathname === location.pathname && u.hash) { const t = $(u.hash); t && PJ.scrollTo(t, { offset: -70 }); history.replaceState(null, '', u.hash); return; }
  if (reduce) { location.href = href; return; }
  gsap.set(wipe, { transformOrigin: '50% 100%' });
  if (go.busy) return; go.busy = true;
  gsap.to(wipe, { scaleY: 1, duration: .38, ease: 'power3.in', onComplete: () => { location.href = href; } });
  setTimeout(() => { location.href = href; }, 900);
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
  const h = a.getAttribute('href'); if (/^(mailto:|tel:|https?:)/.test(h) && !h.startsWith(location.origin)) return;
  if (/\.pdf$/i.test(h)) return;
  e.preventDefault(); PJ.go(h);
});
addEventListener('pageshow', e => { if (e.persisted) { go.busy = false; gsap.set(wipe, { scaleY: 0 }); } });
// precarga de páginas al acercarse a un enlace
const pre = new Set();
const prefetch = e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const u = new URL(a.href, location.href); if (u.origin !== location.origin || !/\.html$/.test(u.pathname) || u.pathname === location.pathname || pre.has(u.pathname)) return;
  pre.add(u.pathname); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.pathname; document.head.appendChild(l); };
document.addEventListener('pointerover', prefetch, { passive: true }); document.addEventListener('focusin', prefetch); document.addEventListener('touchstart', prefetch, { passive: true });
// entrada: la cortina sube y revela
PJ.reveal = async () => {
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  document.documentElement.classList.add('ready');
  if (reduce) { gsap.set(wipe, { scaleY: 0 }); return Promise.resolve(); }
  gsap.set(wipe, { scaleY: 1, transformOrigin: '50% 0' });
  gsap.to(wipe, { scaleY: 0, duration: .55, ease: 'power3.out' });
  return new Promise(r => setTimeout(r, 160));
};

/* ---------- retícula (cursor) ----------
   Sin interpolación: sigue al puntero exacto (un frame por rAF). Al volver a la ventana o a la pestaña se
   reposiciona de golpe y aparece con fundido, así no «viaja» desde la última posición ni rebota. */
if (hover) {
  const ret = $('#ret'), lab = $('span', ret); let x = 0, y = 0, raf = 0, shown = false;
  const draw = () => { raf = 0; ret.style.transform = `translate3d(${x}px,${y}px,0)`; };
  const show = on => { if (shown === on) return; shown = on; ret.classList.toggle('vis', on); };
  addEventListener('pointermove', e => { if (e.pointerType && e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY;
    if (!shown) { ret.style.transform = `translate3d(${x}px,${y}px,0)`; show(true); } else if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
  document.addEventListener('pointerover', e => { const t = e.target.closest && e.target.closest('[data-cur]'); ret.classList.toggle('big', !!t); lab.textContent = t ? t.dataset.cur : ''; });
  try { const k = JSON.parse(sessionStorage.getItem('pj-ret') || 'null'); if (k && Date.now() - k.t < 6000) { x = k.x; y = k.y; ret.style.transform = `translate3d(${x}px,${y}px,0)`; show(true); } } catch (e) {}
  addEventListener('pagehide', () => { try { sessionStorage.setItem('pj-ret', JSON.stringify({ x, y, t: Date.now() })); } catch (e) {} });
  document.documentElement.addEventListener('mouseleave', () => show(false));
  addEventListener('blur', () => show(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) show(false); });
}

/* ---------- toast / lightbox ---------- */
PJ.toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1800); };
const lb = $('#lightbox'), lbBody = $('.lb-body', lb);
PJ.openLB = node => { lbBody.innerHTML = ''; lbBody.appendChild(node); lb.hidden = false; PJ.lenis && PJ.lenis.stop(); if (!reduce) gsap.from(lbBody, { scale: .94, opacity: 0, duration: .35, ease: 'power3.out' }); };
function closeLB() { if (lb.hidden) return; lb.hidden = true; lbBody.innerHTML = ''; PJ.lenis && PJ.lenis.start(); }
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-x')) closeLB(); });

/* ---------- vídeos: cargar y reproducir al verse ---------- */
const vio = new IntersectionObserver(es => es.forEach(en => { const v = en.target;
  if (en.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); } else v.pause(); }), { threshold: .2 });
PJ.watchVideos = (root = document) => $$('video[data-src]', root).forEach(v => vio.observe(v));
PJ.watchVideos();
PJ.bindZoom = (root = document) => $$('.zoom', root).forEach(b => b.addEventListener('click', () => { const s = b.parentElement.querySelector('video');
  const v = document.createElement('video'); Object.assign(v, { src: s.src || s.dataset.src, poster: s.poster, muted: true, loop: true, controls: true, autoplay: true, playsInline: true }); PJ.openLB(v); }));
PJ.bindZoom();
PJ.bindFigures = (root = document) => $$('[data-zoom]', root).forEach(f => { let moved = 0, sx = 0;
  f.addEventListener('pointerdown', e => { moved = 0; sx = e.clientX; }); f.addEventListener('pointermove', e => { moved = Math.max(moved, Math.abs(e.clientX - sx)); });
  f.addEventListener('click', () => { if (moved > 6) return; const i = new Image(); i.src = f.dataset.zoom; i.alt = f.querySelector('img').alt; PJ.openLB(i); }); });
PJ.bindFigures();

/* ---------- contacto ---------- */
$$('.copy').forEach(b => b.addEventListener('click', async e => { e.preventDefault(); e.stopPropagation();
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { const t = document.createElement('textarea'); t.value = b.dataset.copy; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
  PJ.toast(lang === 'en' ? 'Email copied ✓' : 'Correo copiado ✓'); }));
const form = $('#cform');
if (form) form.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(form);
  const asunto = (lang === 'en' ? 'Contact from portfolio — ' : 'Contacto desde portafolio — ') + f.get('n') + (f.get('e') ? ' (' + f.get('e') + ')' : '');
  location.href = `mailto:jdpber@gmail.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(f.get('m'))}`; PJ.toast(lang === 'en' ? 'Opening your email app…' : 'Abriendo tu correo…'); });

/* ---------- efectos comunes ---------- */
// spotlight en módulos
document.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.mod'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); });
// footer: letras que reaccionan
$('#footBig').classList.add('lit');

// scramble de las etiquetas // al entrar en pantalla
if (!reduce) $$('.kick').forEach(k => { if (k.closest('.hero') || k.dataset.nos || k.querySelector('.es,.en,[data-i18n]') || k.hasAttribute('data-i18n')) return; const t = k.textContent; if (!t.trim()) return;
  ScrollTrigger.create({ trigger: k, start: 'top 92%', once: true, onEnter: () => gsap.to(k, { duration: .9, scrambleText: { text: t, chars: '01/<>_#', speed: .6 } }) }); });
// botones magnéticos (vuelta suave, sin rebote)
if (hover && !reduce) $$('.btn').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .26, duration: .35, ease: 'power3.out', overwrite: 'auto' }); }); b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .45, ease: 'power3.out', overwrite: 'auto' })); });

applyLang();
document.fonts.ready.then(() => ScrollTrigger.refresh());
