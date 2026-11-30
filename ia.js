(() => {
'use strict';
const { $, $$, reduce, wait } = window.PJ;
let lang = PJ.lang();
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


PJ.onLang(l => { if (l !== lang) { lang = l; agentRun(true); } });
document.addEventListener('pj:gsap', () => {
  gsap.from('.core', { scale: 0, duration: 1.2, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: '#orbit', start: 'top 80%', once: true } });
  gsap.from('.onode', { opacity: 0, scale: .3, duration: .8, stagger: .07, ease: 'back.out(1.8)', scrollTrigger: { trigger: '#orbit', start: 'top 75%', once: true } });
  gsap.from('.agent-term', { x: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.orbit-wrap', start: 'top 80%', once: true } });
  gsap.from('.cap', { y: 50, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.caps', start: 'top 88%', once: true } });
});
$$('.cap').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect();
  c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));
})();
