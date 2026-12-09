/* pagina.js — comportamiento común de las páginas interiores (IA, Sobre mí, Juegos, casos de estudio). */
import './core.js?v=20261209s';
const PJ = window.PJ; const { $, $$, gsap, ScrollTrigger, reduce, hover } = PJ;
const mobile = matchMedia('(max-width:900px)').matches;

// título principal letra por letra
const h1 = $('.page-hero h1, .case-hero h1, .about h1, .games-hero h1');
let sp = null;
const intro = $$('.intro > :not(h1), .about .lead, .about p, .about .cta, .games-avatar');
if (h1 && !reduce) { sp = new SplitText(h1, { type: 'words,chars', wordsClass: 'wd', charsClass: 'ch' }); gsap.set(sp.chars, { yPercent: 110, rotation: 6 }); gsap.set(intro, { opacity: 0, y: 20 }); }
await PJ.reveal();
if (!reduce && sp) {
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .to(sp.chars, { yPercent: 0, rotation: 0, duration: 1.1, stagger: .035 }, 0)
    .to(intro, { opacity: 1, y: 0, duration: .8, stagger: .08 }, .3);
  gsap.to(h1, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: h1, start: 'top 20%', end: 'bottom top', scrub: true } });
}

// revelado robusto: IntersectionObserver (no depende de posiciones calculadas por ScrollTrigger)
const rv = (els, from, to = {}, trig) => { els = [...els]; if (!els.length) return; gsap.set(els, from);
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const grp = els.filter(x => x === e.target || (trig && trig.contains(x))); 
    gsap.to(grp.length ? grp : e.target, { x: 0, y: 0, opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: .8, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity,clipPath', ...to }); els.forEach(x => grp.includes(x) && io.unobserve(x)); }), { rootMargin: '0px 0px -8% 0px' });
  (trig ? [trig] : els).forEach(t => io.observe(t)); };
if (!reduce) {
  $$('[data-rev]').forEach(el => rv(el.classList.contains('case-sec') ? [...el.children] : [el], { y: 40, opacity: 0 }, {}, el.classList.contains('case-sec') ? el : null));
  $$('.show .frame').forEach(f => { rv([f], { opacity: 0, scale: .95, clipPath: 'inset(8% 8% 8% 8%)' }, { duration: 1.1, ease: 'power4.out' });
    if (hover && !mobile) { f.addEventListener('pointermove', e => { const r = f.getBoundingClientRect(); gsap.to(f, { rotateY: ((e.clientX - r.left) / r.width - .5) * 6, rotateX: -((e.clientY - r.top) / r.height - .5) * 6, transformPerspective: 1100, duration: .5, overwrite: 'auto' }); });
      f.addEventListener('pointerleave', () => gsap.to(f, { rotateX: 0, rotateY: 0, duration: .7, ease: 'power3.out', overwrite: 'auto' })); } });
  const grp = (sel, from, to) => { const el = $(sel); if (el) rv($$(':scope > *', el), from, to, el); };
  grp('.ficha', { x: -30, opacity: 0 }); grp('.feats', { y: 36, opacity: 0 }); grp('.rooms', { y: 36, opacity: 0 }); grp('ul.flow', { x: -20, opacity: 0 }, { duration: .5 }); 
  $$('.stack-chips').forEach(s => rv($$('span', s), { scale: .6, opacity: 0 }, { duration: .5, ease: 'back.out(2)', stagger: .04 }, s));
  const nc = $('.next-case'); nc && rv([nc], { y: 50, opacity: 0 }, { duration: .9 });
}
// foto con inclinación
$$('.about-photo').forEach(c => { if (!hover || reduce) return; c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); gsap.to(c, { rotateY: ((e.clientX - r.left) / r.width - .5) * 8, rotateX: -((e.clientY - r.top) / r.height - .5) * 8, transformPerspective: 900, duration: .4, overwrite: 'auto' }); });
  c.addEventListener('pointerleave', () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: .6, overwrite: 'auto' })); });
// galerías arrastrables con inercia
$$('.gallery').forEach(g => { if (!hover) return; let dn = false, sx = 0, sl = 0, mv = 0; g.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; dn = true; mv = 0; sx = e.clientX; sl = g.scrollLeft; }); addEventListener('pointermove', e => { if (!dn) return; const dx = e.clientX - sx; mv = Math.max(mv, Math.abs(dx)); if (mv > 4) g.scrollLeft = sl - dx; }); addEventListener('pointerup', () => { dn = false; }); });
// luz que sigue al cursor
document.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.feat,.room,.cap'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); });
// índice "ir a" resalta la sección visible
const chips = $$('.ir-a a');
if (chips.length) chips.forEach(c => { const s = $(c.getAttribute('href')); if (!s) return; ScrollTrigger.create({ trigger: s, start: 'top 45%', end: 'bottom 45%', onToggle: st => st.isActive && chips.forEach(x => x.classList.toggle('on', x === c)) });
  c.addEventListener('click', e => { e.preventDefault(); PJ.scrollTo(s, { offset: -110 }); history.replaceState(null, '', c.getAttribute('href')); }); });
PJ.bindZoom(); PJ.bindFigures(); PJ.watchVideos();
if (location.hash && $(location.hash)) setTimeout(() => PJ.scrollTo($(location.hash), { offset: -110, immediate: true }), 700);
