/* Kandungan dari data.js, tapisan, pakej, borang, menu dan komponen. Berfungsi tanpa GSAP. */
(() => {
  const K = window.LENSARA;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rm = n => 'RM ' + Math.round(n).toLocaleString('en-MY');
  const pic = (id, w, h, q = 70) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=${q}`;
  const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const moving = () => root.classList.contains('motion');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  /* Smooth scrolling is added by motion.js; this is the plain version. */
  K.goTo = el => el.scrollIntoView();
  const jump = el => {
    K.goTo(el);
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    const target = a && $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    closeMenu();
    jump(target);
    history.replaceState(null, '', a.getAttribute('href'));
  });

  /* ---------- Header and menu ---------- */
  const header = $('[data-header]');
  const menu = $('[data-menu]');
  const menuBtn = $('[data-menu-btn]');
  const narrow = matchMedia('(max-width: 900px)');
  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    menu.inert = narrow.matches && !open; /* out of the Tab order at once, not when the blind has finished going up */
    menuBtn.setAttribute('aria-expanded', String(open));
    $('[data-menu-label]').textContent = open ? 'Tutup menu' : 'Buka menu';
  };
  function closeMenu() { setMenu(false); }
  closeMenu();
  narrow.addEventListener('change', closeMenu);
  menuBtn.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    setMenu(open);
    if (open) $('a', menu).focus({ preventScroll: true });
  });
  header.addEventListener('click', e => { if (e.target === header) closeMenu(); }); /* the dimmed page belongs to the header */
  header.addEventListener('focusout', e => { if (e.relatedTarget && !header.contains(e.relatedTarget)) closeMenu(); });
  document.addEventListener('click', e => { if (!header.contains(e.target)) closeMenu(); });

  let lastY = scrollY, tall = 1;
  const mark = $('.skala i', header);
  /* Measured when the page changes size, not on every scroll: asking for the height makes the browser lay out the whole page. */
  new ResizeObserver(() => { tall = Math.max(1, root.scrollHeight - innerHeight); }).observe(document.body);
  addEventListener('scroll', () => {
    const y = scrollY;
    mark.style.transform = `translate3d(${(Math.min(1, y / tall) * 100).toFixed(2)}%, 0, 0)`;
    if (Math.abs(y - lastY) < 6) return;
    header.classList.toggle('is-hidden', y > lastY && y > 160 && !menu.classList.contains('is-open'));
    lastY = y;
  }, { passive: true });

  const navLinks = $$('a', menu);
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    navLinks.forEach(a => {
      if (a.hash === '#' + (en.target.dataset.nav || en.target.id)) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-45% 0px -50%' });
  $$('main > section').forEach(s => spy.observe(s));

  /* ---------- Iris: eight blades, 0 = shut, 1 = wide open ---------- */
  K.iris = svg => {
    const max = +svg.dataset.iris;
    svg.innerHTML = Array.from({ length: 8 }, (_, i) => `<path d="M0 -340H420V340H0Z" fill="${['#232d2a', '#1b2421', '#141c1a', '#1f2926'][i % 4]}" stroke="#5d6b66" stroke-width=".7"/>`).join('');
    const blades = $$('path', svg);
    return r => blades.forEach((b, i) => b.setAttribute('transform', `rotate(${(i * 45 + (1 - r) * 70).toFixed(2)}) translate(${(r * max).toFixed(2)} 0)`));
  };

  /* ---------- Hero lens: a round window onto the sharp photo, inside an engraved ring ---------- */
  const lens = K.lens = { x: null, p: 0, layout() {}, draw() {} };
  try {
    const stage = $('[data-stage]'), body = $('[data-lensa]'), glass = $('.lensa__kaca', body), img = $('[data-lensa-img]'), sharp = $('[data-tajam]'), ring = $('[data-gelang]');
    const iris = K.iris($('[data-iris]', body));
    const text = '   LENSARA     JURUGAMBAR KAHWIN     KONVO     KELUARGA     ACARA     PRODUK  ';
    const ticks = (n, a, b, every, c) => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n, r = i % every ? b : c; return `M${(a * Math.cos(t)).toFixed(1)} ${(a * Math.sin(t)).toFixed(1)}L${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`; }).join('');
    ring.innerHTML = `<defs><path id="ukir" d="M0 -236A236 236 0 1 1 -.1 -236"/><radialGradient id="g-gelang"><stop offset=".68" stop-color="#050807"/><stop offset=".7" stop-color="#1b2421"/><stop offset=".84" stop-color="#26312d"/><stop offset=".86" stop-color="#0a0f0d"/><stop offset=".87" stop-color="#2c3834"/><stop offset="1" stop-color="#0d1311"/></radialGradient></defs>
      <path fill="url(#g-gelang)" fill-rule="evenodd" d="M-299 0a299 299 0 1 0 598 0a299 299 0 1 0-598 0ZM-206 0a206 206 0 1 0 412 0a206 206 0 1 0-412 0Z"/>
      <circle r="280" fill="none" stroke="#46534e" stroke-width="30" stroke-dasharray="7.400 4.330"/><circle r="280" fill="none" stroke="#080d0b" stroke-width="30" stroke-dasharray="2 9.730" stroke-dashoffset="-7"/>
      <circle r="262" fill="none" stroke="#0a0f0d" stroke-width="3"/><circle r="207" fill="none" stroke="#8b9a94" stroke-width="1.500"/>
      <path d="${ticks(120, 212, 217, 10, 223)}" stroke="#fff" stroke-width="1.200" opacity=".6"/>
      <text><textPath href="#ukir" textLength="1476" lengthAdjust="spacing">${text.replace(/ /g, '\u00a0')}</textPath></text>
      <circle cx="0" cy="-242" r="8" fill="#ff7a2e"/>`;
    let g, opened = 0;
    lens.layout = () => {
      const W = stage.clientWidth, H = stage.clientHeight, tall = W <= 900 && H > W;
      /* On a phone the lens takes the room between the header and the heading, whatever the text needs, and never touches either. */
      const head = header.offsetHeight, room = $('h1', stage).offsetTop - head;
      if (tall) body.style.setProperty('--D', Math.max(120, Math.min(W * .84, H * .42, room - 54)).toFixed(0) + 'px'); else body.style.removeProperty('--D');
      const D = body.offsetWidth;
      const low = !tall && W <= 900;
      g = { W, H, D, d: D * .69, x0: tall ? Math.max(W * .4, D / 2 + 16) : W * (low ? .24 : .28), y: tall ? head + room / 2 : H * (low ? .56 : .53) };
      if (img.src !== sharp.currentSrc && sharp.currentSrc) img.src = sharp.currentSrc;
      img.style.width = W + 'px';
      img.style.height = H + 'px';
      lens.draw();
    };
    lens.draw = () => {
      if (!g) return;
      const { W, D, d, x0, y } = g, p = lens.p;
      /* One roll from its resting place out past the right edge; the ring turns by exactly the distance it covers. */
      const x = x0 + (W + D * .62 - x0) * p, turn = (x - x0) / (D / 2) * 180 / Math.PI;
      body.style.transform = `translate(${(x - D / 2).toFixed(1)}px, ${(y - D / 2).toFixed(1)}px)`;
      ring.style.transform = `rotate(${turn.toFixed(2)}deg)`;
      const m = 1.14, left = x - d / 2, top = y - d / 2;
      img.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      img.style.transform = `translate(${(-left).toFixed(1)}px, ${(-top).toFixed(1)}px) scale(${m})`;
      sharp.style.setProperty('--garis', p > 0 ? Math.min(1, x / W).toFixed(4) : -.2);
    };
    iris(1);
    lens.layout();
    sharp.addEventListener('load', lens.layout);
    const fit = new ResizeObserver(() => lens.layout());
    [stage, ...$('[data-hero-text]').children].forEach(e => fit.observe(e));
    /* The blades open once, when the photo is ready. */
    const wake = () => {
      if (opened++) return;
      lens.layout();
      if (!moving()) { iris(1); return; }
      const t0 = performance.now();
      const tick = t => {
        const q = Math.min(1, Math.max(0, (t - t0) / 1300));
        iris(.12 + .88 * (q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2));
        if (q < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (moving()) iris(.12);
    if (sharp.complete && sharp.naturalWidth) wake(); else { sharp.addEventListener('load', wake, { once: true }); setTimeout(wake, 1800); }
    if (fine.matches) stage.addEventListener('pointermove', e => {
      body.style.setProperty('--gx', (e.clientX / g.W * 2 - 1).toFixed(3));
      body.style.setProperty('--gy', (e.clientY / g.H * 2 - 1).toFixed(3));
    });
  } catch (e) { root.classList.remove('pin'); console.error('hero:', e); }

  /* ---------- Buttons: the colour spreads from where the pointer comes in, and drains to where it leaves ---------- */
  const spill = e => {
    const b = e.target.closest && e.target.closest('.btn, .icon-btn');
    if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--ox', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    b.style.setProperty('--oy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  };
  if (fine.matches) ['pointerover', 'pointerout'].forEach(t => document.addEventListener(t, spill));

  /* Switches: one plate slides to whichever button is pressed. */
  const plate = s => {
    const b = $('[aria-pressed="true"]', s);
    s.style.setProperty('--lx', b.offsetLeft + 'px');
    s.style.setProperty('--lw', b.offsetWidth + 'px');
  };
  const press = (s, b) => { $$('button', s).forEach(x => x.setAttribute('aria-pressed', String(x === b))); plate(s); };
  const plates = () => $$('.suis').forEach(plate);
  plates();
  addEventListener('resize', plates);
  if (document.fonts) document.fonts.ready.then(plates);

  /* ---------- The table: five things side by side, the first on the right. Scrolling down brings the next one in from the left (motion.js); swipe, drag and the switch work too ---------- */
  const rel = $('[data-meja]'), things = $$('[data-benda]', rel), pick = $('[data-pilih]');
  const middle = el => el.offsetLeft + el.offsetWidth / 2 - rel.clientWidth / 2;
  let at = 0, goal = 0; /* the thing in the middle now, and the one the table is moving to */
  K.slide = left => rel.scrollTo({ left, behavior: 'instant' }); /* motion.js makes this smooth */
  const show = (i, now, thrown) => {
    goal = Math.min(things.length - 1, Math.max(0, i));
    if (K.toThing) K.toThing(goal, thrown); else K.slide(middle(things[goal]), now);
  };
  K.middle = i => middle(things[i]);
  K.goalNow = () => goal;
  const where = () => {
    const x = rel.scrollLeft, i = things.reduce((a, t, k) => (Math.abs(middle(t) - x) < Math.abs(middle(things[a]) - x) ? k : a), 0);
    if (!rel.classList.contains('is-geser')) goal = i;
    if (i === at) return;
    at = i;
    press(pick, $(`[data-ke="${i}"]`, pick));
    ends();
  };
  const ends = () => $$('[data-geser]').forEach(b => b.setAttribute('aria-disabled', String(!things[at + +b.dataset.geser])));
  ends();
  rel.addEventListener('scroll', where, { passive: true });
  pick.addEventListener('click', e => { const b = e.target.closest('[data-ke]'); if (b) show(+b.dataset.ke); });
  $('[data-meja-butang]').addEventListener('click', e => { const b = e.target.closest('[data-geser]'); if (b) show(goal + +b.dataset.geser); });
  addEventListener('resize', () => { if (!K.toThing) show(goal, true); }); /* on the pinned table motion.js keeps the place */
  /* Tabbing to a button on a thing brings the whole thing to the middle. */
  rel.addEventListener('focusin', e => {
    const i = things.indexOf(e.target.closest('[data-benda]'));
    if (i >= 0 && e.target.matches(':focus-visible')) show(i);
  });
  /* Click or tap a thing that peeks in from the side. */
  let pull = null, dragged = false, swipe = null, quiet;
  rel.addEventListener('click', e => {
    const i = things.indexOf(e.target.closest('[data-benda]'));
    if (!dragged && i >= 0 && i !== at && !e.target.closest('button')) show(i);
  });
  /* A swipe that began on a button must not press it. (detail 0 = keyboard) */
  rel.addEventListener('click', e => { if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); } }, true);
  /* Let go after pulling d px: on to the next thing, or further after a long pull. */
  const land = (was, d, page) => {
    rel.style.translate = '';
    /* A nudge while the page is still on its way to the table, or already past it: the page stays where it is. */
    if (K.toThing && Math.abs(d) <= 45 && K.offTable(page)) { rel.classList.remove('is-geser'); return; }
    const n = Math.abs(d) > 45 ? Math.max(1, Math.round(Math.abs(d) / Math.abs(middle(things[1]) - middle(things[0])))) : 0;
    show(was + Math.sign(d) * n, false, true);
  };
  /* Mouse: drag the table. It may start on a button; only a click presses it. */
  rel.addEventListener('pointerdown', e => {
    dragged = false;
    if (swipe && !swipe.done) { swipe.done = true; rel.style.translate = ''; rel.classList.remove('is-geser', 'is-heret'); } /* the hand takes over from the touchpad */
    if ((e.pointerType !== 'mouse' && !K.toThing) || e.button) return;
    pull = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', left: rel.scrollLeft, page: scrollY, was: at, moved: 0 };
  });
  addEventListener('pointermove', e => {
    if (!pull) return;
    pull.moved = e.clientX - pull.x;
    /* A finger that moves mostly up or down is scrolling the page, not pulling the table. */
    if (pull.touch && !rel.classList.contains('is-heret')) {
      const dy = Math.abs(e.clientY - pull.y);
      if (dy > 8 && dy > Math.abs(pull.moved)) { pull = null; return; }
      if (Math.abs(pull.moved) < 10) return;
    }
    if (Math.abs(pull.moved) < 5) return;
    rel.classList.add('is-geser', 'is-heret');
    if (K.toThing) K.dragThings(pull, pull.moved); else rel.scrollLeft = pull.left - pull.moved;
  });
  const release = e => {
    if (!pull) return;
    const d = e.type === 'pointerup' ? e.clientX - pull.x : pull.moved, start = pull.left, first = pull.was; /* where it is let go decides, not the last move seen */
    const held = rel.classList.contains('is-heret'), page = pull.page; /* not held: it was a click or a tap */
    pull = null;
    rel.classList.remove('is-heret');
    if (!held) { rel.classList.remove('is-geser'); return; }
    dragged = true;
    const was = K.toThing ? first : things.reduce((a, t, k) => (Math.abs(middle(t) - start) < Math.abs(middle(things[a]) - start) ? k : a), 0);
    const on = () => { land(was, e.type === 'pointercancel' ? 0 : d, page); if (!moving()) rel.classList.remove('is-geser'); };
    /* For a finger, touchend comes right after pointerup, and Lenis stops every move when it sees one. So the move starts after it. */
    if (e.pointerType === 'mouse') on(); else setTimeout(on);
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  rel.addEventListener('dragstart', e => e.preventDefault());
  /* Touchpad: two fingers sideways pull the table too, and so does Shift with the wheel. Only here; up and down still scroll the page.
     (Where the table is not pinned it is a plain sideways scroller and the browser does this.) */
  const swiped = () => {
    if (!swipe || swipe.done) return;
    swipe.done = true;
    rel.classList.remove('is-heret');
    land(swipe.was, swipe.sum, swipe.page);
  };
  rel.closest('.meja__stage').addEventListener('wheel', e => {
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? rel.clientWidth : 1, turned = e.shiftKey && !e.deltaX; /* some browsers leave Shift and wheel on the vertical axis */
    const dx = (turned ? e.deltaY : e.deltaX) * unit, dy = turned ? 0 : e.deltaY * unit, a = Math.abs(dx);
    if (!K.toThing || e.ctrlKey || pull || a <= Math.abs(dy) * 1.2) return;
    e.preventDefault();
    e.stopPropagation();
    clearTimeout(quiet);
    quiet = setTimeout(() => { swiped(); swipe = null; }, 130);
    const move = e.shiftKey ? dx : -dx; /* Shift and wheel down = the next thing, like the page */
    /* A touchpad keeps sending ever smaller steps after the fingers have left. Those belong to the swipe that is over. */
    /* Speed, not size: a busy browser hands over several steps as one. */
    const v = a * 16 / Math.max(16, swipe ? e.timeStamp - swipe.time : 16);
    if (swipe) swipe.time = e.timeStamp;
    if (swipe && swipe.done && v <= swipe.last * 1.6 + 8 && (move > 0 === swipe.sum > 0 || v < 6)) { swipe.last = v; return; }
    if (!swipe || swipe.done) swipe = { left: rel.scrollLeft, page: scrollY, was: rel.classList.contains('is-geser') ? goal : at, sum: 0, peak: 0, time: e.timeStamp };
    swipe.sum += move;
    swipe.peak = Math.max(swipe.peak, v);
    swipe.last = v;
    rel.classList.add('is-geser', 'is-heret');
    K.dragThings(swipe, swipe.sum);
    if (Math.abs(swipe.sum) > 90 && v < swipe.peak * .45) swiped();
  }, { passive: false });

  /* ---------- Out of focus lights ---------- */
  /* Kept to the side where there is no text. */
  const places = [[[72, 6, 150], [90, 28, 96], [56, 14, 64], [84, 60, 190], [95, 80, 110], [52, 76, 84], [66, 86, 60], [42, 20, 44]], [[60, 4, 130], [74, 14, 70], [88, 6, 180], [94, 34, 90], [68, 40, 54], [52, 24, 40], [80, 52, 120]]];
  $$('[data-bokeh]').forEach((b, k) => { b.innerHTML = places[k].map(([x, y, s], i) => `<i style="--x:${x}%;--y:${y}%;--s:${s}px;--c:${['255 190 130', '255 226 190', '150 224 200'][i % 3]}" data-d="${(i % 4 + 1) * 26}"></i>`).join(''); });

  /* ---------- Darkroom: prints pegged on a sagging wire ---------- */
  const folio = $('[data-folio]'), trek = $('[data-trek]'), wire = $('[data-tali]');
  folio.innerHTML = K.folio.map((f, i) => {
    const [w, h] = f.ratio.split('/').map(Number), H = w > h ? 330 : 450;
    return `<li><button class="cetak" type="button" data-shot="${i}" aria-haspopup="dialog" style="--h:${H};--ar:${f.ratio}"><i class="klip"></i><span class="cetak__g"><img src="${pic(f.img, Math.round(H * 1.6 * w / h), Math.round(H * 1.6))}" width="${Math.round(H * w / h)}" height="${H}" loading="lazy" alt="${f.alt}"><i class="cetak__cahaya"></i></span><span class="cetak__t">${f.title}</span></button></li>`;
  }).join('');
  K.wire = () => {
    const W = folio.offsetWidth, n = Math.max(2, Math.round(W / 860)), L = W / n, sag = 58;
    const y = x => { const t = (x % L) / L; return 14 + sag * 4 * t * (1 - t); };
    wire.setAttribute('width', W);
    wire.setAttribute('height', 120);
    wire.innerHTML = `<path d="M0 14${Array.from({ length: n }, (_, i) => `Q${(i * L + L / 2).toFixed(0)} ${14 + sag * 2} ${((i + 1) * L).toFixed(0)} 14`).join('')}"/>`;
    $$('.cetak', folio).forEach(c => c.style.setProperty('--y', (y(c.parentElement.offsetLeft + c.offsetWidth / 2) + 16).toFixed(0) + 'px'));
  };
  K.wire();
  addEventListener('resize', K.wire);

  const lb = $('[data-lb]');
  let shot = 0;
  const showShot = i => {
    shot = (i + K.folio.length) % K.folio.length;
    const f = K.folio[shot];
    const [rw, rh] = f.ratio.split('/').map(Number);
    const img = $('[data-lb-img]');
    img.src = pic(f.img, 1500, Math.round(1500 * rh / rw), 78);
    img.alt = f.alt;
    $('[data-lb-cap]').textContent = `${f.title}, ${K.types[f.type].label.toLowerCase()}`;
  };
  folio.addEventListener('click', e => {
    const b = e.target.closest('[data-shot]');
    if (!b) return;
    showShot(+b.dataset.shot);
    lb.showModal();
    K.lock(true);
  });
  $('[data-lb-prev]').addEventListener('click', () => showShot(shot - 1));
  $('[data-lb-next]').addEventListener('click', () => showShot(shot + 1));
  $('[data-lb-close]').addEventListener('click', () => lb.close());
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') showShot(shot - 1);
    if (e.key === 'ArrowRight') showShot(shot + 1);
  });
  lb.addEventListener('close', () => K.lock(false));
  K.lock = on => {
    document.body.classList.toggle('is-locked', on);
    if (K.lenis) K.lenis[on ? 'stop' : 'start']();
  };

  /* ---------- Session finder ---------- */
  const filters = $('[data-filters]');
  const cards = $('[data-cards]');
  const typeKeys = Object.keys(K.types);
  $('[data-type-chips]').innerHTML = `<label class="chip-semua"><input type="radio" name="type" value="" checked><span>Semua</span></label>` +
    typeKeys.map(t => `<label data-type="${t}"><input type="radio" name="type" value="${t}"><span>${ic(t)}${K.types[t].label}</span></label>`).join('');
  $('#f-kawasan').insertAdjacentHTML('beforeend', K.places.map(p => `<option>${p}</option>`).join(''));

  /* One price list, cheapest first. The chosen line is ringed in grease pencil and its picture lies beside the list;
     on a small screen the same picture opens right under the line. */
  const byPrice = [...K.sessions].sort((a, b) => a.price - b.price);
  const side = $('[data-sisi]'), small = matchMedia('(max-width: 900px)');
  const thumb = s => pic(s.img, 168, 112, 66);
  const large = s => pic(s.img, 1100, 825, 76);
  const rowHTML = s => `<li data-type="${s.type}"><label class="baris"><input type="radio" name="sesi" value="${s.id}"><img src="${thumb(s)}" width="56" height="38" loading="lazy" alt=""><i class="baris__cap" aria-hidden="true"></i>
    <span class="baris__n">${s.name}</span><span class="baris__j">${s.hours}</span><span class="baris__h">${rm(s.price)}<svg viewBox="0 0 120 44" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M20 9C48 1 104 1 114 17c8 15-28 24-58 24C24 41 3 34 5 21 7 9 38 4 74 5"/></svg></span></label></li>`;
  const print = document.createElement('div');
  print.className = 'cetakan';
  print.innerHTML = `<div class="cetakan__g" data-g></div><div class="cetakan__teks"><div><p class="cetakan__jenis" data-j></p><h3 data-n></h3><p data-m></p><p data-k></p></div><div class="cetakan__beli"><p data-r></p><button class="btn" type="button" data-book-session>Tempah sesi ini</button></div></div>`;
  let chosen, list = [];

  /* The new picture is laid over the old one: from the left when going down the list, from the right when going up. */
  const overlay = (s, from) => {
    const g = $('[data-g]', print), img = new Image(1100, 825);
    img.alt = s.alt;
    img.style.backgroundImage = `url("${thumb(s)}")`; /* the small picture is already here, so nothing is blank while the large one loads */
    img.src = large(s);
    g.append(img);
    const old = $$('img', g).slice(0, -1), clear = () => old.forEach(o => o.remove());
    old.forEach(o => { o.alt = ''; });
    if (!old.length || !from || !moving()) { clear(); return; }
    img.animate([{ transform: `translateX(${from * 104}%) rotate(${from * 3}deg)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.23, 1, .32, 1)' }).finished.then(clear, clear);
  };
  const place = () => {
    const row = $(`input[value="${chosen}"]`, cards);
    print.hidden = !row;
    if (row) (small.matches ? row.closest('li') : side).append(print);
  };
  const choose = (id, quiet) => {
    const s = K.sessions.find(x => x.id === id), order = x => byPrice.findIndex(y => y.id === x);
    const row = $(`input[value="${id}"]`, cards), top = row.getBoundingClientRect().top, tall = root.scrollHeight;
    row.checked = true;
    if (chosen !== id) {
      const from = !chosen || quiet ? 0 : order(id) > order(chosen) ? -1 : 1;
      chosen = id;
      print.dataset.type = s.type;
      $('[data-j]', print).innerHTML = `${ic(s.type)}<span>Pilihan awak: ${K.types[s.type].label.toLowerCase()}</span>`;
      $('[data-n]', print).textContent = s.name;
      $('[data-m]', print).innerHTML = ic('masa') + s.hours;
      $('[data-k]', print).innerHTML = ic('kawasan') + (s.places.length === K.places.length ? 'Semua kawasan' : s.places.join(', '));
      $('[data-r]', print).textContent = rm(s.price);
      const b = $('[data-book-session]', print);
      b.dataset.bookSession = id;
      b.setAttribute('aria-label', `Tempah sesi ini: ${s.name}`);
      overlay(s, from);
    }
    place();
    if (!quiet && small.matches && moving()) print.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 600, easing: 'cubic-bezier(.77, 0, .175, 1)' });
    /* The picture may have closed above this line: keep the line under the finger. */
    const moved = row.getBoundingClientRect().top - top;
    if (!quiet && small.matches && Math.abs(moved) > 1) { const y = scrollY + moved; K.lenis ? K.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); }
    if (root.scrollHeight !== tall) document.dispatchEvent(new CustomEvent('lensara:layout'));
  };
  cards.addEventListener('change', e => choose(e.target.value));
  /* Fetch the large picture as soon as the pointer rests on a line. */
  cards.addEventListener('pointerover', e => { const b = e.target.closest('.baris'); if (b) new Image().src = large(K.sessions.find(s => s.id === $('input', b).value)); });
  small.addEventListener('change', place);

  function render(first) {
    const data = new FormData(filters), type = data.get('type'), area = data.get('place'), max = +data.get('max') || Infinity;
    list = byPrice.filter(s => (!type || s.type === type) && (!area || s.places.includes(area)) && s.price <= max);
    const keep = first !== true && list.some(s => s.id === chosen);
    print.remove();
    cards.innerHTML = list.map(rowHTML).join('');
    cards.hidden = !list.length;
    $('[data-empty]').hidden = !!list.length;
    $('[data-count]').textContent = list.length === K.sessions.length ? `${list.length} sesi, harga paling rendah di atas` : `${list.length} daripada ${K.sessions.length} sesi`;
    $('[data-kosong]').hidden = !type && !area && max === Infinity;
    if (list.length) choose(keep ? chosen : list[0].id, true); else place();
    document.dispatchEvent(new CustomEvent('lensara:layout'));
  }
  filters.addEventListener('change', () => render());
  filters.addEventListener('submit', e => e.preventDefault());
  /* The reset button goes away once pressed, so focus moves to "Semua". */
  filters.addEventListener('reset', () => setTimeout(() => { render(true); $('input[name="type"]', filters).focus({ preventScroll: true }); }));
  $('[data-reset]').addEventListener('click', () => filters.reset());

  $$('[data-show]').forEach(b => b.addEventListener('click', () => {
    $('#f-kawasan').value = $('#f-bajet').value = '';
    $(`input[name="type"][value="${b.dataset.show}"]`, filters).checked = true;
    render(true);
    jump($('#sesi'));
  }));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { closeMenu(); menuBtn.focus(); }
  });

  /* ---------- Plans ---------- */
  let mode = 'gambar';
  const seg = $('[data-seg]');
  seg.addEventListener('click', e => {
    const b = e.target.closest('[data-mode]');
    if (!b || b.dataset.mode === mode) return;
    mode = b.dataset.mode;
    press(seg, b);
    const video = mode === 'video';
    $$('[data-photo]', $('#pakej')).forEach(li => { li.textContent = video ? li.dataset.video : li.dataset.photo; });
    $$('[data-price]').forEach(el => {
      const from = +(video ? el.dataset.price : el.dataset.priceVideo);
      const to = +(video ? el.dataset.priceVideo : el.dataset.price);
      cancelAnimationFrame(el._raf);
      el._to = to;
      if (!root.classList.contains('motion')) { el.textContent = rm(to); return; }
      const t0 = performance.now();
      const tick = t => {
        const p = Math.min(1, Math.max(0, (t - t0) / 450));
        el.textContent = rm(p === 1 ? to : Math.round((from + (to - from) * (1 - (1 - p) ** 3)) / 10) * 10);
        if (p < 1) el._raf = requestAnimationFrame(tick);
      };
      el._raf = requestAnimationFrame(tick);
    });
  });

  /* ---------- Things that lean towards the pointer ---------- */
  if (fine.matches) {
    let on;
    const drop = () => { if (!on) return; on.classList.remove('is-tilt'); on.style.removeProperty('--rx'); on.style.removeProperty('--ry'); on = null; };
    K.untilt = drop;
    document.documentElement.addEventListener('pointerleave', drop);
    addEventListener('blur', drop);
    document.addEventListener('pointermove', e => {
      const t = moving() && e.target.closest('[data-tilt]');
      if (t !== on) drop();
      if (!t) return;
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      on = t;
      t.classList.add('is-tilt');
      t.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
      t.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    });
  }

  /* ---------- Plans: one frame of film for every hour ---------- */
  const frames = K.sessions.map(s => s.img);
  $$('[data-gulung]').forEach((g, k) => {
    const f = $('.gulung__filem', g);
    f.innerHTML = `<b class="gulung__bayang"></b><div class="filem"><div class="filem__jalur"><i></i>${Array.from({ length: +g.dataset.gulung }, (_, i) => `<span><img src="${pic(frames[(i * 5 + k * 3) % frames.length], 150, 183, 60)}" width="150" height="183" loading="lazy" alt=""></span>`).join('')}</div></div>`;
  });

  /* ---------- Things lying about on the table ---------- */
  /* ---------- Things on the table: choosing a session changes the picture, price, hours and areas of that thing ---------- */
  const SHORT_PLACE = { 'Kuala Lumpur': 'KL', 'Pulau Pinang': 'P. Pinang' };
  const hoursNow = s => { const m = s.match(/^(\d+) jam(?: (\d+) minit)?/); return [m[1] + (m[2] ? '½' : ''), +m[1] + (m[2] ? m[2] / 60 : 0)]; };
  $$('[data-jenis]').forEach(card => {
    const type = card.dataset.jenis, box = $('[data-pilihan]', card), img = $('[data-gambar]', card), badge = $('.lencana', card);
    const list = K.sessions.filter(s => s.type === type).sort((a, b) => a.price - b.price);
    const first = img && { src: img.src, alt: img.alt };
    let wanted = '';
    box.innerHTML = list.map((s, i) => `<button type="button" aria-pressed="${!i}" data-sesi-kad="${s.id}">${s.pendek}</button>`).join('');
    const fill = (s, byHand) => {
      const [text, hours] = hoursNow(s.hours);
      $('[data-nama]', card).textContent = s.name;
      $('[data-rm]', card).textContent = rm(s.price);
      $('[data-jam-penuh]', card).textContent = `, ${s.hours}`;
      $('[data-jam]', card).textContent = text;
      card.style.setProperty('--jarum', (-120 + hours * 30).toFixed(0) + 'deg');
      $('[data-book-session]', card).dataset.bookSession = s.id;
      $('[data-kawasan]', card).innerHTML = K.places.map(p => (s.places.includes(p) ? `<li>${ic('kawasan')}${SHORT_PLACE[p] || p}</li>` : `<li class="tiada"><s>${SHORT_PLACE[p] || p}</s><span class="sr"> tidak ditawarkan</span></li>`)).join('');
      if (!byHand) return;
      $$('button', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sesiKad === s.id)));
      /* The photo of the chosen session takes the large window of the frame. */
      const windows = $$('figure[data-sesi]', card);
      windows.forEach(f => {
        const big = f.dataset.sesi === s.id;
        if (f.classList.contains('is-atas') === big) return;
        f.classList.toggle('is-atas', big);
        if (!moving()) return;
        /* The photo that was here stays underneath until the new one has covered it. */
        const was = windows.find(x => x !== f), turn = f._giliran = {}, done = () => { if (f._giliran === turn) f.style.backgroundImage = ''; }; /* only the latest change may clear it */
        f.style.backgroundImage = `url("${$('img', was).src}")`;
        $('img', f).animate([{ clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-14%)' }, { clipPath: 'inset(0)', transform: 'none' }], { duration: big ? 760 : 520, easing: 'cubic-bezier(.77, 0, .175, 1)' }).finished.then(done, done);
      });
      if (moving()) $('.lencana__muka', badge).animate([{ scale: 1.22, rotate: '-9deg' }, { scale: .96, rotate: '2deg', offset: .6 }, { scale: 1, rotate: '0deg' }], { duration: 420, easing: 'cubic-bezier(.23, 1, .32, 1)' });
      if (!img) return;
      const home = s === list[0], next = home ? first.src : pic(s.img, +img.getAttribute('width'), +img.getAttribute('height'), 74), load = new Image();
      wanted = next;
      load.onload = () => {
        if (wanted !== next) return; /* another session was chosen while this one was loading */
        img.src = next;
        img.alt = home ? first.alt : s.alt;
        /* The new picture lights up like a print under a lamp. */
        if (moving()) img.animate([{ filter: 'brightness(1.7) saturate(.5)', scale: 1.05 }, { filter: 'brightness(1) saturate(1)', scale: 1 }], { duration: 700, easing: 'cubic-bezier(.23, 1, .32, 1)' });
      };
      load.onerror = () => { if (wanted === next) { img.src = next; img.alt = home ? first.alt : s.alt; } }; /* better a described gap than the wrong picture */
      load.src = next;
    };
    fill(list[0]);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-sesi-kad]');
      if (b && b.getAttribute('aria-pressed') !== 'true') fill(list.find(s => s.id === b.dataset.sesiKad), true);
    });
  });

  /* On small screens "Apa yang termasuk" trades places with the price, inside the card. */
  const shares = matchMedia('(max-width: 900px), (max-height: 820px)');
  $$('[data-termasuk]').forEach(b => {
    const box = b.closest('.benda__isi'), set = open => { box.classList.toggle('is-buka', open); b.setAttribute('aria-expanded', String(open)); $$('.pilihan, .btn--garis', box).forEach(e => { e.inert = open; }); };
    shares.addEventListener('change', () => set(false));
    b.addEventListener('click', () => set(!box.classList.contains('is-buka')));
    box.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('is-buka')) { e.stopPropagation(); set(false); b.focus(); } });
  });

  const scrap = (n, k) => Array.from({ length: n }, (_, i) => `<img src="${pic(frames[(i * 7 + k * 2) % frames.length], 208, 148, 55)}" width="208" height="148" loading="lazy" alt="">`).join('');
  $$('[data-jalur]').forEach((e, k) => { e.innerHTML = scrap(+e.dataset.jalur, k + 1); });
  $$('[data-kontak]').forEach(e => { e.innerHTML = scrap(24, 5); });

  /* ---------- Team ---------- */
  $('[data-team]').innerHTML = K.team.map(m => `<li class="pas"><i class="pas__tali" aria-hidden="true"></i><div class="pas__kad" data-tilt>
    <div class="pas__g"><img src="${pic(m.img, 520, 562)}" width="520" height="562" loading="lazy" alt="${m.alt}"></div>
    <div class="pas__info"><span class="meterai">${ic(m.type)}</span><h3>${m.name}</h3><p>${m.focus}, ${m.base}</p>
    <button class="btn btn--garis btn--sm" type="button" data-book-who="${m.id}">Minta ${m.name}</button></div></div></li>`).join('');

  /* ---------- Reviews: a pile of prints, lying face down ---------- */
  const pile = $('[data-timbun]'), notes = $$('.nota', pile), N = notes.length;
  let top = 0;
  /* flying: a print still on its way out. It is already out of reach, and the next one already in reach. */
  const lay = flying => {
    notes.forEach((n, i) => {
      const k = (i - top + N) % N;
      n.toggleAttribute('inert', k > 0);
      n.setAttribute('aria-hidden', String(k > 0));
      n.style.zIndex = n === flying ? 20 : '';
      if (n === flying) return;
      n.style.setProperty('--k', k);
      n.style.setProperty('--mr', [-1, 2.2, -2.8, 3.4, -.6][i % 5] + 'deg');
      n.style.setProperty('--op', k > 3 ? 0 : 1);
      n.style.setProperty('--sx', 0);
    });
    $('[data-kata-no]').textContent = `${top + 1} daripada ${N}`;
  };
  /* The top print slides off to the side, then goes to the bottom of the pile. */
  const turn = (d, side = d) => {
    const out = notes[top];
    clearTimeout(turn.t);
    top = (top + d + N) % N;
    if (!moving() || d < 0) { lay(); return; }
    lay(out);
    out.style.setProperty('--sx', side * -(pile.offsetWidth * 1.05));
    turn.t = setTimeout(() => lay(), 260);
  };
  $('[data-kata-butang]').addEventListener('click', e => { const b = e.target.closest('[data-kata]'); if (b) turn(+b.dataset.kata); });
  let drag;
  pile.addEventListener('pointerdown', e => {
    const n = e.target.closest('.nota');
    if (!n || n !== notes[top] || e.button) return;
    drag = { n, x: e.clientX };
    n.classList.add('is-heret');
    n.setPointerCapture(e.pointerId);
  });
  pile.addEventListener('pointermove', e => { if (drag) drag.n.style.setProperty('--sx', e.clientX - drag.x); });
  const letGo = e => {
    if (!drag) return;
    const d = e.type === 'pointerup' ? e.clientX - drag.x : 0;
    drag.n.classList.remove('is-heret');
    drag = null;
    if (Math.abs(d) > 70) turn(1, d < 0 ? 1 : -1); else lay();
  };
  pile.addEventListener('pointerup', letGo);
  pile.addEventListener('pointercancel', letGo);
  lay();

  /* ---------- Booking form ---------- */
  const form = $('[data-book]');
  const slip = $('[data-slip]');
  const done = $('[data-done-msg]');
  const el = form.elements;
  $('[data-book-types]').innerHTML = typeKeys.map((t, i) => `<label data-type="${t}"><input type="radio" name="btype" value="${t}"${i ? '' : ' checked'}><span>${ic(t)}${K.types[t].label}</span></label>`).join('');
  el.who.innerHTML = '<option value="">Sesiapa yang ada</option>' + K.team.map(m => `<option value="${m.id}">${m.name}, ${m.focus.toLowerCase()}</option>`).join('');

  const ganti = $('[data-ganti]');
  const kal = K.kalendar({ kotak: $('[data-kal]'), borang: form, gerak: moving, ubah: () => fillSlip() });

  const session = () => K.sessions.find(s => 's:' + s.id === el.choice.value);
  const plan = () => {
    const [k, id, m] = el.choice.value.split(':');
    return k === 'p' ? { ...K.plans[id], price: K.plans[id][m], video: m === 'video' } : null;
  };
  function fillItems(keep) {
    const type = el.btype.value;
    el.choice.innerHTML = '<option value="">Belum pasti, bantu saya pilih</option>' +
      `<optgroup label="Sesi ${K.types[type].label.toLowerCase()}">${K.sessions.filter(s => s.type === type).map(s => `<option value="s:${s.id}">${s.name}, ${rm(s.price)}</option>`).join('')}</optgroup>` +
      `<optgroup label="Pakej">${Object.entries(K.plans).map(([id, p]) => ['gambar', 'video'].map(m => `<option value="p:${id}:${m}">${p.name}${m === 'video' ? ' dengan video' : ''}, ${rm(p[m])}</option>`).join('')).join('')}</optgroup>`;
    el.choice.value = keep || '';
    if (el.choice.selectedIndex < 0) el.choice.value = '';
    fillPlaces();
  }
  function fillPlaces() {
    const s = session();
    const keep = el.loc.value;
    const list = s ? s.places : K.places;
    el.loc.innerHTML = '<option value="">Pilih kawasan</option>' + list.map(p => `<option>${p}</option>`).join('');
    el.loc.value = list.includes(keep) ? keep : '';
  }
  /* New shoot type: the shutter closes over the old photo and opens on the new one. */
  const slipImg = $('[data-slip-img]'), slipBox = slipImg.parentElement, blades = $('[data-iris]', slipBox), setIris = K.iris(blades);
  let wanted = slipImg.src, ready = wanted, snapRaf; /* ready: the last photo that has really decoded */
  const showReady = () => { if (slipImg.src !== ready) slipImg.src = ready; };
  function snap() {
    cancelAnimationFrame(snapRaf);
    if (!moving()) { showReady(); blades.style.display = 'none'; return; }
    const t0 = performance.now(), from = blades.style.display === 'block' ? snap.r : 1;
    blades.style.display = 'block';
    const tick = t => {
      const ms = Math.max(0, t - t0);
      if (ms < 190) snap.r = from * (1 - (ms / 190) ** 2);
      else { showReady(); snap.r = 1 - (1 - Math.min(1, (ms - 230) / 520)) ** 3; if (ms < 230) snap.r = 0; }
      setIris(snap.r);
      if (ms < 750) snapRaf = requestAnimationFrame(tick); else blades.style.display = 'none';
    };
    snapRaf = requestAnimationFrame(tick);
  }
  function showSlip(src) {
    if (wanted === src) return;
    wanted = src;
    const next = new Image(), go = () => { if (wanted !== src) return; ready = src; if (slipImg.src !== src) snap(); };
    next.src = src;
    next.decode().then(go, () => {}); /* a photo that fails to load leaves the old one in place */
  }
  function fillSlip() {
    const s = session(), p = plan(), type = el.btype.value;
    const who = K.team.find(m => m.id === el.who.value);
    const out = {
      type: K.types[type].label,
      item: s ? s.name : p ? p.name + (p.video ? ' dengan video' : '') : 'Belum pasti',
      price: s ? rm(s.price) : p ? rm(p.price) : '',
      date: kal.sebut(),
      loc: el.loc.value,
      who: who ? who.name + (el.ganti.checked ? ', atau pengganti' : '') : 'Sesiapa yang ada',
      name: el.name.value.trim()
    };
    ganti.hidden = !who;
    if (who) $('span', ganti).textContent = `Kalau ${who.name} tidak dapat, jurugambar lain boleh menggantikan.`;
    for (const k in out) $(`[data-s="${k}"]`, slip).textContent = out[k];
    showSlip(pic(s ? s.img : K.types[type].img, 720, 480));
  }

  /* time is a group of radios and setuju a tick box, so value and place are asked for by name. */
  const nilai = n => (n === 'setuju' ? (el.setuju.checked ? 'ya' : '') : el[n].value);
  const tempat = n => (n === 'time' ? $('[data-waktu]', form) : el[n]);
  const rules = {
    loc: v => v ? '' : 'Pilih kawasan shoot.',
    date: v => !v ? 'Pilih tarikh shoot.' : v < el.date.min ? `Kami perlukan sekurang-kurangnya ${K.slot.NOTIS} hari untuk menyemak dan membalas. Pilih tarikh yang lebih lewat.` : kal.hujung() > el.date.max ? 'Tarikh ini terlalu jauh. Kami buka jadual setahun ke depan.' : kal.sah() ? '' : 'Tarikh ini penuh. Pilih tarikh lain.',
    time: v => v || !el.date.value ? '' : 'Pilih masa mula.',
    name: v => v.trim() ? '' : 'Isi nama awak.',
    tel: v => !v.trim() ? 'Isi nombor telefon.' : /^(?:\+?60|0)(?:1\d{8,9}|3\d{8}|[4-9]\d{7})$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'Semak nombor ini. Contoh bentuk: 01X-XXX XXXX atau +60 1X-XXX XXXX.',
    emel: v => !v.trim() || /^[^\s@,<>]+@(?:[a-z0-9-]+\.)+[a-z]{2,24}$/i.test(v.trim()) ? '' : 'Semak e-mel ini. Contoh bentuk: nama@contoh.com.',
    setuju: v => v ? '' : 'Tandakan kotak ini supaya kami boleh membalas awak.'
  };
  const check = name => {
    const msg = rules[name](nilai(name));
    $('#e-' + name).textContent = msg;
    tempat(name).setAttribute('aria-invalid', String(!!msg));
    return !msg;
  };
  Object.keys(rules).forEach(n => {
    tempat(n).addEventListener('blur', () => { if (nilai(n)) check(n); });
    tempat(n).addEventListener('input', () => { if ($('#e-' + n).textContent) check(n); });
  });
  const unDone = () => {
    done.textContent = '';
    form.parentElement.classList.remove('is-koyak');
  };
  /* The same request sent twice carries the same key, so it can only be stored once, even when the page was reloaded in between.
     Only fingerprints of the last few requests are kept in the tab, never the name or number. */
  const cap = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of s) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const SIMPAN = 'lensara-kunci';
  let ingat = [];
  try { const x = JSON.parse(sessionStorage.getItem(SIMPAN)); if (Array.isArray(x)) ingat = x.filter(y => /^[0-9a-f]{32}$/.test(y?.kunci)).slice(-8); } catch { /* storage closed: the key lives as long as the page */ }
  const simpanKunci = x => { ingat = x.slice(-8); try { sessionStorage.setItem(SIMPAN, JSON.stringify(ingat)); } catch { /* as above */ } };
  const pernah = isi => { const c = cap(JSON.stringify(isi)); return ingat.find(x => x.cap === c); };
  const kunciUntuk = isi => {
    if (!pernah(isi)) simpanKunci([...ingat, { cap: cap(JSON.stringify(isi)), kunci: [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('') }]);
    return pernah(isi).kunci;
  };
  /* No price here: the server works it out from the choice. The number is written one way, so the same person is the same request. */
  const kumpul = () => ({
    jenis: el.btype.value, pilihan: el.choice.value, tarikh: el.date.value, mula: el.time.value, kawasan: el.loc.value,
    jurugambar: el.who.value, boleh_ganti: !el.who.value || el.ganti.checked, nama: el.name.value.trim(), telefon: el.tel.value.replace(/\D/g, '').replace(/^(?:60|0)/, '60'), nota: el.msg.value.trim(), setuju: el.setuju.checked,
    sumber: el.sumber.value, promosi: el.promosi.checked
  });
  form.addEventListener('input', e => {
    const n = e.target.name;
    if (n === 'btype') fillItems(el.choice.value);
    if (n === 'choice') fillPlaces();
    if (n === 'btype' || n === 'choice' || n === 'who') kal.semula();
    unDone();
    fillSlip();
  });
  const butang = $('[data-submit]'), namaButang = butang.textContent;
  const tunjuk = (tajuk, isi, baik) => {
    done.replaceChildren(Object.assign(document.createElement('b'), { textContent: tajuk }), isi);
    done.classList.toggle('is-gagal', !baik);
    form.parentElement.classList.toggle('is-koyak', baik); /* the receipt comes away from the envelope */
    if (baik) snap();
    done.focus({ preventScroll: true });
    done.scrollIntoView({ block: 'nearest' });
  };
  /* Second way out when sending fails. No number yet: K.whatsapp in data.js is empty until there is a real one. */
  const lewatWhatsApp = () => {
    if (!K.whatsapp) return '';
    const s = session(), p = plan(), a = document.createElement('a');
    a.className = 'btn btn--garis';
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'Hantar melalui WhatsApp';
    a.href = `https://wa.me/${K.whatsapp}?text=` + encodeURIComponent(`Saya mahu tempah ${s ? s.name : p ? p.name : 'sesi ' + K.types[el.btype.value].label.toLowerCase()} pada ${kal.sebut()}, di ${el.loc.value}.`);
    return a;
  };
  /* The server found something this page let through. */
  const SALAH = { nama_salah: 'name', telefon_salah: 'tel', emel_salah: 'emel', kawasan_salah: 'loc', tarikh_salah: 'date', masa_salah: 'time', setuju_perlu: 'setuju' };
  const SEBAB = {
    saringan: ['Semakan keselamatan belum lulus.', 'Tekan Hantar permintaan sekali lagi. Kalau masih gagal, matikan penyekat iklan untuk laman ini. Maklumat awak masih ada di sini.'],
    cuba_lagi: ['Sistem kami sedang bermasalah.', 'Maklumat awak masih ada di sini. Tunggu sebentar, kemudian tekan Hantar permintaan sekali lagi. Ia tidak akan menjadi dua tempahan.'],
    lain: ['Permintaan belum dapat diterima.', 'Semak semula pilihan sesi, jurugambar dan nota, kemudian hantar sekali lagi.']
  };
  const cubaan = !K.gudang.contoh && K.sambungan.cubaan, notaMod = $('[data-nota-mod]', form), contoh = $('[data-isi-contoh]', form);
  if (cubaan) {
    notaMod.textContent = 'Laman percubaan: cubalah menempah seperti biasa. Tiada shoot, bayaran atau panggilan sebenar.';
    $('p', contoh).textContent = `Tak perlu beri maklumat sebenar. Data cubaan dipadam selepas ${K.sambungan.simpan} hari.`;
    contoh.hidden = false;
    $('button', contoh).addEventListener('click', () => {
      el.name.value = 'Pelawat Contoh';
      el.tel.value = '010-000 ' + String(Math.floor(Math.random() * 1e4)).padStart(4, '0');
      ['name', 'tel'].forEach(check);
      unDone();
      fillSlip();
    });
  } else if (!K.gudang.contoh) notaMod.remove();
  if (K.saringan) form.addEventListener('focusin', () => K.saringan.sedia($('[data-saringan]', form)), { once: true });

  $('[data-emel]', form).hidden = K.gudang.contoh || !K.sambungan.emel;

  let sibuk = false;
  /* What was sent is what was on the page when the button was pressed. Only the spam check stays open: it may ask for a tick. */
  const kunciBorang = (ya, kata = 'Menghantar…') => {
    sibuk = ya;
    for (const x of form.children) if (!x.matches('[data-saringan]')) x.inert = ya;
    butang.textContent = ya ? kata : namaButang;
  };
  /* Check everything and go to the first mistake. ulang: a request sent before, so its day is the server's to judge. */
  const lengkap = ulang => {
    if (!ulang) kal.had();
    const bad = Object.keys(rules).filter(n => !(ulang && ['date', 'time'].includes(n)) && !check(n));
    if (!bad.length) return true;
    if (sibuk) kunciBorang(false);
    unDone();
    if (bad[0] === 'date') kal.fokus();
    else if (bad[0] === 'time') $('input:enabled', tempat('time')).focus();
    else el[bad[0]].focus();
    return false;
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (sibuk) return;
    /* Sent before, and the answer may have been lost: the server knows whether it was stored, even if the day has closed since. */
    const ulang = !K.gudang.contoh && pernah(kumpul());
    if (!lengkap(ulang)) return;
    const isi = kumpul(); /* taken now: the diary may still clear the day while the spam check runs */
    let saring;
    if (K.saringan) {
      kunciBorang(true, 'Menyemak…');
      try { saring = await K.saringan.token(); } catch { kunciBorang(false); tunjuk(...SEBAB.saringan, false); return; }
    }
    kunciBorang(true);
    if (!ulang) {
      await kal.siap(); /* the diary may still be on its way, and may say the day has gone */
      if (!lengkap()) return;
    }
    let hasil, ralat;
    try {
      hasil = await K.masa(K.gudang.hantar({ saring, emel: el.emel.value.trim(), kunci: kunciUntuk(isi), ...isi }), 20000);
    } catch (x) { ralat = x || {}; }
    if (K.saringan) K.saringan.semula(); /* a token works once */
    if (ralat && ralat.kod === 'kunci_bercanggah') { simpanKunci(ingat.filter(x => x !== pernah(isi))); ralat.kod = 'cuba_lagi'; }
    const penuh = ralat && ralat.kod === 'penuh';
    if (penuh) await kal.segar(true); /* still locked while the diary is read again */
    kunciBorang(false);
    if (penuh) {
      unDone();
      fillSlip();
      $('#e-date').textContent = 'Tarikh itu baru sahaja diambil orang lain. Pilih tarikh atau masa lain; maklumat awak yang lain masih ada.';
      kal.fokus();
    } else if (ralat && SALAH[ralat.kod]) {
      const n = SALAH[ralat.kod];
      unDone();
      $('#e-' + n).textContent = 'Maklumat ini tidak diterima. Semak dan betulkan, kemudian hantar semula.';
      tempat(n).setAttribute('aria-invalid', 'true');
      if (n === 'date') kal.fokus(); else (n === 'time' ? $('input:enabled', tempat('time')) : el[n]).focus();
    } else if (ralat && ralat.kod) {
      tunjuk(...(SEBAB[ralat.kod] || (ralat.kod === 'belum_sedia' ? SEBAB.cuba_lagi : SEBAB.lain)), false);
    } else if (ralat) {
      const p = document.createElement('p'), w = lewatWhatsApp();
      p.append('Semua yang awak isi masih ada di sini. Semak talian internet, kemudian tekan Hantar permintaan sekali lagi. Ia tidak akan menjadi dua tempahan.', w && document.createElement('br'), w);
      tunjuk('Kami belum pasti permintaan ini sampai.', p, false);
    } else if (K.gudang.contoh) {
      tunjuk('Borang lengkap, tetapi belum dihantar.', 'Ini laman contoh, jadi maklumat awak tidak disimpan di mana-mana. Pada laman sebenar, awak akan dapat nombor rujukan dan pautan untuk menyemak status di sini.', true);
    } else {
      const p = document.createElement('p'), alamat = hasil.pautan && new URL(hasil.pautan, location.href);
      p.append(cubaan ? `Ia sudah masuk ke sistem kami, sama seperti tempahan sebenar. Tiada siapa akan menghubungi awak, dan data ini dipadam selepas ${K.sambungan.simpan} hari. Terima kasih kerana mencuba.` : 'Tarikh belum dikunci. Kami balas dalam satu hari bekerja.');
      const surat = hasil.emel === 'dihantar' ? ` Nombor ini dan pautan status sudah dihantar ke ${el.emel.value.trim()}. Kalau tiada dalam peti masuk, semak folder spam.` : `${hasil.emel === 'sudah' ? ' E-mel untuk tempahan ini sudah diminta sebelum ini. Simpan juga nombor tempahan ini.' : hasil.emel ? ' Kami tidak pasti e-mel itu sampai, jadi simpan nombor tempahan ini.' : ' Simpan nombor tempahan ini.'} Dengan nombor ini dan nombor telefon awak, status boleh dibuka di "Semak tempahan".`;
      p.append(surat);
      if (alamat && /^https?:$/.test(alamat.protocol) && alamat.origin === location.origin) p.append(' Di situ awak boleh melihat bila tarikh disahkan, deposit dan gambar.', document.createElement('br'), Object.assign(document.createElement('a'), { className: 'btn btn--garis', href: alamat.href, textContent: 'Semak status permintaan' }));
      tunjuk(`Permintaan${cubaan ? ' cubaan' : ''} diterima. Nombor tempahan awak ${hasil.rujukan}.`, p, true);
    }
  });
  /* The button is disabled in the HTML so the form can never submit before this handler exists. */
  $('[data-submit]').disabled = false;

  function book({ type, item, who }) {
    if (sibuk) { jump($('#tempah')); return; } /* a request is on its way: leave it as it was sent */
    if (type) $(`input[name="btype"][value="${type}"]`, form).checked = true;
    fillItems(item !== undefined ? item : el.choice.value);
    if (who) el.who.value = who;
    kal.semula();
    unDone();
    fillSlip();
    jump($('#tempah'));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-book-session], [data-book-plan], [data-book-who]');
    if (!b) return;
    const { bookSession, bookPlan, bookWho } = b.dataset;
    if (bookSession) book({ type: K.sessions.find(s => s.id === bookSession).type, item: 's:' + bookSession });
    if (bookPlan) book({ item: `p:${bookPlan}:${mode}` });
    if (bookWho) book({ who: bookWho });
  });

  /* ---------- Process: five pieces of glass on an optical bench ---------- */
  const bench = $('[data-bangku]');
  const NS = 5;
  const HOW = [ /* half height, bulge of the left and right face, thickness */
    [150, 34, 8, 30], [138, 20, -16, 22], [104, -20, -18, 54], [128, 14, 30, 26], [142, 30, 22, 28]];
  K.bench = () => {
    const small = innerWidth <= 900, W = small ? 600 : 1400, H = small ? 520 : 400, Y = H / 2, k = small ? 1.3 : 1;
    const xs = small ? [100, 172, 238, 304, 374] : [330, 480, 610, 740, 890], x0 = small ? 24 : 90, xf = small ? 452 : 1190;
    const gl = xs.map((x, i) => {
      const [h0, a, b, t] = HOW[i], h = h0 * k;
      return `<g class="kaca" data-kaca><path d="M${x - t / 2} ${Y - h}Q${x - t / 2 - a * 2} ${Y} ${x - t / 2} ${Y + h}H${x + t / 2}Q${x + t / 2 + b * 2} ${Y} ${x + t / 2} ${Y - h}Z" fill="url(#g-kaca)" stroke="#d7f3e8" stroke-width="1.600"/><path d="M${x - t / 2 - a * .55} ${Y - h * .72}Q${x - t / 2 - a * 1.1} ${Y - h * .2} ${x - t / 2 - a * .8} ${Y + h * .12}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75" fill="none"/><rect x="${x - t / 2 - 7}" y="${Y - h - 17}" width="${t + 14}" height="19" rx="3" fill="url(#g-logam)"/><rect x="${x - t / 2 - 7}" y="${Y + h - 2}" width="${t + 14}" height="19" rx="3" fill="url(#g-logam)"/></g>`;
    }).join('');
    const pw = small ? 138 : 230, ph = small ? 250 : 310, img = id => `x="${xf}" y="${Y - ph / 2}" width="${pw}" height="${ph}" preserveAspectRatio="xMidYMid slice" href="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&crop=focalpoint&fp-x=.62&fp-y=.5&fp-z=1.5&w=500&h=674&q=72${id}"`;
    bench.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="g-kaca" x1="0" x2="1"><stop offset="0" stop-color="#b8f1dd" stop-opacity=".5"/><stop offset=".5" stop-color="#8fd8c1" stop-opacity=".14"/><stop offset="1" stop-color="#ffc39a" stop-opacity=".38"/></linearGradient></defs>
      <path d="M0 ${Y}H${W}" stroke="#fff" stroke-width="1" stroke-dasharray="14 6 2 6" opacity=".35"/>
      <g data-sinar fill="none" stroke-width="2"></g>
      <circle cx="${x0}" cy="${Y}" r="${small ? 9 : 13}" fill="#ff7a2e"/><circle cx="${x0}" cy="${Y}" r="${small ? 20 : 32}" fill="#ff7a2e" opacity=".22"/>
      ${gl}
      <rect x="${xf - 7}" y="${Y - ph / 2 - 7}" width="${pw + 14}" height="${ph + 14}" rx="4" fill="#fbfbf7"/><image ${img('&blur=160')}/><image data-jelas ${img('')}/></svg>`;
    const rays = $('[data-sinar]', bench), clear = $('[data-jelas]', bench), glass = $$('[data-kaca]', bench);
    const heights = [[-96, -88, -60, -66, -78], [-52, -48, -33, -36, -42], [0, 0, 0, 0, 0], [52, 48, 33, 36, 42], [96, 88, 60, 66, 78]], cols = ['#ffd2ad', '#ff9a5c', '#fff3e4', '#9fe3cc', '#d7f3e8'];
    rays.innerHTML = cols.map(c => `<path stroke="${c}" opacity=".85"/>`).join('');
    const paths = $$('path', rays), sensor = [-60, -30, 0, 30, 60].map(v => v * (small ? 1.5 : 1.7));
    /* p: how many pieces of glass are in place, 0 to 5. Missing glass = the light runs on and misses the frame. */
    return p => {
      glass.forEach((g, i) => { const q = Math.min(1, Math.max(0, p - i)), e = 1 - (1 - q) ** 3; g.setAttribute('transform', `translate(0 ${((e - 1) * 90).toFixed(1)})`); g.setAttribute('opacity', Math.min(1, q * 2.5).toFixed(2)); });
      paths.forEach((path, j) => {
        const h = heights[j].map(v => v * k), pts = [[x0, 0]];
        let slope = h[0] / (xs[0] - x0);
        xs.forEach((x, i) => {
          const q = Math.min(1, Math.max(0, p - i)), [px, py] = pts[pts.length - 1];
          const free = py + slope * (x - px), y = free + (h[i] - free) * q;
          pts.push([x, y]);
          const to = i < 4 ? (h[i + 1] - y) / (xs[i + 1] - x) : (sensor[j] - y) / (xf - x);
          slope += (to - slope) * q;
        });
        const [lx, ly] = pts[5];
        pts.push([xf - 7, ly + slope * (xf - 7 - lx)]);
        path.setAttribute('d', 'M' + pts.map(([x, y]) => `${x} ${(Y + y).toFixed(1)}`).join('L'));
      });
      clear.setAttribute('opacity', Math.max(0, (p - 1) / 4) ** 1.6);
    };
  };
  let setBench = K.bench();
  setBench(NS);
  K.setBench = p => setBench(p);
  let wide = innerWidth > 900;
  addEventListener('resize', () => { if (innerWidth > 900 === wide) return; wide = !wide; setBench = K.bench(); setBench(K.benchNow ?? NS); });

  /* Motion switched off while something is still moving: settle on the final state at once. */
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', m => {
    if (!m.matches) return;
    if (K.untilt) K.untilt();
    clearTimeout(turn.t);
    lay();
    $$('[data-price]').forEach(x => { cancelAnimationFrame(x._raf); if (x._to) x.textContent = rm(x._to); });
    cancelAnimationFrame(snapRaf);
    blades.style.display = 'none';
    showReady();
  });

  fillItems();
  fillSlip();
  render();

  /* ---------- Menu on a phone: each link says what is behind it, counted from the page itself ---------- */
  const behind = { '#portfolio': `${K.folio.length} gambar`, '#sesi': `dari ${rm(byPrice[0].price)}`, '#cara': `${$$('.langkah li').length} langkah`, '#pakej': `dari ${$('[data-price]').textContent}`, '#soalan': `${$$('.soal details').length} jawapan` };
  navLinks.forEach((a, i) => { a.style.setProperty('--i', i); a.insertAdjacentHTML('beforeend', ` <small>${behind[a.hash] || 'Sudah tempah?'}</small>`); });

  /* ---------- Questions: the open card folds up while the next one folds out ---------- */
  const faqs = $$('.soal details'), TURN = { duration: 620, easing: 'cubic-bezier(.77, 0, .175, 1)' };
  const isOpen = d => d.open && !d.classList.contains('is-tutup');
  const fold = (d, open) => {
    if (isOpen(d) === open) return;
    const p = $('p', d), now = d._lipat ? p.offsetHeight : open ? 0 : p.offsetHeight;
    if (d._lipat) d._lipat.cancel();
    d.open = true;
    d.classList.toggle('is-tutup', !open);
    const end = () => { d._lipat = null; if (!open) d.open = false; d.classList.remove('is-tutup'); document.dispatchEvent(new CustomEvent('lensara:layout')); };
    if (!moving()) { end(); return; }
    const full = p.offsetHeight, gap = getComputedStyle(p).paddingBottom, shut = { height: '0px', paddingBottom: '0px', color: 'transparent' }, wide = { height: full + 'px', paddingBottom: gap, color: getComputedStyle(p).color };
    p.style.overflow = 'hidden';
    const a = d._lipat = p.animate(open ? [{ ...shut, height: now + 'px' }, { color: 'transparent', offset: .35 }, wide] : [{ ...wide, height: now + 'px' }, { color: 'transparent', offset: .5 }, shut], TURN);
    a.onfinish = () => { p.style.overflow = ''; end(); };
  };
  faqs.forEach(d => {
    d.removeAttribute('name'); /* one at a time is kept here, so both can move together */
    $('summary', d).addEventListener('click', e => { e.preventDefault(); const open = !isOpen(d); faqs.forEach(x => fold(x, x === d && open)); });
  });
  $$('select').forEach(s => s.setAttribute('data-lenis-prevent', '')); /* its list scrolls by itself */
})();
