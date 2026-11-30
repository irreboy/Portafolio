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
document.addEventListener('pj:gsap', () => {
  let st;
  const build = () => {
    st && st.kill(); gsap.set(track, { x: 0 }); layout();
    if (horiz) {
      const dist = () => track.scrollWidth - innerWidth + 120;
      st = ScrollTrigger.create({ trigger: '.route', pin: '.route-pin', start: 'top top', end: () => '+=' + dist(), scrub: .6, invalidateOnRefresh: true,
        onUpdate: self => { gsap.set(track, { x: -dist() * self.progress }); setProgress(self.progress); } });
      stops.forEach(s => gsap.fromTo($('.stop-big', s), { xPercent: 30 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.route', start: 'top top', end: () => '+=' + dist(), scrub: true } }));
    } else {
      st = ScrollTrigger.create({ trigger: track, start: 'top 75%', end: 'bottom 60%', scrub: .5, onUpdate: self => setProgress(self.progress) });
    }
  };
  build();
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 250); });
});
})();
