import './core.js';
const PJ = window.PJ; const { $, $$, gsap, reduce, hover } = PJ;
/* mazo de cartas que se baraja (hero de Diseño web y Desarrollo) */
{ const sc = $('#whScene'), deck = $('#deck'); if (sc && deck) { let cards = $$('.dk', deck), n = cards.length, busy = false, timer = null;
  const pose = (c, k, instant) => { const o = { x: k * 30, y: k * 22 + 10, z: -k * 70, rot: (k % 2 ? 1 : -1) * k * 1.4, ry: -12, s: 1 - k * .035, o: Math.max(0, 1 - k * .16) };
    (instant ? gsap.set : gsap.to)(c, { x: o.x, y: o.y, z: o.z, rotation: o.rot, rotateY: o.ry, scale: o.s, opacity: o.o, zIndex: 100 - k, duration: .8, ease: 'power3.out', overwrite: 'auto' }); };
  const layout = instant => cards.forEach((c, k) => pose(c, k, instant));
  layout(true);
  const shuffle = () => { if (busy) return; busy = true; const top = cards[0], rest = cards.slice(1);
    gsap.timeline({ onComplete: () => { cards = [...rest, top]; layout(false); busy = false; } })
      .to(top, { x: -240, y: 40, rotation: -14, rotateY: -4, duration: .5, ease: 'power2.out' })
      .set(top, { zIndex: 0 })
      .to(top, { x: 8 * 30, y: 8 * 22 + 10, z: -n * 70, rotation: 2, scale: .7, opacity: 0, duration: .55, ease: 'power2.inOut' }, '>-.05')
      .add(() => rest.forEach((c, k) => pose(c, k, false)), '<'); };
  const start = () => { if (reduce) return; stop(); timer = setInterval(shuffle, 2300); }, stop = () => clearInterval(timer);
  if (!reduce) { gsap.from(cards, { y: 160, opacity: 0, rotation: 8, duration: 1, stagger: .08, ease: 'power4.out', delay: .4 }); setTimeout(start, 1800); }
  new IntersectionObserver(es => es[0].isIntersecting ? start() : stop()).observe(sc);
  if (hover && !reduce) { const hero = sc.closest('.wh'); hero.addEventListener('pointermove', e => { const r = sc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(deck, { rotateY: x * 12, rotateX: -y * 8, duration: .7, overwrite: 'auto' }); });
    hero.addEventListener('pointerleave', () => gsap.to(deck, { rotateX: 0, rotateY: 0, duration: .9 })); }
  $$('.wh-stats b').forEach(b => { const to = +b.dataset.to; if (reduce) { b.textContent = to; return; } const o = { v: 0 }; gsap.to(o, { v: to, duration: 1.6, delay: .9, ease: 'power3.out', onUpdate: () => b.textContent = Math.round(o.v) }); }); } }
