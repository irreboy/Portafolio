import './core.js?v=20261209l';
const PJ = window.PJ; const { $, $$, gsap, ScrollTrigger, reduce, hover } = PJ;
const mobile = matchMedia('(max-width:900px)').matches;

/* ---------- entrada de la página ---------- */
const h1 = $('.pg-hero h1');
const sp = new SplitText(h1, { type: 'chars', charsClass: 'ch' });
if (!reduce) { gsap.set(sp.chars, { yPercent: 110, rotation: 6 }); gsap.set(['.pg-hero .kick', '.pg-hero .sub', '.pg-hero .count'], { opacity: 0, y: 20 }); }
await PJ.reveal();
if (!reduce) {
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .to(sp.chars, { yPercent: 0, rotation: 0, duration: 1.1, stagger: .05 }, 0)
    .to(['.pg-hero .kick', '.pg-hero .sub', '.pg-hero .count'], { opacity: 1, y: 0, duration: .8, stagger: .1 }, .3);
  // al hacer scroll, el título sube más lento que el resto
  gsap.to('.pg-hero h1', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.pg-hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.pg-hero .count b', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.pg-hero', start: 'top top', end: 'bottom top', scrub: true } });
}

/* ---------- dossiers ---------- */
$$('.dossier:not(.tools)').forEach(d => {
  // escritorio: el título y la descripción quedan fijos; lo que se desvanece al avanzar son las imágenes
  if (innerWidth > 900) { const head = $('.dos-head', d), info = $('.dos-info', d); if (head && info) info.prepend(head);
    $$('.dos-media > *', d).forEach(ch => { const w = document.createElement('div'); w.className = 'fade-w'; ch.replaceWith(w); w.appendChild(ch);
      if (!reduce) gsap.to(w, { opacity: 0, y: -50, ease: 'none', scrollTrigger: { trigger: w, start: 'top 26%', end: 'bottom 14%', scrub: true } }); }); }
  const num = $('.dos-num', d), title = $('.dos-title', d), main = $('.mainframe', d), gal = $('.gallery', d);
  if (!reduce) {
    // número gigante con paralaje y trazo que se "enciende"
    gsap.fromTo(num, { yPercent: 25, opacity: .15 }, { yPercent: -20, opacity: 1, ease: 'none', scrollTrigger: { trigger: d, start: 'top bottom', end: 'top 20%', scrub: true } });
    gsap.from(title, { clipPath: 'inset(0 0 100% 0)', y: 70, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: d, start: 'top 72%' } });
    gsap.from($$('.dos-head .tags > *', d), { y: 20, opacity: 0, stagger: .08, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: d, start: 'top 72%' } });
    gsap.from($$('.dos-info > *', d), { y: 36, opacity: 0, stagger: .09, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: d, start: 'top 62%' } });
    // el marco principal entra con clip y escala con el scroll
    gsap.from(main, { clipPath: 'inset(8% 8% 8% 8%)', opacity: 0, scale: .94, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: main, start: 'top 85%' } });
    gsap.from($$('figure', gal), { x: 80, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: gal, start: 'top 90%' } });
    gsap.from($$('.mod', d), { y: 40, opacity: 0, stagger: .07, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: $('.mods', d), start: 'top 88%' } });
    // inclinación 3D del marco con el cursor
    if (hover && !mobile) {
      main.addEventListener('pointermove', e => { const r = main.getBoundingClientRect(); gsap.to(main, { rotateY: ((e.clientX - r.left) / r.width - .5) * 7, rotateX: -((e.clientY - r.top) / r.height - .5) * 7, transformPerspective: 1100, duration: .5, overwrite: 'auto' }); });
      main.addEventListener('pointerleave', () => gsap.to(main, { rotateX: 0, rotateY: 0, duration: .7, ease: 'power3.out', overwrite: 'auto' }));
    }
  }
  { const figs = $$('figure', gal), ctl = document.createElement('div'); ctl.className = 'gal-ctl mono';
    ctl.innerHTML = '<span class="gn"></span><span class="gbar"><i></i></span><button type="button" aria-label="Anterior">←</button><button type="button" aria-label="Siguiente">→</button>'; gal.after(ctl);
    const [pv, nx] = $$('button', ctl), gn = $('.gn', ctl), gb = $('i', ctl), step = () => figs[0].offsetWidth + 16;
    const upd = () => { const max = gal.scrollWidth - gal.clientWidth, i = Math.min(figs.length, Math.round(gal.scrollLeft / step()) + 1); gn.textContent = String(max > 4 && gal.scrollLeft > max - 4 ? figs.length : i).padStart(2, '0') + '/' + String(figs.length).padStart(2, '0');
      gb.style.transform = `scaleX(${max > 0 ? .12 + .88 * gal.scrollLeft / max : 1})`; pv.disabled = gal.scrollLeft < 4; nx.disabled = gal.scrollLeft > max - 4; };
    gal.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); setTimeout(upd, 800);
    pv.addEventListener('click', () => gal.scrollBy({ left: -step(), behavior: 'smooth' })); nx.addEventListener('click', () => gal.scrollBy({ left: step(), behavior: 'smooth' })); }
  // galería arrastrable con inercia (desktop); en táctil se desliza nativo
  if (hover) { let dn = false, sx = 0, sl = 0, mv = 0; gal.style.scrollSnapType = 'none';
    gal.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; dn = true; mv = 0; sx = e.clientX; sl = gal.scrollLeft; });
    addEventListener('pointermove', e => { if (!dn) return; const dx = e.clientX - sx; mv = Math.max(mv, Math.abs(dx)); if (mv > 4) { gal.classList.add('drag'); gal.scrollLeft = sl - dx; } });
    addEventListener('pointerup', () => { dn = false; gal.classList.remove('drag'); });
    gal.addEventListener('click', e => { if (mv > 4) { e.stopPropagation(); e.preventDefault(); mv = 0; } }, true); }
});
if (!reduce) {
  const tools = $('.tools');
  if (tools) { gsap.from($$('.tools-head > *', tools), { y: 40, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: tools, start: 'top 75%' } });
    gsap.from($$('.mod', tools), { y: 40, opacity: 0, stagger: .07, duration: .7, scrollTrigger: { trigger: $('.mods', tools), start: 'top 88%' } }); }
}
PJ.bindZoom(); PJ.bindFigures(); PJ.watchVideos();

/* ---------- riel de proyectos ---------- */
const links = $$('#rail a');
$$('.dossier').forEach(d => ScrollTrigger.create({ trigger: d, start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive && links.forEach(a => a.classList.toggle('on', a.dataset.id === d.id)) }));
links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $(a.getAttribute('href')); PJ.scrollTo(t, { offset: -40 }); history.replaceState(null, '', a.getAttribute('href')); }));

// llegada con ancla (#casa, #clandestina…)
if (location.hash) { const t = $(location.hash); if (t) setTimeout(() => { ScrollTrigger.refresh(); PJ.scrollTo(t, { offset: -40, immediate: true }); }, 700); }
import './deck.js?v=20261209l';
