/* Portfolio: lima shoot, setiap satu diceritakan dari awal sampai habis. Satu gambar besar, gambar kecil sentiasa kelihatan di sebelah.
   Menatal menukar shoot; gambar kecil, butang, leret dan kekunci menukar gambar. Gambar baharu masuk dari kiri ke kanan bila menatal ke bawah.
   Isi cerita ada dalam data.js (K.kisah). */
(() => {
  const K = window.LENSARA, root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sect = $('[data-cerita]'), lekat = $('[data-lekat-cerita]'), bingkai = $('[data-kisah-bingkai]'), nav = $('[data-kisah-nav]'), jalur = $('[data-kisah-jalur]'), teks = $('[data-kisah-teks]'), tajuk = $('[data-kisah-tajuk]'), lampu = $('[data-lampu]');
  const khabar = $('[data-khabar-cerita]', sect), dinding = $('[data-kisah-dinding]');
  const C = K.kisah, N = C.length, mod = (n, m) => ((n % m) + m) % m, had = (n, a, b) => Math.min(b, Math.max(a, n));
  const gerak = () => root.classList.contains('motion'), tidur = ms => new Promise(r => setTimeout(r, ms));
  const label = c => K.types[c.type].label, semua = c => c.babak.flatMap(b => b.foto);

  const url = (f, w, h, q = 74) => `https://images.unsplash.com/photo-${f.img}?auto=format&fit=crop&w=${w}&h=${h}&q=${q}${f.y ? `&crop=focalpoint&fp-x=${f.x || .5}&fp-y=${f.y}` : ''}`;
  const penuh = f => `https://images.unsplash.com/photo-${f.img}?auto=format&fit=max&w=1800&h=1800&q=80`;

  /* ---------- Kerangka ---------- */
  nav.innerHTML = C.map((c, i) => `<button type="button" data-shoot="${i}" aria-pressed="false"><svg class="ic" aria-hidden="true"><use href="#i-${c.type}"/></svg>${label(c)}</button>`).join('');
  dinding.innerHTML = C.map(c => `<i data-type="${c.type}"></i>`).join('');
  /* Lakaran yang sama dengan kepala bingkai dalam "Awak nak shoot apa?". */
  tajuk.innerHTML = C.map(c => `<div class="kisah__nama"><h3>${c.tajuk}</h3>${$(`[data-foto="${c.type}"] figcaption svg`)?.outerHTML || ''}</div>`).join('');
  teks.innerHTML = C.map(c => {
    const s = K.sessions.find(x => x.id === c.sesi), oleh = K.team.find(x => x.id === c.oleh);
    return `<div class="kisah__satu"><h4>Nak shoot macam ini?</h4><dl><div><dt>Harga</dt><dd>RM ${s.price.toLocaleString('en-MY')}</dd></div><div><dt>Tempoh</dt><dd>${s.hours}</dd></div><div><dt>Jurugambar</dt><dd>${oleh.name}</dd></div></dl><button class="btn" type="button" data-book-session="${s.id}">Tempah ${s.name.charAt(0).toLowerCase() + s.name.slice(1)}</button></div>`;
  }).join('');
  const cilik = matchMedia('(max-width: 900px)').matches ? 440 : 250; /* tinggi gambar kecil: hampir segi empat sama pada telefon */
  jalur.innerHTML = C.map(c => `<div class="kisah__baris" data-n="${c.babak.length}">${c.babak.map((b, j) => `<button type="button" data-babak="${j}" aria-pressed="false" aria-label="Gambar ${j + 1} daripada ${c.babak.length}">${b.foto.map(f => `<img src="${url({ ...f, y: f.m || f.y }, b.foto.length > 1 ? 260 : 520, cilik, 66)}" width="${b.foto.length > 1 ? 260 : 520}" height="${cilik}" loading="lazy" alt="">`).join('')}</button>`).join('')}</div>`).join('');
  const satu = $$('.kisah__satu', teks), nama = $$('.kisah__nama', tajuk), baris = $$('.kisah__baris', jalur), cat = $$('i', dinding);

  /* ---------- Pemutar filem: jalur filem bergerak satu bingkai, nombor baharu masuk bersamanya ---------- */
  const putar = (el, n, jumlah, arah) => {
    const t = $('.pemutar__tingkap', el), dulu = t.lastElementChild, baru = document.createElement('span');
    baru.innerHTML = `<b>${n}</b> / ${jumlah}`; if (dulu?.innerHTML === baru.innerHTML) return;
    t.append(baru); const buang = () => { while (baru.parentNode && baru.previousElementSibling) baru.previousElementSibling.remove(); };
    if (!dulu || !gerak()) return buang();
    const o = { duration: 620, easing: 'cubic-bezier(.5, .05, .15, 1)' };
    $('.pemutar__lubang', el).animate({ transform: ['none', `translateX(${arah * 72}px)`] }, o);
    dulu.animate({ transform: ['none', `translateX(${arah * 110}%)`] }, { ...o, fill: 'forwards' });
    baru.animate({ transform: [`translateX(${arah * -110}%)`, 'none'] }, o).finished.then(buang, () => {});
  };
  const pemutar = $('.kisah [data-pemutar]');

  /* ---------- Gambar besar ---------- */
  let i = -1, j = 0, tiket = 0, pinta = 0; /* pinta: permintaan skrin penuh yang terkini; pilihan baharu membatalkannya */
  const saiz = n => {
    const w = bingkai.clientWidth || 900, h = bingkai.clientHeight || 600, W = [480, 720, 960, 1280, 1680, 2000].find(x => x >= w * Math.min(2, devicePixelRatio || 1)) || 2000;
    return [Math.round(W / n), Math.round(W * Math.round(h / w * 20) / 20)];
  };
  const buat = (a, b) => {
    const { foto } = C[a].babak[b], [w, h] = saiz(foto.length), el = document.createElement('div');
    el.className = 'kisah__lapis';
    foto.forEach(f => {
      const t = document.createElement('button'), im = new Image(w, h);
      t.type = 'button'; t.className = 'kisah__foto'; t.dataset.gambar = f.img; t.setAttribute('aria-haspopup', 'dialog');
      im.alt = f.alt; im.draggable = false; im.src = url(f, w, h);
      t.append(im); t.insertAdjacentHTML('beforeend', '<span class="sr">. Besarkan gambar</span>'); el.append(t);
    });
    return el;
  };
  const muat = el => Promise.race([Promise.all($$('img', el).map(x => x.decode().catch(() => {}))), tidur(1500)]);
  const sedia = (a, b) => { const c = C[mod(a, N)], B = c.babak[b]; if (B) { const [w, h] = saiz(B.foto.length); B.foto.forEach(f => { new Image().src = url(f, w, h); }); } };

  const LICIN = 'cubic-bezier(.62, .04, .16, 1)';
  /* arah 1: masuk dari kiri ke kanan. arah -1: dari kanan ke kiri. */
  const lukis = async (arah, shootBaharu) => {
    const no = ++tiket, el = buat(i, j), a = i, b = j, dulu = bingkai.lastElementChild;
    if (dulu) await muat(el);
    if (no !== tiket) return;
    const fokus = bingkai.contains(document.activeElement);
    $$('.kisah__lapis', bingkai).forEach(x => (x.inert = true));
    bingkai.append(el);
    if (fokus) $('button', el).focus({ preventScroll: true });
    const buang = () => { while (el.parentNode && el.previousElementSibling) el.previousElementSibling.remove(); };
    if (!dulu || !gerak()) buang();
    else {
      const masa = shootBaharu ? 1150 : 850, foto = $$('.kisah__foto', el);
      dulu.animate({ transform: ['none', `translateX(${arah * 5}%)`], opacity: [1, .45] }, { duration: masa, easing: LICIN, fill: 'forwards' });
      const siap = foto.map((f, k) => {
        const o = { duration: masa, delay: (arah > 0 ? k : foto.length - 1 - k) * 110, easing: LICIN, fill: 'backwards' };
        $('img', f).animate({ transform: [`translateX(${-arah * 16}%) scale(1.14)`, 'none'] }, o);
        /* Shoot baharu timbul daripada cahaya merah, seperti cetakan dalam bilik gelap. */
        if (shootBaharu) { const m = document.createElement('i'); m.className = 'kisah__merah'; f.append(m); m.animate({ opacity: [.7, .42, 0] }, { duration: masa, delay: o.delay, easing: 'ease-out', fill: 'both' }).finished.then(() => m.remove(), () => {}); }
        return f.animate({ clipPath: [arah > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)', 'inset(0)'] }, o).finished;
      });
      Promise.all(siap).then(buang, () => {});
    }
    if (b + 1 < C[a].babak.length) sedia(a, b + 1);
    sedia(a + 1, 0); sedia(a - 1, 0);
  };

  const ke = (a, b, arah = 1) => {
    a = mod(a, N); if (a === i && b === j) return;
    const awal = i < 0, tukar = a !== i, f = document.activeElement, fokus = tukar && !awal && (baris[i].contains(f) ? baris : satu[i].contains(f) ? satu : null); i = a; j = b; pinta++;
    const c = C[i], B = c.babak[j];
    if (tukar) {
      K.press(nav, $(`[data-shoot="${i}"]`, nav));
      [satu, baris, nama].forEach(s => s.forEach((x, k) => { x.classList.toggle('is-kini', k === i); x.inert = k !== i; }));
      cat.forEach((x, k) => x.classList.toggle('is-kini', k === i));
    }
    $$('button', baris[i]).forEach((x, k) => x.setAttribute('aria-pressed', String(k === j)));
    if (fokus) $$('button', fokus[i])[fokus === baris ? j : 0].focus({ preventScroll: true }); /* bahagian lama kini inert: fokus papan kekunci berpindah ke tempat yang sama dalam shoot baharu */
    putar(pemutar, j + 1, c.babak.length, arah);
    if (!awal) khabar.textContent = `${label(c)}, gambar ${j + 1} daripada ${c.babak.length}: ${B.foto.map(f => f.alt).join('. ')}`;
    lukis(arah, tukar);
    /* Lampu: merah seperti bilik gelap ketika shoot bertukar, kemudian menyala semula dan berayun sedikit. */
    if (!awal && tukar && gerak()) {
      $$('.lampu__cahaya', lampu).forEach(x => x.animate({ opacity: [1, .12, .12, .7, .45, 1], offset: [0, .1, .45, .6, .68, 1] }, { duration: 1250, easing: 'linear' }));
      $('.lampu__merah', lampu).animate({ opacity: [0, .95, .9, 0], offset: [0, .1, .5, 1] }, { duration: 1250 });
      lampu.animate({ rotate: [0, 2.4, -1.7, 1.1, -.6, 0].map(x => x * arah + 'deg') }, { duration: 2600, easing: 'ease-in-out' });
    }
  };
  /* Habis satu shoot, terus ke shoot seterusnya. */
  const langkahi = (n, arah) => { const b = j + n; if (b < 0) { const a = mod(i - 1, N); ke(a, C[a].babak.length - 1, arah); } else if (b >= C[i].babak.length) ke(i + 1, 0, arah); else ke(i, b, arah); };

  nav.addEventListener('click', e => { const b = e.target.closest('[data-shoot]'); if (b && +b.dataset.shoot !== i) ke(+b.dataset.shoot, 0, +b.dataset.shoot > i ? 1 : -1); });
  jalur.addEventListener('click', e => { const b = e.target.closest('[data-babak]'); if (b) ke(i, +b.dataset.babak, +b.dataset.babak > j ? 1 : -1); });
  $$('[data-kisah-langkah]', sect).forEach(b => b.addEventListener('click', () => langkahi(+b.dataset.kisahLangkah, -b.dataset.kisahLangkah)));
  $('.kisah', sect).addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n && !e.target.closest('[data-kisah-nav]')) { e.preventDefault(); langkahi(n, -n); } });

  /* Leret pada gambar besar. */
  let mula = null, baruLeret = false;
  bingkai.addEventListener('pointerdown', e => { baruLeret = false; if (e.isPrimary && e.button === 0) mula = [e.clientX, e.clientY]; });
  addEventListener('pointerup', e => {
    if (!mula || !e.isPrimary) return; const dx = e.clientX - mula[0], dy = e.clientY - mula[1]; mula = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { baruLeret = true; setTimeout(() => { baruLeret = false; }, 60); langkahi(dx < 0 ? 1 : -1, Math.sign(dx)); }
  });
  addEventListener('pointercancel', () => { mula = null; });

  /* ---------- Skrin penuh: gambar asal, tidak dipotong ---------- */
  const lb = $('[data-lb]'), lbImg = $('[data-lb-img]'), lbCap = $('[data-lb-cap]');
  let no = 0, dilihat = '';
  const babakFoto = (c, n) => { let k = n; return c.babak.findIndex(b => (k -= b.foto.length) < 0); };
  const papar = (n, arah = -1) => {
    const c = C[i], s = semua(c); no = mod(n, s.length); const f = s[no]; dilihat = f.img;
    lbImg.src = penuh(f); lbImg.alt = f.alt;
    lbCap.textContent = `${label(c)}, gambar ${no + 1} daripada ${s.length}`; putar($('[data-pemutar]', lb), no + 1, s.length, arah);
    [1, -1].forEach(d => { new Image().src = penuh(s[mod(no + d, s.length)]); });
  };
  const zum = (dari, hingga, buatnya) => {
    if (!document.startViewTransition || !gerak() || !dari || !hingga()) return buatnya();
    dari.style.viewTransitionName = 'gambar';
    const v = document.startViewTransition(() => { dari.style.viewTransitionName = ''; buatnya(); hingga().style.viewTransitionName = 'gambar'; });
    v.finished.finally(() => { const h = hingga(); if (h) h.style.viewTransitionName = ''; dari.style.viewTransitionName = ''; });
  };
  const buka = async img => {
    const s = semua(C[i]), n = s.findIndex(f => f.img === img); if (n < 0) return; /* lapisan lama, shoot sudah bertukar */
    const p = ++pinta, im = new Image(); im.src = penuh(s[n]);
    await Promise.race([im.decode().catch(() => {}), tidur(900)]);
    if (!lb.open && p === pinta) zum($(`.kisah__lapis:last-child [data-gambar="${img}"] img`, bingkai), () => lbImg, () => { if (p !== pinta || lb.open) return; papar(n); lb.showModal(); K.lock(true); });
  };
  const kecil = () => $(`.kisah__lapis:last-child [data-gambar="${semua(C[i])[no].img}"] img`, bingkai);
  const tutup = () => { if (lb.open) zum(lbImg, kecil, () => lb.close()); };
  bingkai.addEventListener('click', e => { const t = e.target.closest('.kisah__foto'); if (t && !baruLeret) buka(t.dataset.gambar); });
  $('[data-kisah-besarkan]').addEventListener('click', () => { const { foto } = C[i].babak[j]; buka((foto.find(f => f.img === dilihat) || foto[0]).img); });
  $('[data-lb-prev]').addEventListener('click', () => papar(no - 1, 1));
  $('[data-lb-next]').addEventListener('click', () => papar(no + 1));
  $('[data-lb-close]').addEventListener('click', tutup);
  lb.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  lb.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) papar(no + n, -n); });
  lb.addEventListener('close', () => { K.lock(false); ke(i, babakFoto(C[i], no), 1); });

  /* ---------- Tatalan: satu langkah, satu shoot ---------- */
  let langkah = 0, giliran = null;
  const ukur = () => {
    sect.classList.remove('is-panjang');
    if (lekat.scrollHeight > lekat.clientHeight + 2) sect.classList.add('is-panjang'); /* skrin terlalu pendek: tiada lekatan */
    langkah = getComputedStyle(lekat).position === 'sticky' ? (sect.offsetHeight - lekat.offsetHeight) / (N - 1) : 0;
  };
  const tatal = () => {
    if (langkah < 40) { giliran = null; return; }
    const g = had(-sect.getBoundingClientRect().top / langkah, 0, N - 1);
    if (giliran === null || i < 0) { giliran = Math.round(g); return; }
    if (Math.abs(g - giliran) <= .56) return;
    const dulu = giliran; giliran = Math.round(g); ke(i + giliran - dulu, 0, Math.sign(giliran - dulu));
  };
  addEventListener('scroll', tatal, { passive: true });
  let tangguh, lebar = 0;
  const semula = () => { clearTimeout(tangguh); tangguh = setTimeout(() => {
    const lama = langkah; ukur(); if (Math.abs(lama - langkah) > 1) giliran = null; tatal(); /* Lenis menukar kelas pada html setiap kali tatalan bermula dan berhenti: kiraan langkah mesti kekal */
    if (i >= 0 && lebar && Math.abs(bingkai.clientWidth - lebar) > 40) lukis(1, false); lebar = bingkai.clientWidth;
    if (Math.abs(lama - langkah) > 1) document.dispatchEvent(new Event('lensara:layout'));
  }, 80); };
  new ResizeObserver(semula).observe(bingkai);
  new MutationObserver(semula).observe(root, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', semula);
  document.fonts?.ready.then(semula);

  /* Gambar besar pertama dimuat hanya bila bahagian ini sudah dekat. */
  ukur();
  let dekat = false;
  const mulakan = () => { if (!dekat) { dekat = true; tatal(); if (i < 0) ke(giliran || 0, 0); } };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); mulakan(); } }, { rootMargin: '900px 0px' }).observe(sect);
  K.cerita = { ke, get kini() { return [i, j]; }, get lapis() { return bingkai.childElementCount; }, mulakan };
})();
