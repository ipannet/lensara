/* Kalendar dalam borang tempahan. Data datang dari K.gudang, peraturan dari K.slot (gudang.js). */
(() => {
  const K = window.LENSARA;
  const { NOTIS, hariIni, iso, tarikh, tambah, perlu, mula, semak } = K.slot;
  const BULAN_DEPAN = 12, TUNGGU = 8000;
  const SEBUT = { kosong: 'kosong', sedikit: 'tinggal sedikit', penuh: 'penuh' };
  const SEHARI = ['Pagi hingga petang', 'Petang hingga malam'], SATU = ['Pagi', 'Petang', 'Malam'];
  const tulis = (s, o) => tarikh(s).toLocaleDateString('ms-MY', o);
  const penuhnya = s => tulis(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  K.masa = (janji, ms) => new Promise((ya, tidak) => {
    const t = setTimeout(() => tidak(new Error('masa tamat')), ms);
    Promise.resolve(janji).then(v => { clearTimeout(t); ya(v); }, e => { clearTimeout(t); tidak(e); });
  });

  /* kotak: the fieldset. borang: its form. gerak(): may things move? ubah(): the time was set or cleared here, not by hand. */
  K.kalendar = ({ kotak, borang, gerak, ubah }) => {
    const $ = s => kotak.querySelector(s);
    const input = $('#b-date'), badan = $('[data-kal-hari]'), nama = $('[data-kal-nama]'), muka = $('[data-kal-muka]');
    const waktu = [...kotak.querySelectorAll('[name="time"]')], pesan = $('#e-date'), nota = $('[data-kal-nota]');
    const ke = [...kotak.querySelectorAll('[data-kal-ke]')];
    const simpan = new Map(); /* month -> diary */
    let bulan, fokus, manual = false, tiket = 0;

    /* Worked out on use, not on load: the page may stay open past midnight. */
    const awal = () => tambah(hariIni(), NOTIS);
    const akhir = () => { const d = tarikh(awal()); return iso(new Date(d.getFullYear(), d.getMonth() + BULAN_DEPAN + 1, 0)); };
    const awalBulan = s => s.slice(0, 8) + '01';
    const geserBulan = (s, n) => { const d = tarikh(s); return iso(new Date(d.getFullYear(), d.getMonth() + n, 1)); };
    const hujung = s => tambah(geserBulan(s, 1), -1);
    const jadual = () => simpan.get(bulan);
    const kehendak = () => perlu(borang.elements.choice.value);
    const siapa = () => borang.elements.who.value;
    const hujungnya = hari => tambah(hari, kehendak().hari - 1); /* last day the choice takes */
    const lihat = hari => {
      if (hari < awal() || hujungnya(hari) > akhir()) return { boleh: [], keadaan: 'luar' };
      const j = simpan.get(awalBulan(hari));
      return j ? semak(j, hari, kehendak(), siapa()) : { boleh: [], keadaan: 'tunggu' };
    };

    let hidup = false, muatan = null; /* muatan: the diary reading now on its way */
    const beritahu = () => { if (hidup) ubah(); };
    const had = () => { input.min = awal(); input.max = akhir(); };

    function lukisBulan() {
      const ikut = input.value && kehendak().hari === 2 ? tambah(input.value, 1) : ''; /* second day of a two-day package */
      const pertama = tarikh(bulan), kosong = (pertama.getDay() + 6) % 7, n = +hujung(bulan).slice(8), sel = [];
      for (let i = 0; i < 42; i++) {
        const d = i - kosong + 1;
        if (d < 1 || d > n) { sel.push('<td></td>'); continue; }
        const h = bulan.slice(0, 8) + String(d).padStart(2, '0'), k = lihat(h).keadaan, pilih = h === input.value;
        const sebut = penuhnya(h) + (SEBUT[k] ? ', ' + SEBUT[k] : k === 'luar' ? ', tidak dibuka' : '') + (h === ikut ? ', hari kedua pakej awak' : '');
        sel.push(`<td role="gridcell" aria-selected="${pilih}"><button type="button" class="hari hari--${k}${h === ikut ? ' hari--ikut' : ''}" data-hari="${h}" tabindex="${h === fokus ? 0 : -1}" aria-label="${sebut}"${SEBUT[k] && k !== 'penuh' ? '' : ' aria-disabled="true"'}><b>${d}</b>${SEBUT[k] ? `<svg aria-hidden="true"><use href="#k-${k}"/></svg>` : ''}</button></td>`);
      }
      badan.innerHTML = Array.from({ length: 6 }, (_, r) => `<tr>${sel.slice(r * 7, r * 7 + 7).join('')}</tr>`).join('');
      nama.textContent = tulis(bulan, { month: 'long', year: 'numeric' });
      ke[0].setAttribute('aria-disabled', String(bulan <= awalBulan(awal())));
      ke[1].setAttribute('aria-disabled', String(bulan >= awalBulan(akhir())));
      const ada = badan.querySelector('.hari--kosong, .hari--sedikit');
      nota.textContent = !jadual() ? 'Menyemak jadual…' : ada ? '' : 'Tiada tarikh kosong bulan ini untuk pilihan awak. Cuba bulan depan atau jurugambar lain.';
    }

    const bulannya = (a, b) => { const y = { month: 'long', year: 'numeric' }; return !b || awalBulan(a) === awalBulan(b) ? tulis(a, y) : `${tulis(a, a.slice(0, 4) === b.slice(0, 4) ? { month: 'long' } : y)} dan ${tulis(b, y)}`; };

    /* The tear-off page: the chosen day, and which parts of it are still free. */
    function lukisHari(selak) {
      const h = input.value, sah = h && !isNaN(tarikh(h)), p = kehendak(), kini = sah && !manual ? lihat(h) : null, ada = kini && kini.keadaan !== 'tunggu' ? kini.boleh : mula(p), dulu = waktu.findIndex(r => r.checked);
      const dua = p.hari === 2 && sah ? tambah(h, 1) : '';
      const isi = sah
        ? `<span>${tulis(h, { weekday: 'long' })}${dua ? ' dan ' + tulis(dua, { weekday: 'long' }) : ''}</span><b>${+h.slice(8)}${dua ? `<i>dan</i>${+dua.slice(8)}` : ''}</b><span>${bulannya(h, dua)}</span>`
        : `<span class="kal__belum">${manual ? '' : 'Pilih satu tarikh dalam kalendar. '}Paling awal ${NOTIS} hari dari sekarang.</span>`;
      if (muka._isi !== isi) muka.innerHTML = muka._isi = isi; /* read out only when it changes */
      kotak.classList.toggle('is-ada', !!sah || manual);
      waktu.forEach((r, i) => {
        const guna = mula(p).includes(i);
        r.parentElement.hidden = !guna;
        r.nextElementSibling.textContent = (p.bahagian === 2 ? SEHARI : SATU)[i] || '';
        r.disabled = !guna || !ada.includes(i);
        if (r.disabled) r.checked = false;
      });
      if (selak && dulu < 0 && ada.length === 1) waktu[ada[0]].checked = true; /* only when a day is pressed: a time already chosen is never swapped for another */
      if (waktu.findIndex(r => r.checked) !== dulu) beritahu();
      if (selak && gerak()) muka.animate([{ transform: 'perspective(600px) rotateX(-64deg)', opacity: .2 }, { transform: 'perspective(600px) rotateX(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.23, 1, .32, 1)' });
    }

    const tukarCara = m => {
      if (manual === m) return;
      manual = m;
      kotak.classList.toggle('is-manual', m);
      document.dispatchEvent(new CustomEvent('lensara:layout'));
    };

    /* t: which visit asked. An answer that comes after the reader has moved on is thrown away. */
    async function muat(b, t) {
      try {
        /* one day into the next month: a two-day package can start on the last day */
        const j = await K.masa(K.gudang.jadual(b, tambah(hujung(b), 1)), TUNGGU);
        if (t !== tiket) return false;
        simpan.set(b, j);
        return true;
      } catch {
        if (t === tiket) { const dalam = $('.kal__bulan').contains(document.activeElement); tukarCara(true); lukisHari(); if (dalam) input.focus({ preventScroll: true }); }
        return false;
      }
    }

    async function buka(b, arah = 0, ambilFokus = false) {
      const t = ++tiket, dari = awalBulan(awal()), hingga = awalBulan(akhir());
      bulan = b < dari ? dari : b > hingga ? hingga : b;
      if (!fokus || awalBulan(fokus) !== bulan) fokus = input.value && awalBulan(input.value) === bulan ? input.value : bulan < awal() ? awal() : bulan;
      had();
      lukisBulan();
      if (arah && gerak()) badan.animate([{ transform: `translateX(${arah * 28}px)`, opacity: .15 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.23, 1, .32, 1)' });
      if (ambilFokus) keFokus();
      if (jadual()) return;
      muatan = muat(bulan, t);
      if (await muatan) { const dalam = badan.contains(document.activeElement); lukisBulan(); lukisHari(); if (dalam) keFokus(); }
    }
    const keFokus = () => { const b = badan.querySelector('[tabindex="0"]'); if (b) b.focus({ preventScroll: true }); };

    const pergi = (h, f) => {
      fokus = h < awal() ? awal() : h > akhir() ? akhir() : h;
      const b = awalBulan(fokus);
      if (b !== bulan) return buka(b, b > bulan ? 1 : -1, f);
      const lama = badan.querySelector('[tabindex="0"]'), baru = badan.querySelector(`[data-hari="${fokus}"]`);
      if (lama) lama.tabIndex = -1;
      baru.tabIndex = 0;
      if (f) baru.focus({ preventScroll: true });
    };

    badan.addEventListener('click', e => {
      const b = e.target.closest('[data-hari]');
      if (!b) return;
      pergi(b.dataset.hari, true);
      if (b.getAttribute('aria-disabled') === 'true' || !lihat(b.dataset.hari).boleh.length) return;
      input.value = b.dataset.hari;
      lukisBulan();
      lukisHari(true);
      keFokus();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    badan.addEventListener('keydown', e => {
      const b = e.target.closest('[data-hari]');
      if (!b || e.altKey || e.ctrlKey || e.metaKey) return;
      const h = b.dataset.hari, w = (tarikh(h).getDay() + 6) % 7, hariBulan = +h.slice(8);
      const lompat = n => { const t = geserBulan(h, n), m = +hujung(t).slice(8); return t.slice(0, 8) + String(Math.min(hariBulan, m)).padStart(2, '0'); };
      const ke = { ArrowLeft: () => tambah(h, -1), ArrowRight: () => tambah(h, 1), ArrowUp: () => tambah(h, -7), ArrowDown: () => tambah(h, 7), Home: () => tambah(h, -w), End: () => tambah(h, 6 - w), PageUp: () => lompat(-1), PageDown: () => lompat(1) }[e.key];
      if (!ke) return;
      e.preventDefault();
      pergi(ke(), true);
    });
    ke.forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      fokus = null;
      buka(geserBulan(bulan, +b.dataset.kalKe), +b.dataset.kalKe);
    }));
    $('[data-kal-cuba]').addEventListener('click', async e => { const b = e.currentTarget; await api.segar(); if (![document.body, b].includes(document.activeElement)) return; if (manual) b.focus({ preventScroll: true }); else keFokus(); });
    input.addEventListener('input', () => { if (manual) lukisHari(); });

    const api = {
      get manual() { return manual; },
      had,
      /* Another session, package or photographer: the same diary, read again. */
      semula() {
        if (manual) { lukisHari(); return; }
        const h = input.value, dalam = badan.contains(document.activeElement);
        if (h && simpan.has(awalBulan(h)) && !lihat(h).boleh.length) {
          input.value = '';
          pesan.textContent = `${tulis(h, { day: 'numeric', month: 'long' })} penuh untuk pilihan baharu ini. Pilih tarikh lain.`;
        }
        lukisBulan();
        lukisHari();
        if (dalam) keFokus();
        if (h !== input.value) beritahu();
      },
      /* Read everything from the start: after a failure, or when a date has just gone. */
      async segar(buang) {
        simpan.clear();
        if (buang) input.value = '';
        tukarCara(false);
        fokus = input.value || null;
        lukisHari();
        await buka(awalBulan(input.value || bulan || awal()));
        if (!manual) api.semula();
      },
      hujung: () => hujungnya(input.value),
      /* Wait for the reading that will say whether the chosen day is free. */
      async siap() {
        for (let m; !manual && input.value && lihat(input.value).keadaan === 'tunggu' && m !== muatan;) await (m = muatan);
      },
      /* The day, and the part that is ticked, are still free. While the diary is on its way the server has the last word. */
      sah() {
        if (manual) return true;
        const x = lihat(input.value), r = waktu.findIndex(w => w.checked);
        return x.keadaan === 'tunggu' || (r < 0 ? !!x.boleh.length : x.boleh.includes(r));
      },
      fokus() { if (manual) { input.focus(); return; } keFokus(); if (pesan.textContent) pesan.scrollIntoView({ block: 'end' }); }, /* the message sits under the calendar: bring both into view */
      sebut() {
        const h = input.value;
        if (!h || isNaN(tarikh(h))) return '';
        const p = kehendak(), r = waktu.findIndex(x => x.checked);
        const t = p.hari === 2 ? `${tulis(h, { day: 'numeric', month: 'long', ...(h.slice(0, 4) === tambah(h, 1).slice(0, 4) ? {} : { year: 'numeric' }) })} dan ${tulis(tambah(h, 1), { day: 'numeric', month: 'long', year: 'numeric' })}` : penuhnya(h);
        return t + (r < 0 ? '' : ', ' + (p.bahagian === 2 ? SEHARI : SATU)[r].toLowerCase());
      }
    };
    kotak.classList.add('is-hidup');
    lukisHari();
    hidup = true;
    /* Nearly the end of the month: open on the next one. The last few days are one press back. */
    buka(awalBulan(tambah(awal(), 6)));
    return api;
  };
})();
