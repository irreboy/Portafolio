import './pagina.js?v=20261209l';
const PJ = window.PJ; const { $, $$, reduce, gsap, hover } = PJ;

/* ---------- certificaciones: lightbox + inclinación holográfica ---------- */
$$('.cert-card[data-zoomimg]').forEach(cc => {
  cc.addEventListener('click', () => { const i = new Image(); i.src = cc.dataset.zoomimg; i.alt = $('img', cc).alt; i.draggable = false; PJ.openLB(i); });
  cc.addEventListener('contextmenu', e => e.preventDefault());
  if (hover && !reduce) {
    cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      gsap.to(cc, { rotateY: (x - .5) * 10, rotateX: (.5 - y) * 8, scale: 1.015, transformPerspective: 1200, duration: .4, overwrite: 'auto' });
      cc.style.setProperty('--mx', x * 100 + '%'); cc.style.setProperty('--my', y * 100 + '%'); cc.style.setProperty('--sx', x * 100 + '%'); });
    cc.addEventListener('pointerleave', () => gsap.to(cc, { rotateY: 0, rotateX: 0, scale: 1, duration: .6, ease: 'power3.out', overwrite: 'auto' }));
  } });
if (!reduce) {
  $$('.cert.big').forEach(c => {
    gsap.set($('.cert-card', c), { y: 70, opacity: 0 }); gsap.set($$('.cert-info > *', c), { y: 30, opacity: 0 });
    ScrollTrigger.create({ trigger: c, start: 'top 85%', once: true, onEnter: () => {
      gsap.to($('.cert-card', c), { y: 0, opacity: 1, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity' });
      gsap.to($$('.cert-info > *', c), { y: 0, opacity: 1, stagger: .08, duration: .7, delay: .15, ease: 'power3.out', clearProps: 'transform,opacity' }); } }); });
}

/* ---------- trayectoria: mapa de metro (líneas DEV · IA · INFRA) ----------
   Sticky + scroll propio (sin pin de GSAP: evita saltos). El "tren" de cada línea avanza con el scroll. */
const NS = 'http://www.w3.org/2000/svg';
const track = $('#rTrack'), svg = $('#rSvg'), route = $('.route');
const stops = $$('.stop', track), YEARS = ['AIEP', '2025', '2025', '2026', '2026', 'VCAP', '→'];
const COL = { dev: '#c26fd4', ia: '#7d6bc9', infra: '#5fc4b0' };
const LANE = { dev: 52, ia: 90, infra: 128 };
const el = (n, a = {}, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
let horiz = false, X0 = 0, X1 = 1, lines = [], sts = [], clipRect = null, heads = [], xs = [], dist = 0, cur = 0, target = 0, running = false;
const yAt = (v, x) => { if (x <= v[0][0]) return v[0][1]; for (let i = 1; i < v.length; i++) if (x <= v[i][0]) { const [ax, ay] = v[i - 1], [bx, by] = v[i]; return bx === ax ? by : ay + (by - ay) * (x - ax) / (bx - ax); } return v[v.length - 1][1]; };

function build() {
  horiz = innerWidth >= 900 && !reduce;
  document.body.classList.toggle('route-h', horiz);
  svg.innerHTML = ''; lines = []; sts = []; heads = [];
  const W = track.scrollWidth, H = track.offsetHeight;
  svg.setAttribute('width', W); svg.setAttribute('height', horiz ? 215 : H); svg.setAttribute('viewBox', `0 0 ${W} ${horiz ? 215 : H}`);
  const defs = el('defs'); const cp = el('clipPath', { id: 'rclip' }, defs); clipRect = el('rect', { x: 0, y: 0, width: 0, height: 400 }, cp);
  const f = el('filter', { id: 'rglow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); el('feGaussianBlur', { stdDeviation: 4, result: 'b' }, f); const mg = el('feMerge', {}, f); el('feMergeNode', { in: 'b' }, mg); el('feMergeNode', { in: 'SourceGraphic' }, mg);
  if (!horiz) {
    xs = stops.map(s => s.offsetTop + 35);
    const g = el('linearGradient', { id: 'rv', x1: 0, y1: 0, x2: 0, y2: 1 }, defs); [[0, COL.dev], [.6, COL.ia], [1, COL.infra]].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g));
    el('path', { d: `M28 0V${H}`, stroke: '#2a1c44', 'stroke-width': 3, 'stroke-dasharray': '2 9', fill: 'none' });
    el('path', { d: `M28 0V${H}`, stroke: 'url(#rv)', 'stroke-width': 4, fill: 'none', filter: 'url(#rglow)', 'clip-path': 'url(#rclip)' });
    clipRect.setAttribute('width', 200);
    heads = [el('circle', { r: 8, cx: 28, cy: 0, fill: '#fff', class: 'head', stroke: COL.dev, 'stroke-width': 4 })];
    X0 = 0; X1 = H; return;
  }
  xs = stops.map(s => s.offsetLeft + s.offsetWidth / 2);
  const [x0, x1, x2, x3, x4, x5, x6] = xs, D = LANE.dev, I = LANE.ia, N = LANE.infra;
  const bi = x3 + (x4 - x3) * .45, bn = x3 + (x4 - x3) * .18;
  const DEF = {
    dev: [[x0 - 150, D], [x6, D]],
    ia: [[bi, D], [bi + (I - D), I], [x6 - 150, I], [x6 - 150 + (I - D), D]],
    infra: [[bn, D], [bn + (N - D), N], [x6 - 230, N], [x6 - 230 + (N - D), D]]
  };
  [['dev', 'DEV', x0 - 150], ['ia', 'IA', bi], ['infra', 'INFRA', bn]].forEach(([k, t, x]) => { const tx = el('text', { x: x + (k === 'dev' ? -4 : 56), y: LANE[k] - 14, class: 'lead-t', fill: COL[k], style: `color:${COL[k]}` }); tx.textContent = t; });
  Object.entries(DEF).forEach(([k, v]) => {
    const d = 'M' + v.map(p => p.join(' ')).join(' L ');
    el('path', { d, stroke: COL[k], class: 'ln-base' });
    el('path', { d, stroke: COL[k], class: 'ln-live', 'clip-path': 'url(#rclip)' });
    lines.push({ k, v, x0: v[0][0], x1: v[v.length - 1][0] });
    heads.push(el('circle', { r: 7, fill: '#fff', stroke: COL[k], 'stroke-width': 4, class: 'head', opacity: 0 }));
  });
  const topCard = 215, ST = [['dev'], ['dev'], ['dev'], ['dev'], ['dev', 'ia', 'infra'], ['infra'], ['dev']];
  xs.forEach((x, i) => { const ls = ST[i], y0 = LANE[ls[0]], y1 = LANE[ls[ls.length - 1]];
    el('line', { x1: x, y1: y1 + 12, x2: x, y2: topCard - 6, class: 'leader' });
    const g = el('g');
    if (ls.length > 1) el('rect', { x: x - 13, y: y0 - 13, width: 26, height: (y1 - y0) + 26, rx: 13, class: 'st', stroke: '#fff' }, g);
    else if (i === 6) el('rect', { x: x - 13, y: LANE.dev - 13, width: 26, height: 26, rx: 13, class: 'st', stroke: '#fff', 'stroke-dasharray': '4 4' }, g);
    else el('circle', { cx: x, cy: y0, r: 11, class: 'st', stroke: COL[ls[0]] }, g);
    sts.push(g); });
  heads.forEach(h => svg.appendChild(h));
  X0 = x0 - 150; X1 = x6;
}

function setProgress(p) {
  const X = X0 + (X1 - X0) * p;
  clipRect.setAttribute(horiz ? 'width' : 'height', Math.max(0, X));
  if (!horiz) heads[0].setAttribute('cy', X);
  else lines.forEach((l, i) => { const h = heads[i], on = X >= l.x0 && X <= l.x1 + 1; h.setAttribute('opacity', on ? 1 : 0); if (on) { h.setAttribute('cx', X); h.setAttribute('cy', yAt(l.v, X)); } });
  let act = -1; xs.forEach((x, i) => { if (X >= (horiz ? x - 6 : x - 40)) act = i; });
  stops.forEach((s, i) => { s.classList.toggle('lit', i <= act); s.classList.toggle('on', i === act); });
  sts.forEach((g, i) => $$('.st', g).forEach(r => r.classList.toggle('lit', i <= act)));
  $('#rYear').textContent = YEARS[Math.max(0, act)]; $('#rBar').style.transform = `scaleX(${p})`;
}

function measure() {
  build();
  if (horiz) { const last = stops[stops.length - 1], pad = Math.min(160, innerWidth * .08), box = track.parentElement.getBoundingClientRect();
    dist = Math.max(0, last.offsetLeft + last.offsetWidth + pad - box.width); route.style.height = (innerHeight + dist + innerHeight * .25) + 'px'; }
  else { dist = 0; route.style.height = ''; track.style.transform = ''; }
  onScroll();
}
function onScroll() {
  const r = route.getBoundingClientRect();
  if (horiz) target = Math.min(1, Math.max(0, -r.top / (dist || 1)));
  else { const t = track.getBoundingClientRect(); target = Math.min(1, Math.max(0, (innerHeight * .7 - t.top) / (t.height || 1))); }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  cur += (target - cur) * (reduce ? 1 : .16); if (Math.abs(target - cur) < .0005) cur = target;
  if (horiz) track.style.transform = `translate3d(${-dist * cur}px,0,0)`;
  setProgress(reduce ? 1 : cur);
  if (cur !== target) requestAnimationFrame(tick); else running = false;
}
addEventListener('scroll', onScroll, { passive: true });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 200); });
document.fonts && document.fonts.ready.then(measure); addEventListener('load', measure);
measure();
