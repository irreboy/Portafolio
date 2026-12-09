import './pagina.js?v=20261209k';
const PJ = window.PJ; const { $, $$, gsap, reduce, hover } = PJ;
const URLS = ["sindicatojv.cl", "tostaduria-norte.cl", "kintsu.app", "tallerelalmendro.cl", "bodega-central.app", "museo-de-tazas", "anio-redondo", "irreboy.github.io/Portafolio"];
/* ---- viaje: sticky + scroll propio (sin pin de GSAP) ---- */
const trip = $('#viaje'), pin = $('.trip-pin', trip), txs = $$('.tx', trip), shots = $$('.shot', trip), rails = $$('.rl', trip), dev = $('#dev'), N = txs.length;
const live = $('#liveF'), liveX = $('#liveX');
let cur = -1, local = 0;
function closeLive() { live.hidden = true; liveX.hidden = true; live.removeAttribute('src'); }
function setStop(i) {
  if (i === cur) return; cur = i; closeLive();
  txs.forEach((t, k) => t.classList.toggle('on', k === i)); shots.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('past', k < i); });
  rails.forEach((r, k) => { r.classList.toggle('on', k === i); r.classList.toggle('done', k < i); });
  pin.style.setProperty('--gc', getComputedStyle(txs[i]).getPropertyValue('--gc'));
  $('#devUrl').textContent = URLS[i]; $('#devN').textContent = String(i + 1).padStart(2, '0') + '/' + String(N).padStart(2, '0');
  if (!reduce) { gsap.fromTo($$('h2,p,.tags,.acts,.tn', txs[i]), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .07, ease: 'power3.out', delay: .12, overwrite: 'auto' }); }
}
function onScroll() {
  if (innerWidth <= 900) return;
  const r = trip.getBoundingClientRect(), total = trip.offsetHeight - innerHeight, p = Math.min(.9999, Math.max(0, -r.top / total));
  const f = p * N; setStop(Math.floor(f)); local = f - Math.floor(f);
  const s = shots[cur]; if (s && !reduce) s.style.transform = `scale(${1 + local * .05}) translateY(${-local * 1.2}%)`;
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
const goStop = i => { const total = trip.offsetHeight - innerHeight, top = trip.getBoundingClientRect().top + scrollY; PJ.scrollTo(top + total * ((i + .5) / N)); };
rails.forEach(r => r.addEventListener('click', () => goStop(+r.dataset.i)));
$$('.hc').forEach(c => c.addEventListener('click', e => { if (innerWidth <= 900) return; e.preventDefault(); e.stopPropagation(); goStop(+c.dataset.go); }));
$$('.live', trip).forEach(b => b.addEventListener('click', () => { live.src = b.dataset.live; live.hidden = false; liveX.hidden = false; }));
liveX.addEventListener('click', closeLive);
/* inclinación del marco con el cursor */
if (hover && !reduce) { pin.addEventListener('pointermove', e => { const r = dev.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  gsap.to(dev, { rotateY: x * -7, rotateX: y * 5, transformPerspective: 1400, duration: .6, overwrite: 'auto' }); pin.style.setProperty('--mx', (e.clientX / innerWidth * 100) + '%'); pin.style.setProperty('--my', (e.clientY / innerHeight * 100) + '%'); });
  pin.addEventListener('pointerleave', () => gsap.to(dev, { rotateX: 0, rotateY: 0, duration: .8, ease: 'power3.out' })); }
/* entrada y paradas móviles */
if (!reduce) { gsap.from('.hchips .hc', { y: 20, opacity: 0, stagger: .05, duration: .6, delay: .6, ease: 'power3.out', clearProps: 'all' });
  gsap.set('.wm', { y: 50, opacity: 0 }); ScrollTrigger.batch('.wm', { start: 'top 92%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, stagger: .1, duration: .8, ease: 'power3.out', clearProps: 'transform,opacity' }) }); }
if (location.hash === '#viaje') setTimeout(() => PJ.scrollTo(trip, { immediate: true }), 700);

/* ---- hero: mazo de cartas que se baraja ---- */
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
