(() => {
'use strict';
const { $, $$, reduce } = window.PJ;
const track = $('#rTrack'), svg = $('#rSvg'), base = $('#rBase'), draw = $('#rDraw'), orb = $('#rOrb');
const stops = $$('.stop', track), YEARS = ['AIEP', '2025', '2025', '2026', '2026', 'VCAP', '→'];
let len = 0, horiz = false, pts = [];

// Dibuja una onda que pasa por el punto de anclaje de cada parada.
function layout() {
  horiz = innerWidth >= 900 && !reduce;
  document.body.classList.toggle('route-h', horiz);
  const W = track.scrollWidth, H = track.offsetHeight;
  svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  pts = stops.map(s => { const c = $('.stop-card', s), x = s.offsetLeft + s.offsetWidth / 2;
    if (!horiz) return [28, s.offsetTop + 35];
    if (s.classList.contains('next')) return [s.offsetLeft + 10, H / 2];
    return [x, s.classList.contains('up') ? c.offsetTop + c.offsetHeight + 17 : c.offsetTop - 17]; });
  let d;
  if (horiz) {
    let px = 0, py = H / 2; d = `M ${px} ${py}`;
    pts.forEach(([x, y]) => { const mx = (px + x) / 2; d += ` C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`; px = x; py = y; });
  } else {
    d = `M 28 0` + pts.map(([x, y]) => ` L ${x} ${y}`).join('') + ` L 28 ${H}`;
  }
  base.setAttribute('d', d); draw.setAttribute('d', d);
  len = draw.getTotalLength();
  draw.style.strokeDasharray = len; draw.style.strokeDashoffset = len;
  stops.forEach((s, i) => s.style.setProperty('--ax', pts[i][0] + 'px'));
}

function setProgress(p) {
  draw.style.strokeDashoffset = len * (1 - p);
  const pt = draw.getPointAtLength(len * p); orb.setAttribute('cx', pt.x); orb.setAttribute('cy', pt.y);
  let act = -1; stops.forEach((s, i) => { const c = horiz ? pts[i][0] : pts[i][1], here = horiz ? pt.x : pt.y; if (here >= c - 40) act = i; });
  stops.forEach((s, i) => { s.classList.toggle('lit', i <= act); s.classList.toggle('on', i === act); });
  $('#rYear').textContent = YEARS[Math.max(0, act)];
  $('#rBar').style.transform = `scaleX(${p})`;
}

layout(); setProgress(reduce ? 1 : 0);

// Recorrido con position:sticky (sin pin de GSAP): no hay pin-spacer que recalcular,
// así que el scroll nunca salta hacia atrás.
const route = $('.route');
let dist = 0, cur = 0, target = 0, running = false;
function measure() {
  layout();
  if (horiz) { const last = stops[stops.length - 1], pad = Math.min(160, innerWidth * .08);
    const left0 = track.parentElement.getBoundingClientRect().left;
    dist = Math.max(0, left0 + last.offsetLeft + last.offsetWidth + pad - innerWidth); route.style.height = (innerHeight + dist + innerHeight * .25) + 'px'; }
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
  cur += (target - cur) * (reduce ? 1 : .14);
  if (Math.abs(target - cur) < .0005) cur = target;
  if (horiz) track.style.transform = `translate3d(${-dist * cur}px,0,0)`;
  setProgress(cur);
  stops.forEach((s, i) => { const b = $('.stop-big', s); if (b && horiz) b.style.translate = `${(i * .18 - cur * 1.1) * 120}px 0`; });
  if (cur !== target) requestAnimationFrame(tick); else running = false;
}
addEventListener('scroll', onScroll, { passive: true });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 200); });
addEventListener('load', measure);
document.fonts && document.fonts.ready.then(measure);
measure();
})();
