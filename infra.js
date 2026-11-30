(() => {
'use strict';
const { $, $$, reduce, hover } = window.PJ;
const certImg = () => { const i = new Image(); i.src = 'media/certificado-vcap.jpg'; i.alt = 'Certificado VMware VCAP'; i.draggable = false; i.addEventListener('contextmenu', e => e.preventDefault()); return i; };
$('#certCard').addEventListener('click', () => PJ.openLB(certImg()));
$('#certCard').addEventListener('contextmenu', e => e.preventDefault());
/* ---------- certificado: inclinación y brillo holográfico ---------- */
const cc = $('#certCard');
if (hover && !reduce) {
  cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    cc.style.transform = `perspective(1000px) rotateY(${(x - .5) * 14}deg) rotateX(${(.5 - y) * 12}deg) scale(1.02)`;
    cc.style.setProperty('--mx', x * 100 + '%'); cc.style.setProperty('--my', y * 100 + '%'); cc.style.setProperty('--sx', x * 100 + '%'); });
  cc.addEventListener('pointerleave', () => { cc.style.transform = ''; });
  cc.style.transition = 'transform .25s ease-out, box-shadow .4s';
}

document.addEventListener('pj:gsap', () => {
  gsap.from('.cert-card', { rotateY: -35, rotateX: 10, y: 80, opacity: 0, duration: 1.4, ease: 'power3.out', transformPerspective: 1200, scrollTrigger: { trigger: '.cert-wrap', start: 'top 85%', once: true } });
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
