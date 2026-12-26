/* Pergerakan sahaja. Buang fail ini dan laman masih berfungsi penuh.
   Setiap bahagian ditatal dengan cara sendiri: kanta bergolek, benda terbuka, dawai berayun, kaca bersusun, filem ditarik.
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
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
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
      const room = { cara: 2, portfolio: 2, soalan: -84 };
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

  /* 4. The table: a thing opens as it reaches the middle, and closes again as it leaves. */
  run(OK, 'things', () => {
    const rel = $('[data-meja]'), things = $$('[data-benda]', rel), box = $('[data-lampu]'), film = $('[data-pita]');
    const enter = { p: 0 };
    let lit = null;
    const light = on => {
      if (on === lit) return;
      lit = on;
      gsap.to(box, on ? { keyframes: { '--nyala': [0, .75, .15, .9, .4, 1] }, duration: .8, ease: 'none', overwrite: true } : { '--nyala': 0, duration: .25, overwrite: true });
    };
    const ease = t => t * t * (3 - 2 * t);
    const lapis = new Map(things.map(t => [t, $$('[data-lapis]', t).map(el => [el, ...el.dataset.lapis.split(' ').map(Number)])]));
    /* Only these parts use the opening value, so only they are told. Sizes are measured when they change, never while scrolling:
       writing a style and then asking for a position makes the browser work out the whole table again, once for every thing. */
    const parts = new Map(things.map(t => [t, $$('.folder__buku, .folder__kiri, .segera figure, .album__minyak, .lencana', t)]));
    let geo = null;
    const measure = () => { geo = { half: rel.clientWidth / 2, film: Math.max(0, film.offsetWidth - film.closest('[data-benda]').offsetWidth), at: things.map(t => [t.offsetLeft, t.offsetWidth]) }; };
    const middle = i => geo.at[i][0] + geo.at[i][1] / 2 - geo.half;
    const open = () => {
      const c = rel.scrollLeft + geo.half;
      things.forEach((t, i) => {
        const [left, w] = geo.at[i], gap = (c - left - w / 2) / w, b = +ease(Math.min(enter.p, clamp(1 - (Math.abs(gap) - .1) / .72))).toFixed(3);
        const off = clamp(gap, -1, 1), e = Math.abs(off) < .04 ? 0 : +off.toFixed(3);
        if (t._b !== b) {
          t._b = b;
          parts.get(t).forEach(el => el.style.setProperty('--b', b));
          if (t.contains(box)) light(b > .55);
          if (t.contains(film)) film.style.setProperty('--tarik', (-(1 - b) * geo.film).toFixed(1) + 'px');
        }
        /* The parts of a thing meet in the middle: words from one side, picture and badge from the other. */
        if (t._e !== e) {
          t._e = e;
          lapis.get(t).forEach(([el, x, r]) => { el.style.transform = e ? `translate3d(${(e * x).toFixed(1)}px, 0, 0) rotate(${(e * r).toFixed(2)}deg)` : ''; });
        }
      });
    };
    measure();
    const sizes = new ResizeObserver(() => { measure(); open(); });
    sizes.observe(rel);
    things.forEach(t => sizes.observe(t));
    gsap.set(box, { '--nyala': 0 });
    open();
    gsap.to(enter, { p: 1, ease: 'none', onUpdate: open, scrollTrigger: { trigger: rel, start: 'top 82%', end: 'top 30%', scrub: .25 } });
    rel.addEventListener('scroll', open, { passive: true });
    const plain = K.slide;
    let glide;

    /* Pinned table: the page scroll pushes the row to the right. Every thing rests in the middle for part of its turn. */
    const meja = rel.closest('.meja'), last = things.length - 1;
    const REST = .13; /* share of each step a thing stands still, on either side of the middle */
    const LAG = .11, FAST = 1.7; /* seconds the table trails the scroll; most things it may pass per second */
    /* Speeds up, runs evenly, slows down, so the middle of the move is not a rush. */
    const RAMP = .3, SPAN = 2 * RAMP * (1 - RAMP);
    const travel = t => (t < RAMP ? t * t / SPAN : t > 1 - RAMP ? 1 - (1 - t) ** 2 / SPAN : (t - RAMP / 2) / (1 - RAMP));
    const untravel = f => (f < RAMP * RAMP / SPAN ? Math.sqrt(f * SPAN) : f > 1 - RAMP * RAMP / SPAN ? 1 - Math.sqrt((1 - f) * SPAN) : f * (1 - RAMP) + RAMP / 2);
    /* Where the reader is on the table, written down while the layout is still the one it was measured in,
       so a new screen size (or pinning that starts or stops) can bring them back to the same thing. */
    let step = 1, on = false, seen = null, sig = '';
    const screenNow = () => innerWidth + 'x' + innerHeight;
    const note = () => {
      if (screenNow() !== sig) return;
      const r = meja.getBoundingClientRect(), g = -r.top / step;
      seen = on ? (g > -.05 && g < last + .05 ? clamp(g, 0, last) : null) : r.top < innerHeight / 2 && r.bottom > innerHeight / 2 ? 'table' : null;
    };
    const known = () => (seen === 'table' ? K.goalNow() : seen);
    const settled = () => { sig = screenNow(); note(); };
    addEventListener('scroll', note, { passive: true });
    ScrollTrigger.addEventListener('refresh', settled);
    const inner = gsap.matchMedia();
    inner.add('(min-height: 600px)', () => {
      seen = known();
      const probe = document.createElement('i');
      probe.style.cssText = 'position:fixed;top:0;width:0;height:100svh;visibility:hidden';
      document.body.append(probe);
      let st, keep = null, target = 0, shown = 0;
      const y0 = () => meja.getBoundingClientRect().top + scrollY;
      const turn = () => clamp((scrollY - y0()) / step, 0, last);
      const at = g => {
        shown = g;
        const i = Math.min(last - 1, Math.floor(g)), f = travel(clamp((g - i - REST) / (1 - 2 * REST)));
        rel.scrollLeft = middle(i) + (middle(i + 1) - middle(i)) * f;
      };
      const place = () => { measure(); if (on) at(turn()); };
      /* The table does not jump with every notch of the wheel: it follows with some weight, never faster than the eye can. */
      const follow = (_, dt) => {
        if (!on || rel.classList.contains('is-heret')) return; /* in the hand: drag() places it */
        const g = turn(), d = g - shown;
        if (!d) return;
        if (!st || !st.isActive || Math.abs(d) < .0006) { at(g); return; }
        const sec = Math.min(.05, dt / 1000), top = (rel.classList.contains('is-geser') ? 2.6 : FAST * Math.max(1, Math.abs(d) * 1.4)) * sec; /* far behind: catch up, so the last thing is seen before the table lets go */
        at(shown + Math.max(-top, Math.min(top, d * (1 - Math.exp(-sec / LAG)))));
      };
      const size = () => {
        const h = probe.offsetHeight;
        step = h * (innerWidth > 900 ? .72 : .6);
        meja.style.setProperty('--lari', step * last + 'px');
        meja.classList.add('is-pin');
        const free = rel.clientHeight - parseFloat(getComputedStyle(rel).paddingBottom);
        on = Math.max(...things.map(t => t.offsetHeight)) <= free + 8;
        meja.classList.toggle('is-pin', on); /* too tall for this screen: back to the plain sideways table */
        if (on && glide && glide.isActive()) { glide.kill(); rel.classList.remove('is-geser'); }
        K.toThing = on ? to : null;
        K.dragThings = on ? drag : null;
        K.offTable = page => { const top = y0(); return page < top - 2 || page > top + last * step + 2; };
      };
      const go = (y, now, done, sec, ease = t => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)) => { if (K.lenis) K.lenis.scrollTo(y, now ? { immediate: true } : { duration: sec || Math.min(1.9, 1 + Math.abs(y - scrollY) / step * .22), easing: ease, onComplete: done }); else { scrollTo(0, y); if (done) done(); } };
      /* let go of by hand: it carries on at once and slows down, instead of starting from rest */
      function to(i, thrown) { target = i; rel.classList.add('is-geser'); go(y0() + i * step + 1, false, () => { if (target === i) rel.classList.remove('is-geser'); }, thrown && .85, thrown ? t => 1 - (1 - t) ** 3 : undefined); }
      /* The turn that puts the row exactly at x: the opposite of at(). */
      const turnAt = x => {
        for (let i = 0; i < last; i++) {
          const f = (x - middle(i)) / (middle(i + 1) - middle(i));
          if (f <= 0) return i;
          if (f < 1) return i + REST + untravel(f) * (1 - 2 * REST);
        }
        return last;
      };
      /* The row stays under the hand, pixel for pixel; the page follows along behind it. Past either end it gives a little. */
      function drag(from, d) {
        const x = from.left - d, a = Math.min(middle(0), middle(last)), b = Math.max(middle(0), middle(last)), inside = clamp(x, a, b), g = turnAt(inside), top = y0();
        rel.style.translate = inside === x ? '' : `${((inside - x) * 60 / (Math.abs(inside - x) + 260)).toFixed(1)}px 0`;
        at(g);
        /* Usually only the page behind the pinned table moves. Caught before the table has settled at the top of the screen, it is brought there bit by bit. */
        const goal = top + g * step + 1, k = from.page < top || from.page > top + last * step ? Math.min(1, Math.abs(d) / 260) : 1;
        go(from.page + (goal - from.page) * k, true);
      }
      const before = () => {
        const turned = screenNow() !== sig, g = known();
        keep = g === null ? null : { g: rel.classList.contains('is-geser') && on ? target : turned ? Math.round(g) : g, was: on, turned };
        size();
      };
      const after = () => {
        if (keep && (keep.turned || keep.was !== on)) {
          const i = Math.round(keep.g);
          if (on) go(y0() + i * step + 1, true);
          else { go(y0(), true); rel.classList.remove('is-geser'); plain(K.middle(i)); }
        } else if (keep && on && !rel.classList.contains('is-geser')) {
          const y = y0() + keep.g * step;
          if (Math.abs(y - scrollY) > 2) go(y, true);
        }
        keep = null;
        place();
        settled();
      };
      /* Stopped between two things: finish the move, so nothing is left cut in half. */
      const settle = () => {
        /* A busy computer can pause a long move for a moment. That is not the end of the scroll: leave the move alone. */
        if (!on || rel.classList.contains('is-heret') || (K.lenis && K.lenis.isScrolling === 'smooth')) return;
        rel.classList.remove('is-geser');
        const g = (scrollY - y0()) / step, f = g - Math.floor(g);
        if (K.lenis && fine.matches && g > 0 && g < last && f > REST + .04 && f < 1 - REST - .04) go(y0() + Math.round(g) * step + 1, false, null, .75);
      };
      size();
      ScrollTrigger.addEventListener('refreshInit', before);
      ScrollTrigger.addEventListener('refresh', after);
      ScrollTrigger.addEventListener('scrollEnd', settle);
      st = ScrollTrigger.create({ trigger: meja, start: 'top bottom', end: 'bottom top' });
      gsap.ticker.add(follow);
      place();
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', before);
        ScrollTrigger.removeEventListener('refresh', after);
        ScrollTrigger.removeEventListener('scrollEnd', settle);
        gsap.ticker.remove(follow);
        st.kill();
        probe.remove();
        meja.classList.remove('is-pin');
        meja.style.removeProperty('--lari');
        rel.classList.remove('is-geser');
        K.toThing = K.dragThings = null;
        const back = on ? known() : null;
        on = false;
        if (back !== null) setTimeout(() => { if (on) return; go(y0(), true); K.slide(K.middle(Math.round(back)), true); note(); }, 320); /* after ScrollTrigger has measured again */
      };
    });

    K.slide = (left, now) => {
      if (glide) glide.kill();
      if (now) { rel.classList.remove('is-geser'); plain(left); return; }
      rel.classList.add('is-geser'); /* the snap points would fight the tween */
      glide = gsap.to(rel, { scrollLeft: left, duration: 1, ease: 'power3.inOut', onComplete: () => rel.classList.remove('is-geser') });
    };
    const stop = e => {
      if (!glide || !glide.isActive()) return;
      glide.kill();
      /* A mouse drag keeps the snap points off until it ends (ui.js), so the table does not jump when caught mid-way. */
      if (!e || e.pointerType !== 'mouse' || e.button) rel.classList.remove('is-geser');
    };
    rel.addEventListener('pointerdown', stop);
    return () => {
      inner.revert();
      removeEventListener('scroll', note);
      ScrollTrigger.removeEventListener('refresh', settled);
      stop();
      K.slide = plain;
      rel.removeEventListener('scroll', open);
      rel.removeEventListener('pointerdown', stop);
      rel.classList.remove('is-geser');
      gsap.killTweensOf(box);
      box.style.removeProperty('--nyala');
      film.style.removeProperty('--tarik');
      sizes.disconnect();
      things.forEach(t => { t._b = t._e = undefined; parts.get(t).forEach(el => el.style.removeProperty('--b')); lapis.get(t).forEach(([el]) => { el.style.transform = ''; }); });
    };
  });

  /* 5. Darkroom: the wire runs from left to right; the prints swing with the speed and develop as they reach the middle. */
  const prints = $$('.cetak');
  const list = $('[data-folio]'), rail0 = $('[data-dawai]');
  let pos = 0;
  const develop = () => {
    const W = innerWidth, far = Math.max(1, list.offsetWidth - W);
    /* The last prints stop before the middle, so the end of the wire finishes them. */
    const end = clamp(1 - (far - (root.classList.contains('pin') ? pos : Math.abs(rail0.scrollLeft))) / (W * .3));
    const right = prints.map(p => p.getBoundingClientRect().right); /* read them all first, then write */
    prints.forEach((p, i) => {
      const t = Math.max(end, clamp((right[i] + W * .02) / (W * .42), .12)).toFixed(2);
      if (p._t !== t) p.style.setProperty('--t', p._t = t);
    });
  };
  run(OK, 'darkroom', () => {
    const sect = $('[data-gelap]'), track = $('[data-trek]'), rail = $('[data-dawai]');
    const s = { a: 0, v: 0, last: null };
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) develop(); });
    io.observe(sect);
    /* A damped pendulum, pushed by the movement of the wire. */
    const swing = (_, dt) => {
      if (!seen) return;
      const now = root.classList.contains('pin') ? pos : Math.abs(rail.scrollLeft), h = Math.min(.033, dt / 1000);
      const push = s.last === null ? 0 : clamp(now - s.last, -90, 90);
      s.last = now;
      s.v += (-s.a * 58 - s.v * 3.4) * h + push * .11;
      s.a = clamp(s.a + s.v * h * 6, -13, 13);
      if (Math.abs(s.a) < .01 && Math.abs(s.v) < .01) return;
      prints.forEach((p, i) => p.style.setProperty('--ayun', (s.a * (.72 + (i % 3) * .2)).toFixed(2) + 'deg'));
    };
    gsap.ticker.add(swing);
    rail.addEventListener('scroll', develop, { passive: true });

    const inner = gsap.matchMedia();
    inner.add('(min-height: 600px)', () => {
      const far = () => Math.max(0, list.offsetWidth - innerWidth);
      const SHORT = .42; /* the wire runs faster than the page, so the section stays short */
      const size = () => { K.wire(); sect.style.setProperty('--jarak', far() * SHORT + 'px'); };
      size();
      ScrollTrigger.addEventListener('refreshInit', size);
      gsap.to(track, { x: far, ease: 'none', onUpdate() { pos = gsap.getProperty(track, 'x'); develop(); }, scrollTrigger: { trigger: sect, start: 'top top', end: 'bottom bottom', scrub: .25, invalidateOnRefresh: true } });
      /* Tabbing to a print: move the page to where that print is in the middle. */
      const show = e => {
        const c = e.target.closest('.cetak');
        if (!c || !c.matches(':focus-visible')) return;
        rail.scrollLeft = 0;
        const x = clamp(list.offsetWidth - c.parentElement.offsetLeft - c.offsetWidth / 2 - innerWidth / 2, 0, far());
        const y = sect.getBoundingClientRect().top + scrollY + x * SHORT + 1;
        if (K.lenis) K.lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y);
      };
      track.addEventListener('focusin', show);
      return () => {
        track.removeEventListener('focusin', show);
        ScrollTrigger.removeEventListener('refreshInit', size);
        sect.style.removeProperty('--jarak');
      };
    });
    return () => {
      inner.revert();
      gsap.ticker.remove(swing);
      rail.removeEventListener('scroll', develop);
      io.disconnect();
      prints.forEach(p => { p._t = undefined; p.style.removeProperty('--t'); p.style.removeProperty('--ayun'); });
    };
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

  /* 8. Plans: film pulled out of the canister. */
  run(OK + ' and (min-width: 900.02px)', 'film', () => {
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
    gsap.ticker.add(tick);
    $('.pas-grid').addEventListener('pointerover', brush);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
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
    const come = (list, side) => list.forEach(s => $$(s).forEach(el => gsap.from(el, { x: () => side * Math.min(170, innerWidth * .1), ease: 'power1.out', scrollTrigger: { trigger: el.parentElement, start: 'top 100%', end: 'top 58%', scrub: .25, invalidateOnRefresh: true } })));
    come(['.find .kepala > :first-child', '.papan', '.pakej .kepala > :first-child', '.pas-kepala > :first-child', '.kaki__in'], -1);
    come(['.find .kepala > :last-child', '.susun__gambar', '.pakej .kepala > :last-child', '.pas-kepala > :last-child:not(:first-child)'], 1);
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
  if (document.fonts) document.fonts.ready.then(() => { K.wire(); K.lens.layout(); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
