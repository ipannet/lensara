/* Halaman status pelanggan. Alamatnya /status/#<kod>: kod rahsia selepas # tidak dihantar kepada pelayan laman, dan hanya diberi kepada pangkalan data.
   Ayat datang daripada ayat.js. Pautan yang salah, diteka atau sudah dipadam menerima jawapan yang sama. */
(() => {
  const K = window.LENSARA, G = K.gudang, C = K.sambungan;
  const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const SEGAR = 120e3, HAD = 15e3;
  const LAKAR = '<svg class="lakar-s" viewBox="0 0 220 120" width="264" height="144" aria-hidden="true"><path pathLength="1" d="M58 22c26-3 45 14 46 37 1 24-17 41-41 41-23 0-40-16-41-38-1-22 14-38 36-40Z"/><path pathLength="1" d="M61 31c18-2 33 10 34 28 0 17-13 31-31 31-17 0-30-12-31-29 0-16 11-29 28-30Z"/><path pathLength="1" d="M95 86c9 6 16 12 26 21l8-7c-9-9-16-15-26-21"/><path pathLength="1" d="M128 44c18-1 48-2 66-1 1 14 1 32-1 47-17 1-34 1-50 0"/><path pathLength="1" d="M142 57c12-1 25-1 38 0 0 7 0 13-1 20-10 1-21 1-32 0"/></svg>';
  let kod = '', data = null, no = 0, kemas = 0, putus = false, html = '', cap = '', jaga = null;

  /* Kandungan diganti sekali gus, jadi fokus papan kekunci dikembalikan ke butang yang sama. */
  const lukis = x => {
    if (x === html) return false;
    const u = $('#utama'), a = document.activeElement, dalam = a !== u && u.contains(a), n = dalam && [...a.attributes].find(y => /^data-(salin|kalendar|ulang)$/.test(y.name));
    html = x; jaga?.disconnect(); u.innerHTML = x;
    if (dalam) (n && $(`[${n.name}="${n.value}"]`) || u).focus({ preventScroll: true });
    return true;
  };
  const gerak = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Gerakan hanya bila ada sesuatu yang baharu untuk dilihat: kali pertama dibuka, atau bila keadaan tempahan berubah. Kemas kini senyap tidak menggerakkan apa-apa. */
  const masuk = baharu => {
    const w = $('.helaian, .semak'); if (!w || !baharu || !gerak()) return;
    w.classList.add('masuk');
    const j = $('.jalan'); if (!j) return;
    /* Garis langkah terisi hingga ke langkah sekarang bila ia mula kelihatan. */
    j.classList.add('tunggu-lihat');
    jaga = new IntersectionObserver(x => x.forEach(e => { if (e.isIntersecting) { jaga.disconnect(); j.classList.add('dilihat'); } }), { threshold: .05 });
    jaga.observe(j);
  };
  /* Kiraan masa deposit, di luar lukis() supaya fokus dan gerakan tidak terganggu setiap minit. */
  let tepat;
  const kira = () => {
    clearTimeout(tepat);
    const t = $('[data-hingga]'); if (!t) return;
    const kini = Date.now(), habis = Date.parse(t.dataset.hingga);
    if (habis <= kini) return papar(); /* tempoh baru sahaja tamat: tarik balik arahan membayar tanpa menunggu talian */
    if (habis - kini < 31e3) tepat = setTimeout(kira, habis - kini + 20); /* jangan tunggu pusingan 30 saat yang seterusnya */
    t.textContent = K.tinggal(t.dataset.hingga, kini);
  };
  const waktu = penuh => K.aturan({ kini: () => Date.now(), tetapan: {}, semua: () => [] })[penuh ? 'saat' : 'jam'](new Date(kemas).toISOString());
  const pesan = (tajuk, isi, butang) => { document.title = 'Status tempahan Lensara'; $('#kemas').textContent = ''; lukis(`<div class="wrap pesan">${LAKAR}<h1>${tajuk}</h1>${isi.map(x => `<p>${x}</p>`).join('')}${butang}</div>`); };
  /* Tiada pautan rahsia: buka dengan nombor tempahan dan nombor telefon. Halaman ini tidak menyimpan apa-apa yang ditaip. */
  const borang = () => {
    document.title = 'Semak tempahan Lensara'; $('#kemas').textContent = '';
    lukis(`<div class="wrap semak"><div class="semak__kata"><h1>Semak tempahan awak</h1><p>Tiada akaun diperlukan. Isi nombor tempahan dan nombor telefon yang awak guna semasa menempah.</p>${LAKAR}</div>
      <form class="lembar semak__borang" id="semak" novalidate><div class="semak__kertas">
        <div class="field"><label for="s-no">Nombor tempahan</label><input id="s-no" name="no" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="cth. LS-482913" required aria-describedby="b-no e-no"><p class="petua" id="b-no">Nombor ini keluar selepas borang tempahan dihantar.</p><p class="err" id="e-no"></p></div>
        <div class="field"><label for="s-tel">Nombor telefon</label><input id="s-tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="40" placeholder="cth. 01X-XXX XXXX" required aria-describedby="e-tel"><p class="err" id="e-tel"></p></div>
        <div class="semak__hasil" role="alert"></div><button class="btn">Semak tempahan</button></div>
        <p class="semak__lupa">Hilang nombor tempahan? ${C.cubaan ? (C.emel ? 'Buka pautan dalam e-mel pengesahan awak.' : 'Pautan status keluar selepas borang dihantar.') : `Buka pautan status dalam ${C.emel ? 'e-mel atau ' : ''}mesej WhatsApp kami.`}</p></form></div>`);
    cap = ''; masuk(true);
  };
  const semak = async f => {
    if (f.ariaBusy === 'true') return;
    const no = f.no.value.trim(), tel = f.tel.value.replace(/[\s()-]/g, ''), kata = (x, y) => { $('.semak__hasil').innerHTML = `<p><strong>${x}</strong></p><p>${y}</p>`; };
    const salah = [[f.no, !no ? 'Isi nombor tempahan.' : /^(?:LS)?[\s-]*[1-9]\d{5}$/i.test(no) ? '' : 'Semak nombor ini. Contoh bentuk: LS-482913.'],
      [f.tel, !tel ? 'Isi nombor telefon.' : /^(?:\+?60|0)(?:1\d{8,9}|3\d{8}|[4-9]\d{7})$/.test(tel) ? '' : 'Semak nombor ini. Contoh bentuk: 01X-XXX XXXX atau +60 1X-XXX XXXX.']];
    $('.semak__hasil').textContent = '';
    for (const [e, x] of salah) { $('#e-' + e.name).textContent = x; x ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid'); }
    const mula = salah.find(x => x[1]); if (mula) return mula[0].focus();
    const b = f.querySelector('.btn'); f.ariaBusy = 'true'; f.no.readOnly = f.tel.readOnly = true; b.textContent = 'Sedang menyemak';
    let had, x;
    try { x = await Promise.race([G.cari(no, tel), new Promise((_, t) => { had = setTimeout(() => t(new Error('lambat')), HAD); })]); } catch { /* x kekal kosong */ }
    clearTimeout(had);
    if (!f.isConnected) return; /* pautan lain sudah dibuka */
    f.ariaBusy = 'false'; f.no.readOnly = f.tel.readOnly = false; b.textContent = 'Semak tempahan';
    if (x?.kod) return void (location.hash = x.kod);
    if (x?.sebab === 'kerap') return kata('Terlalu banyak cubaan yang salah.', 'Tunggu 10 minit, kemudian cuba lagi. Kalau awak ada pautan status, buka pautan itu terus kerana ia tidak dikunci.');
    if (x?.sebab === 'tiada') return kata('Tiada tempahan yang sepadan.', `Semak nombor tempahan dan nombor telefon sekali lagi.${C.cubaan ? ` Ini laman percubaan: tempahan dipadam selepas ${C.simpan} hari.` : ''}`);
    kata('Tempahan tidak dapat disemak sekarang.', 'Tempahan awak tidak terjejas. Semak internet, kemudian tekan Semak tempahan sekali lagi.');
  };
  const TEMPAH = '<a class="btn" href="../#tempah">Tempah tarikh</a>';
  const tiada = () => pesan('Pautan ini tidak membuka mana-mana tempahan', ['Semak sama ada seluruh pautan sudah disalin. Awak juga boleh menyemak dengan nombor tempahan dan nombor telefon.', ...(C.cubaan ? [`Ini laman percubaan: tempahan dipadam selepas ${C.simpan} hari.`] : [])], '<a class="btn" href="./">Semak tempahan</a>');

  const papar = () => {
    const x = K.ayatStatus(data, { kini: () => Date.now(), cubaan: C.cubaan, setakat: putus ? waktu(true) : '' }), b = x.bayar;
    document.title = `${x.tajuk} (${data.rujukan})`;
    const pautan = x.tindakan ? `<a class="btn" href="${esc(x.tindakan.url)}"${x.tindakan.luar ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(x.tindakan.teks)}</a>` : x.ulang ? '<button type="button" class="btn" data-ulang>Kemas kini halaman</button>' : '';
    const m = x.muka, tarikh = `${m.nama}, ${m.hari} ${m.bulan}, ${m.masa}${m.hingga ? `. ${m.hingga}` : ''}`;
    const berubah = lukis(`<div class="wrap helaian">
      <section class="jawab"><h1>${esc(x.tajuk)}</h1>${x.isi.map(i => `<p>${esc(i)}</p>`).join('')}</section>
      <div class="lembar">
        <section class="buat ${x.buat.awak ? 'buat--awak' : ''}" aria-labelledby="buat-t"><h2 id="buat-t">Awak perlu buat</h2>
          ${b ? `<p class="buat__teks">Bayar ${esc(b.label.toLowerCase())}</p><p class="buat__rm">${esc(b.jumlah)}</p><p class="buat__had">${esc(b.sebelum)}</p>${x.tempoh ? `<p class="tempoh" data-hingga="${esc(x.tempoh.hingga)}"></p>` : ''}` : `<p class="buat__teks">${esc(x.buat.teks)}</p>`}${x.buat.nota ? `<p class="buat__nota">${esc(x.buat.nota)}</p>` : ''}${pautan}</section>
        <section class="butiran" aria-labelledby="butir-t"><h2 id="butir-t">Tempahan awak</h2>
          <dl>${[['Nombor', data.rujukan], ['Tarikh', tarikh], ...x.butir].map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
        ${x.langkah.length ? `<section class="perjalanan" aria-labelledby="jalan-t"><h2 id="jalan-t">Perjalanan tempahan</h2><ol class="jalan">${x.langkah.map(l => `<li class="is-${l.keadaan}" ${l.keadaan === 'sekarang' ? 'aria-current="step"' : ''}><b>${esc(l.nama)}</b><span class="sr">${l.keadaan === 'sudah' ? 'sudah' : l.keadaan === 'sekarang' ? 'langkah sekarang' : 'belum'}</span>${l.nota ? `<span>${esc(l.nota)}</span>` : ''}</li>`).join('')}</ol></section>` : ''}
      </div>
      <section class="simpan" aria-labelledby="simpan-t"><div><h2 id="simpan-t">Simpan pautan ini</h2><p>Buka semula pada bila-bila masa. Sesiapa yang ada pautan ini boleh melihat halaman ini.</p><p class="salin" role="status"></p></div><div class="deret-s"><button type="button" class="btn btn--garis" data-salin>Salin pautan</button>${x.kalendar ? '<button type="button" class="btn btn--garis" data-kalendar>Simpan dalam kalendar</button>' : ''}</div></section></div>`);
    const ini = `${kod} ${x.tajuk} ${x.cap.teks}`; if (berubah) masuk(ini !== cap); $('#beritahu').textContent = cap && ini !== cap ? x.tajuk : ''; cap = ini; kira();
    $('#kemas').textContent = putus ? `Tiada sambungan. Maklumat setakat ${waktu(true)}.` : `Dikemas kini ${waktu()}.`;
  };

  /* Jawapan untuk pautan lama tidak boleh menimpa pautan yang baru dibuka. */
  const muat = async senyap => {
    const n = ++no;
    if (!senyap) { data = null; lukis('<p class="muat" role="status">Membuka tempahan</p>'); $('#kemas').textContent = ''; }
    let had;
    try {
      /* Bacaan sahaja, jadi selamat diulang: satu gangguan sekejap dicuba sekali lagi sebelum ralat ditunjuk. */
      const baca = G.status(kod).catch(async e => { await new Promise(r => setTimeout(r, 1200)); if (n !== no) throw e; return G.status(kod); });
      const x = await Promise.race([baca, new Promise((_, t) => { had = setTimeout(() => t(new Error('lambat')), HAD); })]);
      if (n !== no) return;
      data = x; kemas = Date.now(); putus = false;
      data ? papar() : tiada();
    } catch {
      if (n !== no) return;
      if (data) { putus = true; return papar(); }
      pesan('Tempahan tidak dapat dibuka sekarang', ['Tempahan awak tidak terjejas. Semak internet, kemudian cuba lagi.'], '<button type="button" class="btn" data-ulang>Cuba lagi</button>');
    } finally { clearTimeout(had); }
  };
  const mula = () => {
    kod = location.hash.slice(1); no++; data = null; cap = '';
    if (!G.status) return pesan('Halaman ini belum disambung', ['Laman contoh ini tidak menyimpan tempahan, jadi tiada status untuk ditunjuk.'], TEMPAH);
    if (!kod) return borang();
    /^[0-9a-f]{32}$/.test(kod) ? muat() : tiada();
  };
  const segar = () => { if (!data || document.hidden) return; Date.now() - kemas >= SEGAR ? muat(true) : papar(); };

  document.addEventListener('click', async e => {
    /* Alamat selepas # ialah kod tempahan, jadi pautan langkau tidak boleh menukarnya. */
    if (e.target.closest('.skip')) { e.preventDefault(); return $('#utama').focus(); }
    const b = e.target.closest('button'); if (!b) return;
    if ('ulang' in b.dataset) return muat(!!data);
    const kata = x => { $('.salin').textContent = x; };
    if ('salin' in b.dataset) try { await navigator.clipboard.writeText(location.href); kata('Pautan disalin.'); b.classList.add('sudah'); setTimeout(() => b.classList.remove('sudah'), 2200); } catch { kata('Tidak dapat disalin. Salin alamat di bahagian atas pelayar.'); }
    if ('kalendar' in b.dataset) {
      const x = K.ayatStatus(data, { kini: () => Date.now() }).kalendar; if (!x) return papar();
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([x], { type: 'text/calendar' })), download: `lensara-${data.rujukan}.ics` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); kata('Fail kalendar dimuat turun. Buka fail itu untuk menyimpannya.');
    }
  });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'semak') semak(e.target); });
  addEventListener('hashchange', mula);
  addEventListener('online', () => data && muat(true));
  document.addEventListener('visibilitychange', () => { kira(); segar(); });
  setInterval(() => { kira(); segar(); }, 30e3);
  if (C.cubaan) $('#nota').textContent = 'Laman percubaan: tiada shoot atau bayaran sebenar.';
  mula();
})();
