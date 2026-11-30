(() => {
'use strict';
const { $, $$, reduce, hover } = window.PJ;
const certImg = () => { const i = new Image(); i.src = 'media/certificado-vcap.jpg'; i.alt = 'Certificado VMware VCAP'; i.draggable = false; i.addEventListener('contextmenu', e => e.preventDefault()); return i; };
$('#certCard').addEventListener('click', () => PJ.openLB(certImg()));
$('#certCard').addEventListener('contextmenu', e => e.preventDefault());
/* ---------- certificado: inclinación y brillo holográfico ---------- */
const cc = $('#certCard');
if (hover && !reduce) {
  // inclinación con GSAP (no con style.transform + transition CSS, que pelean con la animación de entrada y deforman la tarjeta)
  cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (window.gsap) gsap.to(cc, { rotateY: (x - .5) * 10, rotateX: (.5 - y) * 8, scale: 1.015, transformPerspective: 1200, duration: .4, ease: 'power2.out', overwrite: 'auto' });
    cc.style.setProperty('--mx', x * 100 + '%'); cc.style.setProperty('--my', y * 100 + '%'); cc.style.setProperty('--sx', x * 100 + '%'); });
  cc.addEventListener('pointerleave', () => { if (window.gsap) gsap.to(cc, { rotateY: 0, rotateX: 0, scale: 1, duration: .6, ease: 'power3.out', overwrite: 'auto' }); });
}

document.addEventListener('pj:gsap', () => {
  gsap.from('.cert-card', { y: 60, opacity: 0, scale: .96, duration: 1.1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.cert-wrap', start: 'top 85%', once: true } });
  gsap.from('.cert-info > *', { y: 30, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.cert-wrap', start: 'top 80%', once: true } });
});

/* ---------- del commit al datacenter ---------- */
const TERM = [["$ git commit -m \"feat: exportación de informes\"", "$ npm test", "  ✓ 400+ pruebas en verde", "$ npm run test:migrations", "  ✓ base temporal creada y migrada"], ["$ docker build -t informes:1.8 .", "  ✓ imagen lista · 182 MB", "$ cat compose.production.yml", "  services: app · db · volumes"], ["vcenter › cluster › esxi-02", "  vm: app-informes · Ubuntu 22.04", "  4 vCPU · 8 GB · 60 GB", "$ ssh -t deploy@vm  (vía VPN)"], ["$ docker compose -f compose.production.yml up -d", "  ✓ db   healthy", "  ✓ app  started", "$ npm run migrate", "  ✓ 2 migraciones aplicadas"], ["nginx › https://informes.empresa.cl", "  TLS ✓  · HSTS ✓", "$ curl -I https://informes…/health", "  HTTP/2 200"], ["veeam › job: app-informes", "  ✓ backup incremental · 3 min", "$ pg_dump -Fc informes > informes.dump", "  ✓ dump verificado"], ["$ pg_restore -d replica informes.dump", "  ✓ réplica aislada en :8086", "  correo saliente: desactivado", "  → listo para validar el cambio"]];
const ACT = [
  { n: ['n-dev'], l: [] },
  { n: ['n-dev', 'n-git', 'n-img'], l: ['lk0', 'lk1'] },
  { n: ['n-img', 'n-rack', 'h2', 'n-vm'], l: ['lk2'] },
  { n: ['n-vm', 'c-app', 'c-db', 'h2', 'n-rack'], l: ['lk2'] },
  { n: ['n-vm', 'c-nginx', 'c-app', 'n-users', 'h2', 'n-rack'], l: ['lk3'] },
  { n: ['n-vm', 'c-db', 'n-veeam', 'h2', 'n-rack'], l: ['lk4'] },
  { n: ['n-veeam', 'n-rep'], l: ['lk5'] }];
const dsteps = $$('.dstep'), scene = $('#dcScene'), stage = $('#dcStage');
// en móvil cada paso muestra su propio log (la escena no se lee a ese tamaño)
dsteps.forEach((s, i) => { const pre = document.createElement('pre'); pre.className = 'dmini mono'; pre.textContent = TERM[i].join('\n'); s.appendChild(pre); });
let curStep = -1, typingId = 0, activeLinks = [];
async function typeTerm(i) {
  const pre = $('#dcTerm'), id = ++typingId; pre.textContent = '';
  for (const line of TERM[i]) {
    if (id !== typingId) return;
    if (reduce || !line.startsWith('$')) { pre.textContent += line + '\n'; await PJ.wait(reduce ? 0 : 160); continue; }
    for (const ch of line) { if (id !== typingId) return; pre.textContent += ch; await PJ.wait(18); }
    pre.textContent += '\n'; await PJ.wait(220);
  }
}
function setStep(i) {
  if (i === curStep) return; curStep = i;
  dsteps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i); });
  const on = new Set(ACT[i].n), ln = new Set(ACT[i].l);
  $$('.dn, .rack, .host, .vm-app, .ctr', scene).forEach(el => el.classList.toggle('on', on.has(el.id)));
  $$('.lk', scene).forEach(p => p.classList.toggle('on', ln.has(p.id)));
  activeLinks = [...ln].map(id => document.getElementById(id));
  stage.dataset.step = i; $('#dcStep').textContent = `${String(i + 1).padStart(2, '0')}/07`;
  typeTerm(i);
}
// escalar la escena al ancho disponible
function fit() { const w = stage.clientWidth; scene.style.transform = `scale(${Math.min(1, w / 1000)})`; scene.parentElement.style.setProperty('--sh', 640 * Math.min(1, w / 1000) + 'px'); }
fit(); addEventListener('resize', fit);
// paso activo = el que cruza el centro de la pantalla
const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.s); }), { rootMargin: '-45% 0px -45% 0px' });
dsteps.forEach(s => sio.observe(s));
setStep(0);
// paquetes de datos viajando por los enlaces activos
const svg = $('.dc-links', scene), NS = 'http://www.w3.org/2000/svg', dots = [];
for (let k = 0; k < 3; k++) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 6); c.setAttribute('class', 'pkt'); svg.appendChild(c); dots.push(c); }
let vis = false; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(stage);
(function loop(t) { requestAnimationFrame(loop); if (!vis || reduce) return;
  dots.forEach((d, k) => { const p = activeLinks[k % Math.max(1, activeLinks.length)];
    if (!p) { d.style.opacity = 0; return; }
    const L = p.getTotalLength(), f = ((t / 1400) + k / 3) % 1, pt = p.getPointAtLength(L * f);
    d.setAttribute('cx', pt.x); d.setAttribute('cy', pt.y); d.style.opacity = Math.sin(f * Math.PI); });
})(0);
})();
