(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hover = matchMedia('(hover:hover)').matches;
const ES = {}; $$('[data-i18n]').forEach(el => { ES[el.dataset.i18n] = el.textContent; });
let lang = localStorage.getItem('lang') || ((navigator.language || 'es').startsWith('es') ? 'es' : 'en');

/* ---------- panel de estado ---------- */
const SYS = [['Centro de Informes', 'en producción', 'in production', ''], ['Intranet', 'piloto', 'pilot', 'p'], ['Casa a Distancia', 'uso diario', 'daily use', ''],
  ['Clandestina', 'en desarrollo', 'in development', 'p'], ['Hermes · 60 skills', 'activo', 'active', 'd'], ['VMware VCAP', 'certificado', 'certified', 'd']];
const START = new Date('2026-02-01T00:00:00-03:00');
const uptime = () => { const d = Math.floor((Date.now() - START) / 864e5), m = Math.floor(d / 30.4);
  return lang === 'en' ? `${m} months (${d} days)` : `${m} meses (${d} días)`; };
const TERM = { es: [['whoami', 'Juan Prada · Santiago, Chile'], ['cat stack.txt', 'React · Next.js · Node.js · PostgreSQL'], ['cat ia.txt', 'agentes · orquestación · MCP · context eng.']],
  en: [['whoami', 'Juan Prada · Santiago, Chile'], ['cat stack.txt', 'React · Next.js · Node.js · PostgreSQL'], ['cat ai.txt', 'agents · orchestration · MCP · context eng.']] };
let typing = 0;
async function typeTerm(fast) {
  const el = $('#term'), id = ++typing; el.textContent = '';
  for (const [c, o] of TERM[lang]) {
    const cmd = '$ ' + c;
    if (reduce || fast) el.textContent += cmd; else for (const ch of cmd) { if (id !== typing) return; el.textContent += ch; await wait(36); }
    el.textContent += '\n' + o.replace('{up}', uptime()) + '\n'; if (!(reduce || fast)) await wait(260);
  }
}
const wait = ms => new Promise(r => setTimeout(r, ms));
setInterval(() => { $('#reloj').textContent = new Date().toLocaleTimeString('es-CL', { hour12: false }); }, 1000);

/* ---------- idioma ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  const EN = window.I18N_EN || {};
  $$('[data-i18n]').forEach(el => { const v = lang === 'en' ? EN[el.dataset.i18n] : ES[el.dataset.i18n]; if (v) el.textContent = v; });
  $$('#lang span').forEach(s => s.classList.toggle('on', s.dataset.l === lang));
  $('#status').innerHTML = SYS.map(s => `<li><i class="${s[3]}"></i>${s[0]}<em>${lang === 'en' ? s[2] : s[1]}</em></li>`).join('');
  localStorage.setItem('lang', lang);
  movePill();
}
$('#lang').addEventListener('click', () => { lang = lang === 'es' ? 'en' : 'es'; applyLang(); typeTerm(true); agentRun(true); });

/* ---------- navbar: ocultar al bajar, pill activa, menú móvil ---------- */
const nav = $('#nav'), pill = $('.pill'), links = $$('.links a');
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY, h = document.documentElement;
  $('#prog').style.transform = `scaleX(${y / (h.scrollHeight - innerHeight || 1)})`;
  nav.classList.toggle('oculta', y > lastY && y > 400 && $('#menu').hidden);
  lastY = y;
}, { passive: true });
let current = null;
function movePill() {
  const a = links.find(l => l.getAttribute('href') === '#' + current);
  links.forEach(l => l.classList.toggle('act', l === a));
  if (!a) { pill.style.opacity = 0; return; }
  pill.style.opacity = 1; pill.style.left = a.offsetLeft + 'px'; pill.style.width = a.offsetWidth + 'px';
}
const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { current = e.target.id; movePill(); } }), { rootMargin: '-45% 0px -50% 0px' });
['inicio', 'proyectos', 'ia', 'infra', 'trayectoria', 'contacto'].forEach(id => { const s = document.getElementById(id); s && secIO.observe(s); });
const burger = $('#burger'), menu = $('#menu');
const setMenu = open => { menu.hidden = !open; burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : '';
  if (open && window.gsap && !reduce) gsap.from('#menu a', { y: 40, opacity: 0, stagger: .06, duration: .5, ease: 'power3.out' }); };
burger.addEventListener('click', () => setMenu(menu.hidden));
$$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---------- videos: cargar y reproducir al verse ---------- */
const vio = new IntersectionObserver(es => es.forEach(en => { const v = en.target;
  if (en.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); } else v.pause(); }), { threshold: .2 });
$$('.frame video').forEach(v => vio.observe(v));

/* ---------- lightbox (videos y certificado) ---------- */
const lb = $('#lightbox'), lbBody = $('.lb-body', lb);
const openLB = node => { lbBody.innerHTML = ''; lbBody.appendChild(node); lb.hidden = false; document.body.style.overflow = 'hidden'; };
const closeLB = () => { lb.hidden = true; lbBody.innerHTML = ''; document.body.style.overflow = ''; };
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-x')) closeLB(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeLB(); setMenu(false); } });
$$('.zoom').forEach(b => b.addEventListener('click', () => { const s = b.parentElement.querySelector('video');
  const v = document.createElement('video'); Object.assign(v, { src: s.src || s.dataset.src, poster: s.poster, muted: true, loop: true, controls: true, autoplay: true, playsInline: true }); openLB(v); }));
const certImg = () => { const i = new Image(); i.src = 'media/certificado-vcap.jpg'; i.alt = 'Certificado VMware VCAP'; i.draggable = false; i.addEventListener('contextmenu', e => e.preventDefault()); return i; };
$('#certCard').addEventListener('contextmenu', e => e.preventDefault());
$('#certCard').addEventListener('click', () => openLB(certImg()));

/* ---------- certificado: inclinación y brillo holográfico ---------- */
const cc = $('#certCard');
if (hover && !reduce) {
  cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    cc.style.transform = `perspective(1000px) rotateY(${(x - .5) * 14}deg) rotateX(${(.5 - y) * 12}deg) scale(1.02)`;
    cc.style.setProperty('--mx', x * 100 + '%'); cc.style.setProperty('--my', y * 100 + '%'); cc.style.setProperty('--sx', x * 100 + '%'); });
  cc.addEventListener('pointerleave', () => { cc.style.transform = ''; });
  cc.style.transition = 'transform .25s ease-out, box-shadow .4s';
}

/* ---------- tarjetas con foco de luz ---------- */
$$('.cap').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect();
  c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));

/* ---------- contacto ---------- */
const toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1800); };
$$('.copy').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { const t = document.createElement('textarea'); t.value = b.dataset.copy; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
  toast(lang === 'en' ? 'Email copied ✓' : 'Correo copiado ✓');
}));
$('#cform').addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(e.target);
  const asunto = (lang === 'en' ? 'Contact from portfolio — ' : 'Contacto desde portafolio — ') + f.get('n') + (f.get('e') ? ' (' + f.get('e') + ')' : '');
  location.href = `mailto:jdpber@gmail.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(f.get('m'))}`;
  toast(lang === 'en' ? 'Opening your email app…' : 'Abriendo tu correo…');
});


/* ---------- órbita de orquestación ---------- */
const orbitEl = $('#orbit');
let orbitPulse = () => {};
if (orbitEl) {
  const nodes = $$('.onode', orbitEl), cv = $('#beams'), ctx = cv.getContext('2d');
  let W = 0, rot = 0, pulses = [];
  const R = { 1: .28, 2: .46 };
  const place = () => { const r = orbitEl.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; cv.width = W * d; cv.height = W * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  place(); addEventListener('resize', place);
  const pos = n => { const ring = +n.dataset.r, a = (+n.dataset.a + (ring === 1 ? rot : -rot * .6)) * Math.PI / 180, rr = R[ring] * W;
    return [W / 2 + Math.cos(a) * rr, W / 2 + Math.sin(a) * rr]; };
  const KEY = [[/claude/i, 'Claude'], [/codex/i, 'Codex'], [/context|ESTADO|memory|memoria/i, 'ESTADO.md'], [/skill/i, 'Skills'], [/spawn|subag/i, 'Subagentes|Subagents'], [/shell|tool|verify|test/i, 'Terminal'], [/commit/i, 'GitHub'], [/plan/i, 'MCP']];
  orbitPulse = txt => { KEY.forEach(([re, name]) => { if (!re.test(txt)) return; const n = nodes.find(x => new RegExp(name).test(x.textContent)); if (!n) return;
    pulses.push({ n, t: 0 }); n.classList.add('on'); setTimeout(() => n.classList.remove('on'), 1400); }); };
  let vis = false; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(orbitEl);
  let last = performance.now();
  (function loop(now) { requestAnimationFrame(loop); const dt = Math.min(50, now - last); last = now; if (!vis) return;
    if (!reduce) rot += dt * .004;
    ctx.clearRect(0, 0, W, W);
    nodes.forEach((n, i) => { const [x, y] = pos(n); n.style.transform = `translate(calc(${x - W / 2}px - 50%), calc(${y - W / 2}px - 50%))`;
      const g = ctx.createLinearGradient(W / 2, W / 2, x, y); g.addColorStop(0, '#e040fbaa'); g.addColorStop(1, n.classList.contains('m') ? '#ff6ad522' : '#a855f722');
      ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(W / 2, W / 2); ctx.lineTo(x, y); ctx.stroke();
      if (!reduce) { const k = ((now / 1600 + i * .37) % 1); ctx.fillStyle = '#ff6ad5'; ctx.globalAlpha = .9 * (1 - k); ctx.beginPath(); ctx.arc(W / 2 + (x - W / 2) * k, W / 2 + (y - W / 2) * k, 2.2, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; } });
    pulses = pulses.filter(p => (p.t += dt / 700) < 1);
    pulses.forEach(p => { const [x, y] = pos(p.n), k = p.t; ctx.strokeStyle = '#ff6ad5'; ctx.lineWidth = 3; ctx.shadowColor = '#e040fb'; ctx.shadowBlur = 16; ctx.beginPath();
      ctx.moveTo(W / 2 + (x - W / 2) * Math.max(0, k - .35), W / 2 + (y - W / 2) * Math.max(0, k - .35)); ctx.lineTo(W / 2 + (x - W / 2) * k, W / 2 + (y - W / 2) * k); ctx.stroke(); ctx.shadowBlur = 0; });
  })(performance.now());
}

/* ---------- sesión de agentes simulada ---------- */
const AG = {
  es: [
    ['u', 'juan › agrega exportación a Excel del informe mensual'],
    ['h', '◆ context  · carga ESTADO.md + skill del proyecto (2,1k tokens)'],
    ['h', '◆ plan     · 2 decisiones de diseño → consulta antes de tocar código'],
    ['w', '  ? ¿una hoja por sección o una sola?   recomiendo: por sección'],
    ['u', 'juan › por sección'],
    ['s', '⇉ spawn  subagente A [codex]  generador XLSX + tests'],
    ['s', '⇉ spawn  subagente B [claude] endpoint + permisos por rol'],
    ['h', '  … ejecución en paralelo · tool calls: shell, fs, git'],
    ['k', '✓ A  6 tests nuevos en verde'],
    ['k', '✓ B  endpoint protegido · revisado por mí'],
    ['k', '✓ verify  npm test 48 passed · lint ok · sin secretos'],
    ['h', '◆ memory · ESTADO.md actualizado · lección guardada en skill'],
    ['k', '✓ commit  feat: exportación a Excel del informe mensual'],
  ],
  en: [
    ['u', 'juan › add Excel export to the monthly report'],
    ['h', '◆ context  · loads ESTADO.md + project skill (2.1k tokens)'],
    ['h', '◆ plan     · 2 design decisions → asks before touching code'],
    ['w', '  ? one sheet per section or a single one?   suggested: per section'],
    ['u', 'juan › per section'],
    ['s', '⇉ spawn  subagent A [codex]  XLSX generator + tests'],
    ['s', '⇉ spawn  subagent B [claude] endpoint + role permissions'],
    ['h', '  … running in parallel · tool calls: shell, fs, git'],
    ['k', '✓ A  6 new tests passing'],
    ['k', '✓ B  protected endpoint · reviewed by me'],
    ['k', '✓ verify  npm test 48 passed · lint ok · no secrets'],
    ['h', '◆ memory · ESTADO.md updated · lesson saved to skill'],
    ['k', '✓ commit  feat: Excel export for the monthly report'],
  ]
};
let agId = 0, agVisible = false;
async function agentRun(fast) {
  const el = $('#agTerm'), id = ++agId, t0 = Date.now(); el.innerHTML = '';
  const clock = setInterval(() => { if (id !== agId) return clearInterval(clock); const s = Math.floor((Date.now() - t0) / 1000); $('#agStep').textContent = `00:${String(s).padStart(2, '0')}`; }, 500);
  for (const [cls, txt] of AG[lang]) {
    if (id !== agId) return;
    const line = document.createElement('span'); line.className = cls; el.appendChild(line); el.appendChild(document.createTextNode('\n'));
    if (fast || reduce) { line.textContent = txt; continue; }
    if (cls === 'u') { for (const ch of txt) { if (id !== agId) return; line.textContent += ch; await wait(28); } await wait(400); }
    else { line.textContent = txt; orbitPulse(txt); await wait(cls === 'h' && txt.includes('…') ? 1300 : 560); }
  }
  clearInterval(clock);
  if (!fast && !reduce) { await wait(5000); if (id === agId && agVisible) agentRun(); }
}
new IntersectionObserver(es => { agVisible = es[0].isIntersecting; if (agVisible && !$('#agTerm').textContent) agentRun(); }, { threshold: .3 }).observe($('#agTerm'));

/* ---------- red de partículas del hero ---------- */
(() => {
  const cv = $('#net'); if (!cv || reduce) return;
  const ctx = cv.getContext('2d'); let W, H, pts = [], mx = -999, my = -999, vis = true;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(100, W * H / 15000)); pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, c: Math.random() < .5 ? '#e040fb' : '#a855f7' })); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(cv);
  (function loop() { requestAnimationFrame(loop); if (!vis) return; ctx.clearRect(0, 0, W, H);
    for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy); if (d < 150 && d > 0) { p.x += dx / d * 1.3; p.y += dy / d * 1.3; }
      ctx.globalAlpha = .8; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 1.7, 0, 6.3); ctx.fill(); }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) { ctx.globalAlpha = (1 - d / 130) * .32; ctx.strokeStyle = '#c084fc'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
    ctx.globalAlpha = 1; })();
  const glow = $('#glow'); if (hover) addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
})();

applyLang(); typeTerm();

/* ---------- animaciones GSAP ---------- */
addEventListener('load', () => {
  if (!window.gsap || !window.ScrollTrigger || reduce) { return; }
  gsap.registerPlugin(ScrollTrigger);
  $$('#h1 .ln').forEach(l => { const t = l.textContent; l.innerHTML = [...t].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); });
  $$('#h1 .grad .ch').forEach((c, i, a) => c.style.backgroundPosition = `${(i / (a.length - 1)) * 100}% 0`);
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.vcap-chip', { y: -20, opacity: 0, duration: .6 })
    .from('#h1 .ch', { yPercent: 115, rotate: 10, opacity: 0, duration: 1, stagger: .028 }, '-=.3')
    .from('.role,.lead,.hero .cta', { y: 24, opacity: 0, duration: .7, stagger: .1 }, '-=.6')
    .from('.panel', { x: 60, opacity: 0, rotateY: -12, duration: 1 }, '-=.9')
    .from('.nav', { opacity: 0, duration: .6 }, '-=1');
  // scramble del rol
  const role = $('.role'); setTimeout(() => { const txt = role.textContent, g = '01<>/{}[]#$%&'; let f = 0;
    const id = setInterval(() => { f++; role.textContent = [...txt].map((c, i) => i < f / 1.4 ? c : (c === ' ' ? ' ' : g[Math.random() * g.length | 0])).join(''); if (f > txt.length * 1.4) { clearInterval(id); role.textContent = txt; } }, 26); }, 900);
  // encabezados
  $$('.sec-h, .contact-hero').forEach(h => gsap.from(h.children, { y: 40, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%', once: true } }));
  // proyectos: revelado y parallax
  $$('.show').forEach(s => { const f = s.querySelector('.frame'), info = s.querySelector('.info');
    gsap.from(f, { clipPath: 'inset(12% 12% 12% 12% round 24px)', scale: .9, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 80%', once: true } });
    gsap.fromTo(f, { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: .6 } });
    gsap.from(info.children, { x: s.classList.contains('rev2') ? -40 : 40, opacity: 0, stagger: .07, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 72%', once: true } });
    if (hover) { const sh = s.querySelector('.shot');
      sh.addEventListener('pointermove', e => { const r = sh.getBoundingClientRect(); gsap.to(f, { rotateY: ((e.clientX - r.left) / r.width - .5) * 8, rotateX: -((e.clientY - r.top) / r.height - .5) * 8, transformPerspective: 1000, duration: .4 }); });
      sh.addEventListener('pointerleave', () => gsap.to(f, { rotateX: 0, rotateY: 0, duration: .6 })); }
  });
  // certificado: entra girando
  gsap.from('.cert-card', { rotateY: -35, rotateX: 10, y: 80, opacity: 0, duration: 1.4, ease: 'power3.out', transformPerspective: 1200, scrollTrigger: { trigger: '.cert-wrap', start: 'top 78%', once: true } });
  gsap.from('.cert-info > *', { y: 30, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.cert-wrap', start: 'top 70%', once: true } });
  // IA
  gsap.from('.core', { scale: 0, duration: 1.2, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: '#orbit', start: 'top 75%', once: true } });
  gsap.from('.onode', { opacity: 0, scale: .3, duration: .8, stagger: .07, ease: 'back.out(1.8)', scrollTrigger: { trigger: '#orbit', start: 'top 70%', once: true } });
  gsap.from('.agent-term', { x: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.orbit-wrap', start: 'top 75%', once: true } });
  gsap.from('.cap', { y: 50, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.caps', start: 'top 85%', once: true } });
  gsap.from('.quote', { scale: .9, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.quote', start: 'top 88%', once: true } });
  // pila desarmable: se separa con el scroll y resalta la capa actual
  const scene = $('.ex-scene'), layers = $$('.layer'), legend = $$('.ex-legend li');
  if (scene) {
    const st = { gap: 14 };
    gsap.to(st, { gap: innerWidth < 900 ? 44 : 60, ease: 'none', scrollTrigger: { trigger: '#explode', start: 'top 85%', end: 'center 45%', scrub: .8 },
      onUpdate: () => layers.forEach(l => l.style.setProperty('--gap', st.gap + 'px')) });
    gsap.fromTo(scene, { rotateZ: -42 }, { rotateZ: -30, ease: 'none', scrollTrigger: { trigger: '#explode', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    let cur = 0, hold = false;
    const mark = i => { cur = i; layers.forEach((l, k) => l.classList.toggle('on', k === i)); legend.forEach((l, k) => l.classList.toggle('on', k === i)); };
    legend.forEach((li, i) => { li.addEventListener('pointerenter', () => { hold = true; mark(i); }); li.addEventListener('pointerleave', () => hold = false); });
    let exVis = false; new IntersectionObserver(e => exVis = e[0].isIntersecting).observe($('#explode'));
    mark(0); setInterval(() => { if (exVis && !hold) mark((cur + 1) % layers.length); }, 1400);
  }
  // trayectoria: la línea se llena con el scroll
  gsap.to('.tl', { '--p': 1, ease: 'none', scrollTrigger: { trigger: '.tl', start: 'top 70%', end: 'bottom 60%', scrub: .5, onUpdate: s => $('.tl-fill').style.transform = `scaleY(${s.progress})` } });
  $$('.tl-item').forEach((it, i) => gsap.from(it, { x: (i % 2 ? -1 : 1) * 60, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: it, start: 'top 85%', once: true } }));
  gsap.from('.ccard', { opacity: 0, stagger: .08, duration: .7, ease: 'power2.out', scrollTrigger: { trigger: '.contact-grid', start: 'top 95%', once: true } });
  gsap.from('.cform, .cvbox', { opacity: 0, stagger: .12, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: '.contact-split', start: 'top 95%', once: true } });
  // botones magnéticos
  // los videos cambian de alto al cargar: recalcular posiciones de los disparadores
  $$('video').forEach(v => v.addEventListener('loadedmetadata', () => ScrollTrigger.refresh(), { once: true }));
  setTimeout(() => ScrollTrigger.refresh(), 1500);
  if (hover) $$('.btn').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .12, y: (e.clientY - r.top - r.height / 2) * .2, duration: .3 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }));
  });
});
})();
