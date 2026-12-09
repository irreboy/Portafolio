import './core.js?v=20261209s';
import { createRack } from './rack.js?v=20261209s';
const PJ = window.PJ; const { $, $$, gsap, ScrollTrigger, reduce, hover } = PJ;
const mobile = matchMedia('(max-width:900px)').matches;

/* ---------- rol que se escribe solo ---------- */
const ROLES = () => PJ.lang() === 'en' ? ['Full-stack developer', 'Applied AI', 'Infrastructure · VMware'] : ['Desarrollador full-stack', 'IA aplicada', 'Infraestructura · VMware'];
(async function typer() {
  const el = $('#roleT'); let i = 0;
  if (reduce) { el.textContent = ROLES()[0]; return; }
  while (true) {
    const t = ROLES()[i % 3];
    for (let k = 1; k <= t.length; k++) { el.textContent = t.slice(0, k); await PJ.wait(55); }
    await PJ.wait(1800);
    for (let k = t.length; k >= 0; k--) { el.textContent = t.slice(0, k); await PJ.wait(26); }
    await PJ.wait(300); i++;
  }
})();

/* ---------- rack 3D ---------- */
const UNITS = [
  { label: 'Centro de Informes', es: 'en producción', en: 'in production', href: 'desarrollo.html#informes', tone: 0x7d6bc9 },
  { label: 'Casa a Distancia', es: 'en uso diario', en: 'used daily', href: 'desarrollo.html#casa', tone: 0x7d6bc9 },
  { label: 'Intranet', es: 'piloto', en: 'pilot', href: 'desarrollo.html#intranet', tone: 0x7d6bc9 },
  { label: 'Cajas de Escritorio', es: 'instalable · linux', en: 'installable · linux', href: 'desarrollo.html#cajas', tone: 0x7d6bc9 },
  { label: 'Duo', es: 'mvp · pwa', en: 'mvp · pwa', href: 'desarrollo.html#duo', tone: 0x7d6bc9 },
  { label: 'Clandestina', es: 'en desarrollo · llm', en: 'in development · llm', href: 'desarrollo.html#clandestina', tone: 0x7d6bc9 },
  { label: 'Agentes IA', es: 'mcp · contexto', en: 'mcp · context', href: 'ia.html', tone: 0x7d6bc9 },
  { label: 'VMware VCAP', es: 'certificado', en: 'certified', href: 'infraestructura.html', tone: 0x7d6bc9 }
];
const cv = $('#rack'), tip = $('#rackTip');
let rack = null, last = [0, 0];
async function initRack() {
try {
  await document.fonts.load('700 40px Archivo'); await document.fonts.load('500 20px "JetBrains Mono"');
  rack = createRack(cv, { units: UNITS.map(u => ({ label: u.label, sub: PJ.lang() === 'en' ? u.en : u.es, tone: u.tone })), bloom: !mobile, mobile,
    onHover: (i, pt) => {
      if (i < 0) { gsap.to(tip, { opacity: 0, duration: .15 }); return; }
      $('#tipT').textContent = UNITS[i].label; $('#tipS').textContent = PJ.lang() === 'en' ? UNITS[i].en : UNITS[i].es;
      gsap.to(tip, { opacity: 1, duration: .2 });
    } });
} catch (e) { console.warn('[rack] sin WebGL', e); }

if (rack) {
  const size = () => { const r = cv.getBoundingClientRect(); rack.resize(r.width, r.height); };
  size(); addEventListener('resize', size);
  const move = (x, y) => { const r = cv.getBoundingClientRect(); last = [x, y]; rack.pointerMove(x, y, r); rack.setPointer((x / innerWidth - .5), (y / innerHeight - .5)); };
  addEventListener('pointermove', e => move(e.clientX, e.clientY));
  cv.addEventListener('pointerleave', () => rack.pointerLeave());
  addEventListener('click', e => { if (e.target.closest('a,button,input,textarea,select,nav,header')) return; const r = cv.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom) return; move(e.clientX, e.clientY); const i = rack.hitAt(); if (i >= 0) PJ.go(UNITS[i].href); });
  const qx = gsap.quickTo(tip, 'x', { duration: .15 }), qy = gsap.quickTo(tip, 'y', { duration: .15 });
  addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); });
  PJ.onLang(() => { /* las etiquetas de textura se mantienen en el idioma de carga */ });
  let vis = true; new IntersectionObserver(es => { vis = es[0].isIntersecting; rack.setActive(vis); }).observe(cv);
  const t0 = performance.now();
  const labSw = $('#labSw'), labGl = $('#labGl');
  gsap.ticker.add(() => { rack.render((performance.now() - t0) / 1000); const r = cv.getBoundingClientRect(); if (r.bottom < 0) return;
    [['sw', labSw, 16], ['gl', labGl, -46]].forEach(([id, el, dy]) => { const [x, y] = rack.projectNode(id, r.width, r.height); el.style.transform = `translate(${(x - el.offsetWidth / 2).toFixed(1)}px,${(y + dy).toFixed(1)}px)`; }); });
  ScrollTrigger.create({ trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => { rack.sp = s.progress; } });
} else { cv.style.display = 'none'; }
}

/* ---------- entrada ---------- */
const nameLines = $$('.hero-name .ln');
const split = new SplitText(nameLines, { type: 'chars', charsClass: 'ch' });
if (!reduce) { gsap.set(split.chars, { yPercent: 115, rotation: 7 }); gsap.set(['.hero .kick', '.hero-role', '.hero-lead', '.seek', '.hero-cta > *', '.hero-hud > div'], { opacity: 0, y: 18 }); }
await PJ.reveal();
if (!reduce) {
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .to(split.chars, { yPercent: 0, rotation: 0, duration: 1.1, stagger: .045 }, 0)
    .to(['.hero .kick', '.hero-role', '.hero-lead', '.seek', '.hero-cta > *'], { opacity: 1, y: 0, duration: .8, stagger: .08 }, .35)
    .to('.hero-hud > div', { opacity: 1, y: 0, duration: .7, stagger: .08 }, .8);
} 
await new Promise(r => setTimeout(r, 40));
await initRack();
if (rack) { if (!reduce) rack.intro(gsap); else rack.ready = true; }

// al pasar el cursor, las letras de "Prada" se iluminan una a una (CSS) y reaccionan con un salto
if (!reduce) split.chars.forEach(c => c.addEventListener('pointerenter', () => gsap.fromTo(c, { yPercent: 0 }, { yPercent: -6, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' })));

/* ---------- marquee del stack ---------- */
const STACK = [['React', 'react'], ['Next.js', 'nextdotjs'], ['Node.js', 'nodedotjs'], ['TypeScript', 'typescript'], ['PostgreSQL', 'postgresql'], ['Docker', 'docker'], ['Nginx', 'nginx'], ['VMware', 'vmware'], ['Proxmox', 'proxmox'], ['Veeam', 'veeam'], ['Linux', 'linux'], ['Python', 'python'], ['GitHub', 'github'], ['n8n', 'n8n'], ['Ollama', 'ollama'], ['Claude', 'claude'], ['MCP', 'modelcontextprotocol'], ['Supabase', 'supabase'], ['Cloudflare', 'cloudflare'], ['Fastify', 'fastify']];
const set = `<div class="stack-set">${STACK.map(([n, f]) => `<span><img src="media/logos/${f}.svg" alt="" loading="lazy">${n}</span>`).join('')}</div>`;
const row = $('#stackRow'); row.innerHTML = set + set;
if (!reduce) {
  const tw = gsap.to(row, { xPercent: -50, duration: 50, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ trigger: '.stackbar', start: 'top bottom', end: 'bottom top', onUpdate: s => { const d = s.direction; gsap.to(tw, { timeScale: d * (1 + Math.min(10, Math.abs(s.getVelocity()) / 300)), duration: .25, overwrite: true, onComplete: () => gsap.to(tw, { timeScale: d, duration: 1.2 }) }); } });
}

/* ---------- bahías: vídeo al pasar el cursor ---------- */
$$('.bay video[data-hover-src]').forEach(v => { const bay = v.closest('.bay');
  bay.addEventListener('pointerenter', () => { if (!v.src) v.src = v.dataset.hoverSrc; v.play().catch(() => {}); }); bay.addEventListener('pointerleave', () => v.pause()); });

/* ---------- títulos y revelado ---------- */
if (!reduce) {
  $$('.sec-h h2, .contact-hero h2').forEach(h => { const s = new SplitText(h, { type: 'words', mask: 'words' });
    gsap.from(s.words, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: .06, scrollTrigger: { trigger: h, start: 'top 88%' } }); });
  $$('[data-rev]').forEach(el => gsap.from(el.querySelectorAll(':scope > :not(h2)'), { y: 34, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  gsap.set('.bay', { y: 60, opacity: 0 });
  ScrollTrigger.create({ trigger: '.bays', start: 'top 95%', once: true, onEnter: () => gsap.to('.bay', { y: 0, opacity: 1, duration: .9, stagger: .1, ease: 'power3.out', overwrite: true, onComplete() { gsap.set('.bay', { clearProps: 'transform,opacity' }); } }) });
  setTimeout(() => $$('.bay').forEach(b => { if (+getComputedStyle(b).opacity < 1 && !gsap.isTweening(b)) gsap.to(b, { y: 0, opacity: 1, duration: .6, clearProps: 'transform,opacity' }); }), 9000);
}

/* ---------- carrusel de proyectos ---------- */
{
  const tr = $('#carTrack'), cards = $$('.pc', tr), bar = $('#carBar'), nEl = $('#carN'), prev = $('#carPrev'), next = $('#carNext');
  $('#carT').textContent = String(cards.length).padStart(2, '0');
  const step = () => cards[0].offsetWidth + parseFloat(getComputedStyle(tr).columnGap || 20);
  let idx = 0;
  const update = () => {
    const max = tr.scrollWidth - tr.clientWidth, p = max > 0 ? tr.scrollLeft / max : 1;
    idx = max > 4 && tr.scrollLeft > max - 4 ? cards.length - 1 : Math.min(cards.length - 1, Math.round(tr.scrollLeft / step()));
    bar.style.transform = `scaleX(${Math.max(.08, (idx + 1) / cards.length * (1 - p) + p)})`; nEl.textContent = String(idx + 1).padStart(2, '0');
    prev.disabled = tr.scrollLeft < 4; next.disabled = tr.scrollLeft > max - 4;
    const tl = tr.getBoundingClientRect().left, w = tr.clientWidth;
    cards.forEach(c => { const r = c.getBoundingClientRect(); c.classList.toggle('in', r.left > tl - 40 && r.right < tl + w + 40); });
  };
  tr.addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
  const go = d => tr.scrollBy({ left: d * step(), behavior: reduce ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  // arrastrar con el ratón (los toques usan el scroll nativo)
  let down = false, sx = 0, sl = 0, moved = 0;
  tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = tr.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 5) { tr.classList.add('drag'); tr.scrollLeft = sl - dx; } });
  addEventListener('pointerup', () => { if (!down) return; down = false; tr.classList.remove('drag'); });
  tr.addEventListener('click', e => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  // la rueda vertical sobre el carrusel sigue haciendo scroll de página; con shift/trackpad horizontal mueve las tarjetas
  tr.addEventListener('dragstart', e => e.preventDefault());
  // video al pasar el cursor
  cards.forEach(c => { const v = $('video', c); if (!v) return;
    c.addEventListener('pointerenter', () => { if (!v.src) v.src = v.dataset.vs; v.play().then(() => v.classList.add('on')).catch(() => {}); });
    c.addEventListener('pointerleave', () => { v.pause(); v.classList.remove('on'); }); });
  if (!reduce) { gsap.set(tr, { x: 80, opacity: 0 }); ScrollTrigger.create({ trigger: tr, start: 'top 92%', once: true, onEnter: () => gsap.to(tr, { x: 0, opacity: 1, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity' }) }); }
}
PJ.watchVideos();

/* ---------- telemetría ---------- */
$$('.tele b').forEach(b => { const o = { v: 0 }, to = +b.dataset.to, small = $('small', b); const cell = b.parentElement;
  const draw = () => { b.firstChild.nodeType === 3 ? b.firstChild.nodeValue = Math.round(o.v) : null; };
  ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => { gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: draw }); gsap.to(cell, { '--p': 1, duration: 2, ease: 'power2.out' }); } }); });
