import './core.js?v=20261209s';
import { createDatacenter } from './rack.js?v=20261209s';
import TERM from './infra-term.js?v=20261209s';
const PJ = window.PJ; const { $, $$, gsap, ScrollTrigger, reduce, hover } = PJ;
const mobile = matchMedia('(max-width:900px)').matches;

/* ---------- entrada ---------- */
const h1 = $('.pg-hero h1'); const sp = new SplitText(h1, { type: 'chars', charsClass: 'ch' });
if (!reduce) { gsap.set(sp.chars, { yPercent: 110, rotation: 6 }); gsap.set(['.pg-hero .kick', '.pg-hero .sub', '.pg-hero .count'], { opacity: 0, y: 20 }); }
await PJ.reveal();
if (!reduce) {
  gsap.timeline({ defaults: { ease: 'power4.out' } }).to(sp.chars, { yPercent: 0, rotation: 0, duration: 1.1, stagger: .04 }, 0).to(['.pg-hero .kick', '.pg-hero .sub', '.pg-hero .count'], { opacity: 1, y: 0, duration: .8, stagger: .1 }, .3);
  gsap.to('.pg-hero h1', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.pg-hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('.cert-card', { y: 60, opacity: 0, scale: .96, duration: 1.1, ease: 'power3.out', stagger: .15, clearProps: 'transform', scrollTrigger: { trigger: '.certs', start: 'top 85%' } });
  $$('.cert').forEach(c => gsap.from($$('.cert-info > *', c), { y: 30, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 75%' } }));
  gsap.from('.dc-head > *', { y: 40, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '.dc-head', start: 'top 80%' } });
}

/* ---------- certificados: inclinación y brillo holográfico ---------- */
const certImg = () => { const i = new Image(); i.src = 'media/certificado-vcap.jpg'; i.alt = 'Certificado VMware VCAP'; i.draggable = false; i.addEventListener('contextmenu', e => e.preventDefault()); return i; };
$('#certCard').addEventListener('click', () => PJ.openLB(certImg()));
$$('.cert-card').forEach(cc => { cc.addEventListener('contextmenu', e => e.preventDefault());
  if (hover && !reduce) {
    cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      gsap.to(cc, { rotateY: (x - .5) * 10, rotateX: (.5 - y) * 8, scale: 1.015, transformPerspective: 1200, duration: .4, ease: 'power2.out', overwrite: 'auto' });
      cc.style.setProperty('--mx', x * 100 + '%'); cc.style.setProperty('--my', y * 100 + '%'); cc.style.setProperty('--sx', x * 100 + '%'); });
    cc.addEventListener('pointerleave', () => gsap.to(cc, { rotateY: 0, rotateX: 0, scale: 1, duration: .6, ease: 'power3.out', overwrite: 'auto' }));
  } });

/* ---------- del commit al datacenter ---------- */
const NODES = [
  ['dev', null, { es: 'Código', en: 'Code' }, 'git · tests', -1.35], ['git', 'github', { es: 'GitHub', en: 'GitHub' }, 'repo', -.95], ['img', 'docker', { es: 'Docker', en: 'Docker' }, 'image', -.75],
  ['rack', 'vmware', { es: 'vCenter · clúster', en: 'vCenter · cluster' }, 'esxi-01..03', -1.75], ['users', null, { es: 'Usuarios', en: 'Users' }, 'https · tls', -1.05],
  ['veeam', 'veeam', { es: 'Veeam', en: 'Veeam' }, 'backup repo', -.9], ['rep', null, { es: 'Réplica local', en: 'Local replica' }, ':8086 · aislada', -.7]];
const stage = $('#dcStage'), cv = $('#dcCanvas'), labs = $('#dcLabels');
labs.innerHTML = NODES.map(([id, logo, t, em]) => `<div class="dc-lab mono" data-id="${id}">${logo ? `<img src="media/logos/${logo}.svg" alt="">` : ''}<span class="es">${t.es}</span><span class="en">${t.en}</span><em>${em}</em></div>`).join('');
const labEls = Object.fromEntries($$('.dc-lab', labs).map(l => [l.dataset.id, l]));
const ACT = [['dev'], ['dev', 'git', 'img'], ['img', 'rack'], ['rack'], ['rack', 'users'], ['rack', 'veeam'], ['veeam', 'rep']];

let dc = null;
try { await document.fonts.load('700 40px Archivo'); await document.fonts.load('500 20px "JetBrains Mono"'); dc = createDatacenter(cv, { bloom: !mobile, mobile }); } catch (e) { console.warn('[dc] sin WebGL', e); }
if (dc) {
  const size = () => { const r = stage.getBoundingClientRect(); dc.resize(r.width, r.height); }; size(); addEventListener('resize', size);
  if (hover) stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); dc.setPointer((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5); });
  let vis = false; new IntersectionObserver(es => { vis = es[0].isIntersecting; dc.setActive(vis); }, { threshold: .05 }).observe(stage);
  const t0 = performance.now();
  gsap.ticker.add(() => { if (!vis) return; dc.render((performance.now() - t0) / 1000);
    const w = stage.clientWidth, h = stage.clientHeight;
    NODES.forEach(([id, , , , dy]) => { const [x, y] = dc.project(id, w, h, dy); const el = labEls[id]; el.style.transform = `translate(${(x - el.offsetWidth / 2).toFixed(1)}px,${y.toFixed(1)}px)`; el.style.visibility = (x < -60 || x > w + 60) ? 'hidden' : 'visible'; }); });
} else { cv.style.display = 'none'; labs.style.display = 'none'; }

const dsteps = $$('.dstep');
dsteps.forEach((s, i) => { const pre = document.createElement('pre'); pre.className = 'dmini mono'; pre.textContent = (TERM[i] || []).join('\n'); s.appendChild(pre); });
let curStep = -1, typingId = 0;
async function typeTerm(i) {
  const pre = $('#dcTerm'), id = ++typingId; pre.textContent = '';
  for (const line of (TERM[i] || [])) {
    if (id !== typingId) return;
    if (reduce || !line.startsWith('$')) { pre.textContent += line + '\n'; await PJ.wait(reduce ? 0 : 160); continue; }
    for (const ch of line) { if (id !== typingId) return; pre.textContent += ch; await PJ.wait(18); }
    pre.textContent += '\n'; await PJ.wait(220);
  }
}
function setStep(i) {
  if (i === curStep) return; curStep = i;
  dsteps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i); });
  dc && dc.setStep(i);
  Object.entries(labEls).forEach(([id, el]) => el.classList.toggle('on', ACT[i].includes(id)));
  $('#dcStep').textContent = `${String(i + 1).padStart(2, '0')}/07`; typeTerm(i);
}
const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.s); }), { rootMargin: mobile ? '-60% 0px -30% 0px' : '-45% 0px -45% 0px' });
dsteps.forEach(s => sio.observe(s)); setStep(0);
if (location.hash === '#deploy') setTimeout(() => PJ.scrollTo($('#deploy'), { offset: -60, immediate: true }), 700);
