/* Halaman status pelanggan. Alamatnya /status/#<kod>: kod rahsia selepas # tidak dihantar kepada pelayan laman, dan hanya diberi kepada pangkalan data.
   Ayat datang daripada ayat.js. Pautan yang salah, diteka atau sudah dipadam menerima jawapan yang sama. */
(() => {
  const K = window.LENSARA, G = K.gudang, C = K.sambungan;
  const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const SEGAR = 120e3, HAD = 15e3;
  const LAKAR = '<svg class="lakar-s" viewBox="0 0 220 120" width="264" height="144" aria-hidden="true"><path d="M58 22c26-3 45 14 46 37 1 24-17 41-41 41-23 0-40-16-41-38-1-22 14-38 36-40Z"/><path d="M61 31c18-2 33 10 34 28 0 17-13 31-31 31-17 0-30-12-31-29 0-16 11-29 28-30Z"/><path d="M95 86c9 6 16 12 26 21l8-7c-9-9-16-15-26-21"/><path d="M128 44c18-1 48-2 66-1 1 14 1 32-1 47-17 1-34 1-50 0"/><path d="M142 57c12-1 25-1 38 0 0 7 0 13-1 20-10 1-21 1-32 0"/></svg>';
  let kod = '', data = null, no = 0, kemas = 0, putus = false, html = '';

  const lukis = x => { if (x !== html) { html = x; $('#utama').innerHTML = x; } };
  const waktu = penuh => K.aturan({ kini: () => Date.now(), tetapan: {}, semua: () => [] })[penuh ? 'saat' : 'jam'](new Date(kemas).toISOString());
  const pesan = (tajuk, isi, butang) => { document.title = 'Status tempahan Lensara'; $('#kemas').textContent = ''; lukis(`<div class="wrap pesan">${LAKAR}<h1>${tajuk}</h1>${isi.map(x => `<p>${x}</p>`).join('')}${butang}</div>`); };
  const TEMPAH = '<a class="btn" href="../#tempah">Tempah tarikh</a>';
  const tiada = () => pesan('Pautan ini tidak membuka mana-mana tempahan', ['Semak sama ada seluruh pautan sudah disalin. Pautan yang betul ada dalam mesej WhatsApp kami.', ...(C.cubaan ? [`Ini laman percubaan: tempahan dipadam selepas ${C.simpan} hari.`] : [])], TEMPAH);

  const papar = () => {
    const x = K.ayatStatus(data, { kini: () => Date.now(), cubaan: C.cubaan, setakat: putus ? waktu(true) : '' }), b = x.bayar;
    document.title = `${x.tajuk} (${data.rujukan})`;
    const pautan = x.tindakan ? `<a class="btn" href="${esc(x.tindakan.url)}"${x.tindakan.luar ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(x.tindakan.teks)}</a>` : x.ulang ? '<button type="button" class="btn" data-ulang>Kemas kini halaman</button>' : '';
    lukis(`<div class="wrap helaian">
      <section class="jawab"><h1>${esc(x.tajuk)}</h1>${x.isi.map(i => `<p>${esc(i)}</p>`).join('')}</section>
      <section class="buat ${x.buat.awak ? 'buat--awak' : ''}" aria-labelledby="buat-t"><h2 id="buat-t">Awak perlu buat</h2>
        ${b ? `<p class="buat__teks">Bayar ${esc(b.label.toLowerCase())}</p><p class="buat__rm">${esc(b.jumlah)}</p><p class="buat__had">${esc(b.sebelum)}</p>` : `<p class="buat__teks">${esc(x.buat.teks)}</p>`}${x.buat.nota ? `<p class="buat__nota">${esc(x.buat.nota)}</p>` : ''}${pautan}</section>
      <section class="slip" aria-label="Butiran tempahan"><div class="muka"><p class="muka__hari"><b>${esc(x.muka.hari)}</b><span>${esc(x.muka.nama)}</span><span>${esc(x.muka.bulan)}, ${esc(x.muka.masa)}</span></p><p class="cap cap--${x.cap.nada}">${esc(x.cap.teks)}</p>${x.muka.hingga ? `<p class="muka__hingga">${esc(x.muka.hingga)}</p>` : ''}</div>
        <dl><div><dt>Rujukan</dt><dd>${esc(data.rujukan)}</dd></div>${x.butir.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
      ${x.langkah.length ? `<section class="perjalanan" aria-labelledby="jalan-t"><h2 id="jalan-t">Perjalanan tempahan</h2><ol class="filem-s">${x.langkah.map(l => `<li class="is-${l.keadaan}" ${l.keadaan === 'sekarang' ? 'aria-current="step"' : ''}><b>${esc(l.nama)}</b><span class="sr">${l.keadaan === 'sudah' ? 'sudah' : l.keadaan === 'sekarang' ? 'langkah sekarang' : 'belum'}</span>${l.nota ? `<span>${esc(l.nota)}</span>` : ''}</li>`).join('')}</ol></section>` : ''}
      <section class="simpan" aria-labelledby="simpan-t"><h2 id="simpan-t">Simpan pautan ini</h2><p>Buka semula pada bila-bila masa untuk melihat keadaan terbaharu. Sesiapa yang ada pautan ini boleh melihat halaman ini.</p><div class="deret-s"><button type="button" class="btn btn--garis" data-salin>Salin pautan</button>${x.kalendar ? '<button type="button" class="btn btn--garis" data-kalendar>Simpan dalam kalendar</button>' : ''}</div><p class="salin" role="status"></p></section></div>`);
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
    kod = location.hash.slice(1); no++; data = null;
    if (!G.status) return pesan('Halaman ini belum disambung', ['Laman contoh ini tidak menyimpan tempahan, jadi tiada status untuk ditunjuk.'], TEMPAH);
    if (!kod) return pesan('Buka pautan status awak', ['Pautan itu diberi selepas borang dihantar, dan ada dalam mesej WhatsApp kami. Ia unik untuk setiap tempahan.'], TEMPAH);
    /^[0-9a-f]{32}$/.test(kod) ? muat() : tiada();
  };
  const segar = () => { if (!data || document.hidden) return; Date.now() - kemas >= SEGAR ? muat(true) : papar(); };

  document.addEventListener('click', async e => {
    /* Alamat selepas # ialah kod tempahan, jadi pautan langkau tidak boleh menukarnya. */
    if (e.target.closest('.skip')) { e.preventDefault(); return $('#utama').focus(); }
    const b = e.target.closest('button'); if (!b) return;
    if ('ulang' in b.dataset) return muat(!!data);
    const kata = x => { $('.salin').textContent = x; };
    if ('salin' in b.dataset) try { await navigator.clipboard.writeText(location.href); kata('Pautan disalin.'); } catch { kata('Tidak dapat disalin. Salin alamat di bahagian atas pelayar.'); }
    if ('kalendar' in b.dataset) {
      const x = K.ayatStatus(data, { kini: () => Date.now() }).kalendar; if (!x) return papar();
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([x], { type: 'text/calendar' })), download: `lensara-${data.rujukan}.ics` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); kata('Fail kalendar dimuat turun. Buka fail itu untuk menyimpannya.');
    }
  });
  addEventListener('hashchange', mula);
  addEventListener('online', () => data && muat(true));
  document.addEventListener('visibilitychange', segar);
  setInterval(segar, 30e3);
  if (C.cubaan) $('#nota').textContent = 'Laman percubaan: tiada shoot atau bayaran sebenar.';
  mula();
})();
