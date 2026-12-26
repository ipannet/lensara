/* Pergerakan sahaja. Buang fail ini dan laman masih berfungsi penuh.
   Setiap bahagian ditatal dengan cara sendiri: kanta bergolek, benda terbuka, gambar portfolio membesar, kaca bersusun, filem ditarik.
   html.motion = animasi dibenarkan. html.pin = skrin cukup tinggi untuk bahagian yang melekat. */
(() => {
  const K = window.LENSARA;
  const root = document.documentElement;
  const still = () => root.classList.remove('motion', 'pin');
  if (!window.gsap || !window.ScrollTrigger) { still(); return; }
  /* The inline script in index.html already gave up waiting: do not start moving a page that is being read. */
  if (window.motionTooLate) return;
  K.motionReady = true;

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const OK = '(prefers-reduced-motion: no-preference)';
  const TALL = OK + ' and (min-height: 600px)';
  const kecil = () => innerWidth <= 900; /* telefon dan tablet: tiada tetikus, dan skrin lebih sempit */
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

  /* The screen may have turned while the scripts were loading, so check the classes again before starting. */
  root.classList.toggle('motion', matchMedia(OK).matches);
  root.classList.toggle('pin', matchMedia(TALL).matches);

  /* gsap.matchMedia undoes every tween in a block when its query stops matching.
     One broken effect must not stop the others. */
  const mm = gsap.matchMedia();
  const run = (query, name, fn) => mm.add(query, () => {
    try { return fn(); } catch (e) { console.error('motion:', name, e); }
  });

  run(OK, 'page', () => {
    root.classList.add('motion');
    const plainGoTo = K.goTo;
    let tick;
    if (window.Lenis) {
      const lenis = K.lenis = new Lenis({ lerp: .14 });
      lenis.on('scroll', ScrollTrigger.update);
      tick = t => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      /* A number, not the element: given the element, Lenis adds the CSS scroll margin on top of ours. */
      const room = { cara: 2, portfolio: 2, soalan: -84, 'borang-kertas': -74 };
      K.goTo = el => lenis.scrollTo(el.id === 'atas' ? 0 : el.getBoundingClientRect().top + scrollY + (room[el.id] || 0), { duration: 1.2, easing: t => 1 - (1 - t) ** 4 });
    }
    return () => {
      if (tick) gsap.ticker.remove(tick);
      if (K.lenis) K.lenis.destroy();
      K.lenis = null;
      K.goTo = plainGoTo;
      still();
    };
  });

  /* 1. Hero: the lens rolls across the photo and leaves it sharp behind it. */
  run(TALL, 'hero', () => {
    root.classList.add('pin');
    K.lens.layout();
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom bottom', scrub: .25 } })
      .to(K.lens, { p: 1, duration: 1, ease: 'power1.inOut', onUpdate: () => K.lens.draw() }, 0)
      .to('[data-hero-text]', { autoAlpha: 0, x: 90, duration: .15 }, .03) /* gone before the lens reaches it */
      .fromTo('[data-hero-akhir]', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .24, ease: 'power2.out' }, .74)
      .to({}, { duration: .22 });
    return () => {
      K.lens.p = 0;
      root.classList.remove('pin');
      K.lens.draw();
    };
  });

  /* 2. Light and props drift at their own speed, so the table has depth. */
  run(OK, 'depth', () => {
    const drift = (el, d) => gsap.fromTo(el, { '--geser': d + 'px' }, { '--geser': -d + 'px', ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
    $$('[data-tingkap]').forEach(t => drift(t, -130));
    $$('[data-prop]').forEach(p => drift(p, +p.dataset.prop));
    $$('[data-bokeh] i').forEach(b => gsap.fromTo(b, { '--by': b.dataset.d * 2 + 'px' }, { '--by': -b.dataset.d * 3 + 'px', ease: 'none', scrollTrigger: { trigger: b.closest('section'), start: 'top bottom', end: 'bottom top', scrub: .25 } }));
  });

  /* 3. Intro: light passes through the sentence, word by word. */
  const words = $('[data-words]');
  words.innerHTML = words.textContent.trim().split(/\s+/).map(w => `<span data-w>${w}</span>`).join(' ');
  run(OK, 'words', () => {
    gsap.fromTo($$('[data-w]', words), { opacity: .3 }, { opacity: 1, ease: 'none', stagger: .07, duration: .5, scrollTrigger: { trigger: words, start: 'top 88%', end: 'bottom 62%', scrub: true } });
    gsap.from('.carta', { rotation: -7, x: () => -innerWidth * .16, ease: 'none', scrollTrigger: { trigger: '.carta', start: 'top 110%', end: 'top 45%', scrub: .25 } });
  });

  /* 5. Portfolio: gambar besar terbuka dari tengah bila bahagian ini masuk ke skrin. */
  run(OK, 'cerita', () => {
    gsap.fromTo('[data-kisah-bingkai]', { clipPath: 'inset(18% 24% 12% 24%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '[data-cerita]', start: 'top 72%', end: 'top 4%', scrub: .3 } });
  });

  /* 7. Five pieces of glass drop onto the axis; the light bends with every one. */
  run(TALL, 'glass', () => {
    const steps = $$('[data-steps] li');
    const s = { p: 0 };
    const show = () => {
      /* Each step gets a rest: the glass falls in the first half of its turn. */
      const n = steps.length, at = s.p * n, i = Math.min(n - 1, Math.floor(at)), f = clamp((at - i) / .55);
      K.benchNow = Math.min(n, i + f);
      K.setBench(K.benchNow);
      steps.forEach((li, k) => li.classList.toggle('is-on', k === i));
    };
    show();
    gsap.to(s, { p: 1, ease: 'none', onUpdate: show, scrollTrigger: { trigger: '[data-optik]', start: 'top 30%', end: 'bottom bottom', scrub: .25, onRefresh: show } });
    return () => { K.benchNow = undefined; K.setBench(5); steps.forEach(li => li.classList.remove('is-on')); };
  });

  /* 8. Plans: film pulled out of the canister. On a phone the longer films run on past the edge of the screen, so every frame goes by. */
  run(OK, 'film', () => {
    const undo = [];
    $$('[data-gulung]').forEach(g => {
      const film = $('.filem__jalur', g), tin = $('.gulung__tin', g), shade = $('.gulung__bayang', g), parts = $$('i, span', film), s = { p: 0 };
      let x = [], w = [], len = 1, r = 1, turned = '';
      const put = (el, t) => { if (el._t !== t) { el._t = t; el.style.transform = t; } };
      const measure = () => { x = parts.map(e => e.offsetLeft); len = film.offsetWidth; w = x.map((v, i) => (i < x.length - 1 ? x[i + 1] : len) - v); r = tin.clientWidth * 47 / 120; };
      /* The whole strip moves out through the slit, the last frame first. Its free end is still curled from being wound up,
         and lies down as the strip gets longer. The can turns by as much as the film that left it. */
      const lay = () => {
        const out = s.p * len, reach = w[1] * 3, left = clamp((s.p - .5) / .5), curl = 1.25 * (1 - left * left * (3 - 2 * left)), back = len - out;
        let X = x[0] - back, Z = 0;
        put(film, `translate3d(${(-back).toFixed(2)}px, 0, 0)`); /* the flat part moves as one piece; only the curled end is placed frame by frame */
        parts.forEach((el, i) => {
          const a = x[i] - back, mid = a + w[i] / 2, t = mid > 0 ? curl * clamp(1 - (out - mid) / reach) ** 2 * clamp(mid / w[1]) : 0;
          put(el, t || Z ? `translate3d(${(X - a).toFixed(2)}px, 0, ${Z.toFixed(2)}px) rotateY(${(-t).toFixed(4)}rad)` : '');
          const dark = (Math.sin(t) * .5).toFixed(2);
          if (el._g !== dark) { el._g = dark; el.style.setProperty('--g', dark); }
          X += w[i] * Math.cos(t);
          Z += w[i] * Math.sin(t);
        });
        put(shade, `scaleX(${Math.max(0, X / len).toFixed(4)})`);
        const turn = ((out - len) / r * .5).toFixed(2) + 'rad';
        if (turn !== turned) tin.style.setProperty('--putar', turned = turn);
      };
      measure();
      lay();
      const size = new ResizeObserver(() => { measure(); lay(); });
      size.observe(film);
      gsap.to(s, { p: 1, ease: 'sine.out', onUpdate: lay, scrollTrigger: { trigger: g, start: 'top 88%', end: 'top 24%', scrub: .5 } });
      undo.push(() => { size.disconnect(); [film, ...parts, shade].forEach(el => { el.style.transform = ''; el.style.removeProperty('--g'); el._g = el._t = undefined; }); tin.style.removeProperty('--putar'); });
    });
    return () => undo.forEach(f => f());
  });

  /* 9. Passes swing on their lanyards when they come in, and when the pointer brushes past. */
  run(OK, 'passes', () => {
    const all = $$('.pas').map(el => ({ el, a: 0, v: 0 }));
    let seen = false;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) all.forEach((p, i) => { p.v += 30 + i * 3; }); /* same way, so no pass covers the next one */ seen = e.isIntersecting; }, { threshold: .15 });
    io.observe($('.pas-grid'));
    const tick = (_, dt) => {
      if (!seen) return;
      const h = Math.min(.033, dt / 1000);
      all.forEach(p => {
        if (Math.abs(p.a) < .01 && Math.abs(p.v) < .05) return;
        p.v += (-p.a * 22 - p.v * 1.5) * h;
        p.a = clamp(p.a + p.v * h, -6, 6);
        p.el.style.setProperty('--ayun', p.a.toFixed(3) + 'deg');
      });
    };
    const brush = e => {
      const el = e.target.closest('.pas'), p = el && !el.contains(e.relatedTarget) && all.find(x => x.el === el);
      if (p) p.v += clamp(-(e.movementX || 0) * 1.6, -16, 16);
    };
    /* A row of passes swiped by hand swings against the movement. */
    const grid = $('.pas-grid'); let kiri = grid.scrollLeft;
    const leret = () => { const d = grid.scrollLeft - kiri; kiri = grid.scrollLeft; all.forEach(p => { p.v = clamp(p.v + d * .5, -26, 26); }); };
    grid.addEventListener('scroll', leret, { passive: true });
    gsap.ticker.add(tick);
    $('.pas-grid').addEventListener('pointerover', brush);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      grid.removeEventListener('scroll', leret);
      $('.pas-grid').removeEventListener('pointerover', brush);
      all.forEach(p => p.el.style.removeProperty('--ayun'));
    };
  });

  /* 10. The pile of prints slides in from the left, the index cards from the right. */
  run(OK, 'reviews', () => {
    gsap.from('.timbun', { x: -90, rotation: -5, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.timbun', start: 'top 82%', once: true } });
    gsap.from('.soal details', { x: 80, duration: .8, ease: 'power3.out', stagger: .07, clearProps: 'transform', scrollTrigger: { trigger: '.soal__kotak', start: 'top 84%', once: true } });
  });

  /* A heading comes in from the left while what belongs to it comes from the right, and they meet. Going up, they part again. */
  run(OK, 'both sides', () => {
    const come = (list, side) => list.forEach(s => $$(s).forEach(el => gsap.from(el, { x: () => side * (kecil() ? Math.min(130, innerWidth * .22) : Math.min(170, innerWidth * .1)), ease: 'power1.out', scrollTrigger: { trigger: el.parentElement, start: 'top 100%', end: 'top 58%', scrub: .25, invalidateOnRefresh: true } })));
    come(['.find .kepala > :first-child', '.papan', '.pakej .kepala > :first-child', '.pas-kepala > :first-child', '.kaki__in'], -1);
    come(['.find .kepala > :last-child', '.susun__gambar', '.pakej .kepala > :last-child', '.pas-kepala > :last-child:not(:first-child)'], 1);
  });

  /* On a phone what stands beside something on a computer stands under it, so it gets a trigger of its own. */
  run(OK + ' and (max-width: 900px)', 'phone sides', () => {
    [['.gulung__info', 1], ['.tapis__kanan', -1], ['.pas-grid', 1], ['.kaki__nav', 1]].forEach(([s, side]) => $$(s).forEach(el => gsap.from(el, { x: () => side * Math.min(130, innerWidth * .22), ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 100%', end: 'top 66%', scrub: .25, invalidateOnRefresh: true } })));
  });

  /* No mouse to hover with: whatever reaches the middle of the screen is lit the way a pointer would light it on a computer. */
  run(OK + ' and (max-width: 900px)', 'middle', () => {
    const all = $$('.baris, .soal details, .gulung .btn');
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('di-tengah', e.isIntersecting)), { root: document, rootMargin: '-49.5% 0px -49.5% 0px' });
    const lihat = () => { io.disconnect(); $$('.baris, .soal details, .gulung .btn').forEach(el => io.observe(el)); };
    lihat();
    const ubah = new MutationObserver(lihat); /* the price list is written again when it is filtered */
    $$('.senarai').forEach(el => ubah.observe(el, { childList: true }));
    return () => { io.disconnect(); ubah.disconnect(); all.forEach(el => el.classList.remove('di-tengah')); };
  });

  /* The things that lie across the seams between sections. They ride with the scroll, so the space between two parts is never empty or still. */
  run(OK, 'bridges', () => {
    $$('[data-jambatan]').forEach(el => {
      const [x, r] = el.dataset.jambatan.split(' ').map(Number), meet = 'henti' in el.dataset;
      const mover = $('.cincin__skala', el) || el, base = gsap.getProperty(mover, 'rotation'); /* the ring stays, its scale turns */
      gsap.fromTo(mover, { x: () => innerWidth * x / 100, rotation: base + r }, { x: 0, rotation: base, ease: meet ? 'power2.out' : 'none', scrollTrigger: { trigger: el.parentElement.matches('.penapis') ? el.parentElement : el, start: 'top bottom', end: meet ? 'top 45%' : 'bottom top', scrub: .25, invalidateOnRefresh: true } });
    });
    $$('[data-lukis]').forEach(el => gsap.fromTo(el, { '--lukis': 0 }, { '--lukis': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 38%', scrub: .25 } }));
  });

  /* Pencil sketches are drawn once, stroke by stroke, then left as plain lines so they cost nothing while scrolling. */
  run(OK, 'sketches', () => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add('is-lukis');
      setTimeout(() => e.target.classList.add('is-siap'), 700 + e.target.children.length * 26);
    }), { threshold: .35 });
    $$('[data-lakar]:not(.is-siap)').forEach(s => io.observe(s));
    return () => io.disconnect();
  });

  /* 11. The envelope slides in; light passes over the name plate at the end. */
  run(OK, 'ends', () => {
    gsap.from('.sampul', { x: () => -innerWidth * .14, rotation: -2, ease: 'none', scrollTrigger: { trigger: '.sampul', start: 'top 105%', end: 'top 45%', scrub: .25 } });
    gsap.fromTo('[data-plat]', { '--kilat': -.3 }, { '--kilat': 1.1, ease: 'none', scrollTrigger: { trigger: '[data-plat]', start: 'top bottom', end: 'bottom bottom', scrub: .25 } });
  });

  let t;
  document.addEventListener('lensara:layout', () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 120); });
  if (document.fonts) document.fonts.ready.then(() => { K.lens.layout(); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
