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
});
})();
