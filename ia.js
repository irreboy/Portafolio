import './pagina.js?v=20261209s';
const PJ = window.PJ; const { $, $$, gsap, reduce } = PJ;
const flow = $('#flow'), nodes = $$('.fn'), stgs = $$('.stg'), wrap = $('#flowNodes');
const mobile = () => innerWidth <= 900;
let cur = -1, packet = 0; let P = [];

function drawLine() {
  const svg = $('.flow-line'), r = wrap.getBoundingClientRect(); if (!nodes.length || !r.width) return;
  const pts = nodes.map(n => { const b = n.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]; });
  const y = pts[0][1]; const b = $('#fl0'), l = $('#fl1');
  [b, l].forEach(e => { e.setAttribute('x1', pts[0][0]); e.setAttribute('x2', pts[pts.length - 1][0]); e.setAttribute('y1', y); e.setAttribute('y2', y); });
  svg.dataset.x = JSON.stringify(pts.map(p => p[0])); svg.dataset.y = y; move(Math.max(0, cur));
}
function move(i) {
  const svg = $('.flow-line'), xs = JSON.parse(svg.dataset.x || '[]'); if (!xs.length) return;
  const l = $('#fl1'), pk = $('#fPk'); l.setAttribute('x2', xs[i]); pk.setAttribute('cx', xs[i]); pk.setAttribute('cy', svg.dataset.y);
}
function setStage(i) {
  if (i === cur) return; cur = i;
  nodes.forEach((n, k) => { n.classList.toggle('on', k === i); n.classList.toggle('done', k < i); });
  stgs.forEach((s, k) => s.classList.toggle('on', k === i));
  move(i);
}
function onScroll() {
  if (mobile()) { stgs.forEach(s => s.classList.add('on')); return; }
  const r = flow.getBoundingClientRect(), total = flow.offsetHeight - innerHeight;
  const p = Math.min(.999, Math.max(0, -r.top / total));
  setStage(Math.floor(p * 5));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { drawLine(); onScroll(); });
nodes.forEach((n, i) => n.addEventListener('click', () => { if (mobile()) return; const total = flow.offsetHeight - innerHeight, top = flow.getBoundingClientRect().top + scrollY; PJ.scrollTo(top + total * ((i + .5) / 5), { immediate: false }); }));
document.fonts && document.fonts.ready.then(() => { drawLine(); onScroll(); });
drawLine(); onScroll();

if (!reduce) {
  gsap.set('.fn', { y: 24, opacity: 0 });
  ScrollTrigger.create({ trigger: '#flow', start: 'top 85%', once: true, onEnter: () => gsap.to('.fn', { y: 0, opacity: 1, stagger: .07, duration: .6, ease: 'power3.out', clearProps: 'opacity,transform' }) });
  gsap.set('.cap, .quote', { y: 50, opacity: 0 });
  ScrollTrigger.batch('.cap, .quote', { start: 'top 92%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, stagger: .08, duration: .8, ease: 'power3.out', clearProps: 'transform,opacity' }) });
}

/* ---------- constelación de agentes (hero) ---------- */
(() => {
  const cv = $('#constel'); if (!cv) return; const ctx = cv.getContext('2d');
  const NAMES = ['Claude', 'Codex', 'MCP', 'Skills', 'Subagentes', 'ESTADO.md', 'Terminal', 'GitHub', 'Ollama', 'Llama 3.3', 'FLUX', 'Tests', 'Evals', 'Prompts', 'OpenRouter', 'Groq', 'CDP', 'n8n'];
  const mob = innerWidth < 900;
  let W = 0, H = 0, N = [], P = [], mx = -999, my = -999;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    N = (mob ? NAMES.filter((_, i) => [0,1,2,3,5,6,7,8,11,12].includes(i)) : NAMES).map((n, i) => { const c = mob ? 4 : 6, rw = i % c, rr = Math.floor(i / c); return { n, x: W * (.17 + rw / (c - 1) * .66 + ((i * 37) % 10 - 5) / 100), y: H * (.16 + rr * .34 + ((i * 53) % 12 - 6) / 100 + (rw % 2) * .08), vx: (Math.random() - .5) * .14, vy: (Math.random() - .5) * .14, r: i < 2 ? 6 : 4 }; }); };
  size(); addEventListener('resize', size);
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }); cv.addEventListener('pointerleave', () => { mx = my = -999; });
  const links = () => { const L = []; N.forEach((a, i) => { N.map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 2).forEach(([j]) => { if (i < j || !L.some(l => l[0] === j && l[1] === i)) L.push([i, j]); }); }); return L; };
  let L = [], vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv);
  let last = 0;
  (function loop(t) { requestAnimationFrame(loop); if (!vis || !W) return; if (!L.length || t - last > 1500) { L = links(); last = t; }
    ctx.clearRect(0, 0, W, H);
    N.forEach(n => { if (!reduce) { n.x += n.vx; n.y += n.vy; } if (n.x < W * .08 || n.x > W * .92) n.vx *= -1; if (n.y < H * .1 || n.y > H * .9) n.vy *= -1;
      const dx = n.x - mx, dy = n.y - my, d = Math.hypot(dx, dy); if (d < 110) { n.x += dx / d * 1.1; n.y += dy / d * 1.1; } });
    ctx.lineWidth = 1; L.forEach(([i, j]) => { const a = N[i], b = N[j], d = Math.hypot(a.x - b.x, a.y - b.y); ctx.strokeStyle = `rgba(125,107,201,${Math.max(0, .5 - d / 520)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
    if (!reduce && Math.random() < .035 && P.length < 8 && L.length) P.push({ l: L[Math.floor(Math.random() * L.length)], k: 0 });
    P = P.filter(p => (p.k += .012) < 1); P.forEach(p => { const a = N[p.l[0]], b = N[p.l[1]]; ctx.fillStyle = `rgba(215,155,227,${1 - p.k})`; ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * p.k, a.y + (b.y - a.y) * p.k, 2.4, 0, 6.3); ctx.fill(); });
    ctx.font = '500 10.5px JetBrains Mono, monospace'; ctx.textAlign = 'center';
    N.forEach((n, i) => { const near = Math.hypot(n.x - mx, n.y - my) < 90; ctx.fillStyle = near ? '#c26fd4' : (i < 2 ? '#ede8f7' : '#7d6bc9'); ctx.beginPath(); ctx.arc(n.x, n.y, n.r + (near ? 2 : 0), 0, 6.3); ctx.fill();
      ctx.fillStyle = near ? '#ede8f7' : 'rgba(154,144,176,.9)'; ctx.fillText(n.n, n.x, n.y - n.r - 8); });
  })(0);
})();

/* ---------- hero: línea de actividad del agente + contadores ---------- */
(() => {
  const el = $('#iaLive'); if (!el) return;
  const L = PJ.lang() === 'en'
    ? ['agent › reading ESTADO.md…', 'agent › plan ready · asking before touching code', 'agent › spawning 2 subagents in parallel', 'agent › running tests · 48 passed', 'you › approved · commit pushed']
    : ['agent › leyendo ESTADO.md…', 'agent › plan listo · consulta antes de tocar código', 'agent › lanzando 2 subagentes en paralelo', 'agent › ejecutando pruebas · 48 pasaron', 'juan › aprobado · commit enviado'];
  let i = 0, run = 0;
  const type = async () => { const id = ++run, t = L[i % L.length]; el.textContent = ''; for (const ch of t) { if (id !== run) return; el.textContent += ch; await PJ.wait(reduce ? 0 : 22); } };
  type(); if (!reduce) setInterval(() => { i++; type(); }, 3600);
  $$('.ia-stats b').forEach(b => { const to = +b.dataset.to; if (reduce) { b.textContent = to; return; } const o = { v: 0 }; gsap.to(o, { v: to, duration: 2, delay: .8, ease: 'power3.out', onUpdate: () => b.textContent = Math.round(o.v) }); });
})();
