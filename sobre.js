(() => {
const { $, $$ } = window.PJ;
document.addEventListener('pj:gsap', () => {
  // trayectoria: la línea se llena con el scroll
  gsap.to('.tl', { '--p': 1, ease: 'none', scrollTrigger: { trigger: '.tl', start: 'top 70%', end: 'bottom 60%', scrub: .5, onUpdate: s => $('.tl-fill').style.transform = `scaleY(${s.progress})` } });
  $$('.tl-item').forEach((it, i) => gsap.from(it, { x: (i % 2 ? -1 : 1) * 60, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: it, start: 'top 85%', once: true } }));
});
})();
