/* "Awak nak shoot apa?": lima gambar dalam satu bulatan. Yang dipilih tegak di tengah, jirannya condong dan berundur ke belakang.
   Tab, anak panah, klik pada jiran, leret, tetikus, pad sesentuh dan tatalan laman semuanya menukar satu angka sahaja: sasar.
   Gambar mengejar sasar dengan spring, jadi gerakan boleh dipintas pada bila-bila masa. Panel di bawah bertukar serta-merta. */
(() => {
  const K = window.LENSARA, root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sect = $('[data-putar]'), lekat = $('[data-lekat]', sect), pentas = $('[data-pentas]', sect), tab = $('[data-pilih]', sect);
  const foto = $$('[data-foto]', sect), panel = $$('[data-jenis]', sect), khabar = $('[data-khabar]', sect), N = foto.length;
  const gerak = () => root.classList.contains('motion');
  const had = (n, a, b) => Math.min(b, Math.max(a, n)), mod = n => ((n % N) + N) % N;
  const beza = d => { d = mod(d); return d > N / 2 ? d - N : d; }; /* jalan terdekat mengelilingi bulatan */

  const telefon = matchMedia('(max-width: 900px)');
  let x = 0, laju = 0, sasar = 0, condong = 0, buka = gerak() ? 0 : 1, dibuka = !gerak(), kini = -1;
  let lebar = 1, nampak = false, bingkai = 0, dulu = 0;
  let tx = 0, ty = 0, cx = 0, cy = 0; /* condong bingkai tengah mengikut tetikus: tujuan, dan nilai sekarang */

  /* Kad seterusnya berada di sebelah kiri, jadi menatal ke bawah membawa gambar dari kiri ke kanan. */
  const jarak = a => (a <= 1 ? .8 * a : .8 + (a - 1) * .54);
  const lukis = () => foto.forEach((f, i) => {
    const d = beza(i - x), a = Math.abs(d), s = -Math.sign(d), dekat = had(1 - a * 2, 0, 1); /* hanya bingkai di tengah yang mengikut tetikus */
    f.style.transform = `perspective(1150px) translate3d(${(s * jarak(a) * lebar * (.5 + .5 * buka)).toFixed(1)}px, 0, ${(-Math.min(a, 2.5) * lebar * .3).toFixed(1)}px) rotateY(${(-s * Math.min(40, a * 32) * buka + cx * 5 * dekat).toFixed(2)}deg) rotateX(${(-cy * 4 * dekat).toFixed(2)}deg)`;
    f.style.zIndex = 50 - Math.round(a * 10);
    f.style.opacity = had((2.42 - a) / .6, 0, 1).toFixed(3);
    if (telefon.matches && a < 1.2) f.style.setProperty('--cx', (50 + s * a * 90).toFixed(1) + '%'); /* tiada tetikus: cahaya melintasi bingkai semasa ia berpusing */
    f.style.setProperty('--kabus', (Math.min(a, 2) * .24).toFixed(3));
  });
  const detik = t => {
    const dt = Math.min(.05, (t - dulu) / 1000 || .016); dulu = t;
    if (dibuka && buka < 1) buka = Math.min(1, buka + (1 - buka) * (1 - Math.exp(-dt * 5)) + .002);
    if (!heret?.pegang) {
      const ke = sasar + condong;
      for (let baki = dt; baki > 0; baki -= 1 / 120) { const h = Math.min(baki, 1 / 120); laju += ((ke - x) * 74 - laju * 16.6) * h; x += laju * h; }
      if (Math.abs(ke - x) < .0008 && Math.abs(laju) < .004) { x = ke; laju = 0; }
    }
    const pudar = 1 - Math.exp(-dt * 9); cx += (tx - cx) * pudar; cy += (ty - cy) * pudar; if (Math.abs(tx - cx) + Math.abs(ty - cy) < .002) { cx = tx; cy = ty; }
    lukis();
    bingkai = nampak && (heret?.pegang || cx !== tx || cy !== ty || laju || x !== sasar + condong || dibuka && buka < 1) ? requestAnimationFrame(detik) : 0;
    if (!bingkai) pentas.classList.add('is-diam');
  };
  const jalan = () => {
    if (!gerak() || !nampak) { pentas.classList.add('is-diam'); cx = cy = tx = ty = 0; x = sasar; laju = 0; if (!gerak()) buka = 1; lukis(); return; }
    if (x !== sasar + condong || heret?.pegang) pentas.classList.remove('is-diam');
    if (!bingkai) { dulu = performance.now(); bingkai = requestAnimationFrame(detik); }
  };

  const tunjuk = () => {
    const i = mod(sasar); if (i === kini) return;
    const awal = kini < 0, f = document.activeElement, fokus = !awal && panel[kini].contains(f); kini = i;
    foto.forEach((f, k) => { f.classList.toggle('is-kini', k === i); f.classList.toggle('di-kanan', beza(k - i) < 0); f.setAttribute('aria-hidden', String(k !== i)); });
    panel.forEach((p, k) => { p.classList.toggle('is-kini', k === i); p.inert = k !== i; });
    if (fokus) $(f.matches('[data-book-session]') ? '[data-book-session]' : 'button', panel[i]).focus({ preventScroll: true }); /* panel lama kini inert */
    K.press(tab, $(`[data-ke="${i}"]`, tab));
    if (!awal) khabar.textContent = `${$('h3', panel[i]).textContent}, ${i + 1} daripada ${N}`;
  };
  const pusing = n => { sasar += n; condong = tx = ty = 0; tunjuk(); jalan(); };
  const pergi = i => pusing(beza(i - sasar));

  /* ---------- Butang, papan kekunci dan klik ---------- */
  tab.addEventListener('click', e => { const b = e.target.closest('[data-ke]'); if (b) pergi(+b.dataset.ke); });
  $$('[data-geser]', sect).forEach(b => {
    b.addEventListener('click', () => pusing(+b.dataset.geser));
    b.addEventListener('keydown', e => { const n = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (n) { e.preventDefault(); pusing(n); } });
  });

  /* ---------- Jari dan tetikus: gambar ikut tangan, dan meneruskan sedikit momentum bila dilepaskan ---------- */
  let heret = null, baruHeret = false;
  pentas.addEventListener('pointerdown', e => {
    baruHeret = false;
    if (!e.isPrimary || e.button) return;
    heret = { id: e.pointerId, px: e.clientX, py: e.clientY, x0: x, mula: sasar, pegang: false, jejak: [[e.timeStamp, e.clientX]] };
  });
  pentas.addEventListener('pointermove', e => {
    if (!heret || e.pointerId !== heret.id) return;
    if (!heret.pegang && e.pointerType === 'mouse' && !(e.buttons & 1)) { heret = null; return; } /* butang sudah dilepaskan di luar pentas */
    const dx = e.clientX - heret.px, dy = e.clientY - heret.py;
    if (!heret.pegang) {
      if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) { heret = null; return; } /* sedang menatal laman */
      if (Math.abs(dx) < 7) return;
      heret.pegang = true; heret.px = e.clientX; heret.x0 = x; laju = 0; condong = 0; /* bermula dari kedudukan sekarang, tanpa lompatan */
      pentas.setPointerCapture(e.pointerId); pentas.classList.add('is-heret');
      return jalan();
    }
    heret.jejak.push([e.timeStamp, e.clientX]); if (heret.jejak.length > 6) heret.jejak.shift();
    x = heret.x0 + dx / (lebar * .8);
    const baru = Math.round(x); if (baru !== sasar) { sasar = baru; tunjuk(); }
    jalan();
  });
  const lepas = e => {
    if (!heret || e.pointerId !== heret.id) return;
    const h = heret; heret = null;
    if (!h.pegang) return;
    baruHeret = true; pentas.classList.remove('is-heret');
    const [t0, x0] = h.jejak[0], tahan = e.timeStamp - h.jejak.at(-1)[0] > 90; /* berhenti dahulu sebelum melepaskan: tiada lontaran */
    const v = tahan ? 0 : (e.clientX - x0) / Math.max(16, e.timeStamp - t0) * 1000 / (lebar * .8);
    const ke = e.type === 'pointercancel' ? h.mula : Math.round(x + had(v * .16, -1.4, 1.4));
    laju = had(v, -7, 7); sasar = ke; tunjuk(); jalan();
  };
  pentas.addEventListener('pointerup', lepas);
  pentas.addEventListener('pointercancel', lepas);
  pentas.addEventListener('dragstart', e => e.preventDefault());
  pentas.addEventListener('click', e => { const f = !baruHeret && e.target.closest('[data-foto]'); if (f) pergi(foto.indexOf(f)); });

  /* Tetikus di atas bingkai tengah: bingkai condong ke arahnya, dan cahaya pada bingkai mengikutnya. Tiada pada skrin sentuh. */
  const tegak = () => { if (tx || ty) { tx = ty = 0; jalan(); } };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    pentas.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !gerak()) return;
      const f = foto[mod(sasar)];
      if (heret?.pegang || !f.contains(e.target)) return tegak();
      const p = pentas.getBoundingClientRect(), t = f.offsetHeight || 1;
      tx = had((e.clientX - p.left - p.width / 2) / (lebar / 2), -1, 1); ty = had((e.clientY - p.top - p.height / 2) / (t / 2), -1, 1);
      f.style.setProperty('--cx', ((tx + 1) * 50).toFixed(1) + '%'); f.style.setProperty('--cy', ((ty + 1) * 50).toFixed(1) + '%');
      jalan();
    });
    pentas.addEventListener('pointerleave', tegak);
  }

  /* Pad sesentuh, dua jari ke tepi: satu leret, satu gambar. Ekor leret yang panjang tidak dikira lagi. */
  let jumlah = 0, kunci = false, senyap;
  pentas.addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return;
    e.preventDefault(); e.stopPropagation();
    clearTimeout(senyap); senyap = setTimeout(() => { jumlah = 0; kunci = false; }, 150);
    if (kunci) return;
    jumlah -= e.deltaX * (e.deltaMode ? 32 : 1);
    if (Math.abs(jumlah) > 50) { kunci = true; pusing(Math.sign(jumlah)); }
  }, { passive: false });

  /* ---------- Tatalan laman (html.pin): setiap langkah memusing satu gambar ---------- */
  let langkah = 0, atas = 0, giliran = null, rehat;
  const ukur = () => {
    lebar = foto[0].offsetWidth || 1;
    /* Skrin yang terlalu pendek untuk seluruh bahagian: tiada lekatan, semuanya masih boleh ditekan dan dileret. */
    sect.classList.remove('is-panjang');
    if (lekat.scrollHeight > lekat.clientHeight + 2) sect.classList.add('is-panjang');
    const gaya = getComputedStyle(sect);
    langkah = getComputedStyle(lekat).position === 'sticky' ? (sect.offsetHeight - lekat.offsetHeight - parseFloat(gaya.paddingBottom)) / (N - 1) : 0;
    atas = sect.getBoundingClientRect().top + scrollY;
    lukis();
  };
  const tatal = () => {
    if (!langkah || langkah < 40) { giliran = null; return; }
    atas = sect.getBoundingClientRect().top + scrollY;
    const g = had((scrollY - atas) / langkah, 0, N - 1);
    if (giliran === null) { giliran = Math.round(g); return; }
    const dulunya = giliran;
    if (Math.abs(g - giliran) > .56) giliran = Math.round(g); /* lebih sedikit daripada separuh, supaya tidak berulang-alik di sempadan */
    clearTimeout(rehat);
    if (heret?.pegang) return;
    condong = had(g - giliran, -.5, .5) * .34; /* gambar mula condong sebelum bertukar, dan tegak semula bila tatalan berhenti */
    rehat = setTimeout(() => { condong = 0; jalan(); }, 130);
    if (giliran !== dulunya) { sasar += giliran - dulunya; tunjuk(); }
    jalan();
  };
  addEventListener('scroll', tatal, { passive: true });

  new IntersectionObserver(([e]) => { nampak = e.isIntersecting; sect.classList.toggle('is-dekat', nampak); jalan(); }, { rootMargin: '120px 0px' }).observe(sect);
  const pembuka = new IntersectionObserver(([e]) => { if (e.isIntersecting) { pembuka.disconnect(); dibuka = true; sect.classList.add('is-buka'); jalan(); } }, { threshold: .35 });
  pembuka.observe(pentas);
  let tangguh;
  const semula = () => { clearTimeout(tangguh); tangguh = setTimeout(() => { const lama = langkah; ukur(); if (Math.abs(lama - langkah) > 1) giliran = null; tatal(); if (Math.abs(lama - langkah) > 1) document.dispatchEvent(new Event('lensara:layout')); }, 60); };
  new ResizeObserver(semula).observe(pentas);
  new MutationObserver(semula).observe(root, { attributes: true, attributeFilter: ['class'] }); /* motion dan pin dihidupkan atau dimatikan */
  addEventListener('resize', semula);
  document.fonts?.ready.then(semula);

  tunjuk(); ukur(); tatal();
  sect.classList.add('is-sedia');
  K.putar = { ke: pergi, get kini() { return mod(sasar); }, get diam() { return !bingkai; } };
})();
