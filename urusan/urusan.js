/* Halaman urusan: paparan dan tindakan pengurus. Ayat dan susunan datang daripada aturan.js, sambungan daripada akses.js.
   Aliran setiap tindakan: hantar -> baca semula senarai -> lukis. Halaman tidak pernah meneka bahawa sesuatu sudah disimpan. */
(() => {
  const K = window.LENSARA, API = K.akses;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = n => `<svg class="ic" aria-hidden="true"><use href="#${n}"/></svg>`;
  const besar = s => s[0].toUpperCase() + s.slice(1);
  const halus = matchMedia('(prefers-reduced-motion: reduce)'), lebar = matchMedia('(min-width: 1100px)');
  const TINJAU = 60e3, SEGAR = 15e3; /* baca semula setiap minit; bila kembali ke tab, kalau data lebih lama daripada 15 saat */

  /* Susulan bukan halaman sendiri: ia sebahagian daripada kerja hari ini. Kalendar dan Pelanggan ada dalam halaman.js. */
  const NAV = [{ id: 'hariini', nama: 'Hari ini', ikon: 'i-masa' }, { id: 'semua', nama: 'Tempahan', ikon: 'i-kamera' }, { id: 'kalendar', nama: 'Kalendar', ikon: 'i-tarikh' }, { id: 'orang', nama: 'Pelanggan', ikon: 'i-jurugambar' }];
  const TAB = [
    { id: 'semua', nama: 'Aktif', st: ['baharu', 'tunggu_deposit', 'dikunci', 'sudah_shoot', 'menyunting', 'gambar_dihantar'], kosong: 'Tiada kerja aktif sekarang.' },
    { id: 'baharu', nama: 'Baharu', st: ['baharu'], kosong: 'Tiada permintaan baharu.' },
    { id: 'deposit', nama: 'Tunggu deposit', st: ['tunggu_deposit'], kosong: 'Tiada tarikh yang sedang ditahan.' },
    { id: 'kunci', nama: 'Dikunci', st: ['dikunci'], kosong: 'Belum ada tarikh yang dikunci.' },
    { id: 'selepas', nama: 'Selepas shoot', st: ['sudah_shoot', 'menyunting', 'gambar_dihantar'], kosong: 'Tiada kerja sunting atau baki yang tertunggak.' },
    { id: 'tutup', nama: 'Ditutup', st: ['selesai', 'batal'], kosong: 'Belum ada kerja yang ditutup.' }
  ];
  const RALAT = {
    salah_masuk: 'E-mel atau kata laluan tidak betul.', emel_belum_sah: 'E-mel akaun ini belum disahkan di Supabase.', terlalu_kerap: 'Terlalu banyak percubaan. Tunggu beberapa minit, kemudian cuba lagi.',
    talian: 'Tiada sambungan. Semak internet, kemudian cuba lagi.', pelayan: 'Pangkalan data tidak menjawab dengan betul. Cuba lagi sebentar lagi.',
    status_salah: 'Tempahan ini sudah berubah di tempat lain, jadi perubahan awak tidak disimpan. Semak keadaan terbaharu ini dahulu.', tiada_tempahan: 'Tempahan ini sudah tiada.', tiada_bayaran: 'Rekod bayaran ini sudah tiada.',
    penuh: 'Masa itu baru sahaja diambil. Pilih jurugambar atau tarikh lain.', tarikh_salah: 'Tarikh itu tidak boleh dipakai. Pilih tarikh lain.', masa_salah: 'Sesi ini tidak muat pada masa itu. Pilih masa yang lebih awal.',
    perlu_dua: 'Pakej ini perlu dua jurugambar yang berlainan.', jurugambar_salah: 'Jurugambar itu tidak aktif lagi. Pilih orang lain.', tiada_izin_ganti: 'Pelanggan tidak mahu jurugambar lain.', pilih_sesi_dahulu: 'Tetapkan sesi dahulu.', pilihan_salah: 'Sesi itu tidak lagi ditawarkan.', kawasan_salah: 'Sesi itu tidak ditawarkan di kawasan pelanggan.',
    tidak_percuma: 'Pertukaran ini tidak lagi percuma. Semak semula, kemudian benarkan kalau awak setuju.', belum_shoot: 'Hari shoot belum lepas.', pautan_salah: 'Pautan mesti bermula dengan https:// dan tiada ruang kosong.', baki_belum: 'Baki belum diterima sepenuhnya.',
    jumlah_salah: 'Tulis jumlah dalam ringgit, contohnya 195 atau 195.50.', lebih_bayar: 'Jumlah ini melebihi baki.', kunci_bercanggah: 'Bayaran yang dihantar tadi sebenarnya sudah disimpan. Semak senarai bayaran dahulu.'
  };
  Object.assign(RALAT, { ada_tempahan: 'Ada shoot dalam tempoh itu. Tukar tarikh shoot dahulu, atau tutup masa yang lain.', julat_salah: 'Tempoh itu tidak sah. Semak hari pertama dan hari terakhir.', tiada_pelanggan: 'Pelanggan ini tiada lagi. Rekodnya mungkin sudah dipadam atau digabungkan.', tiada_persetujuan: 'Tiada persetujuan baharu daripada pelanggan ini.' });
  RALAT.sudah_berubah = RALAT.status_salah;
  const BERUBAH = ['status_salah', 'sudah_berubah', 'tiada_tempahan', 'tiada_bayaran', 'penuh', 'lebih_bayar', 'baki_belum', 'kunci_bercanggah', 'tidak_percuma', 'pilihan_salah', 'jurugambar_salah'];
  const LAKAR = `<svg class="lakar" viewBox="0 0 220 120" width="220" height="120" aria-hidden="true"><path d="M58 22c26-3 45 14 46 37 1 24-17 41-41 41-23 0-40-16-41-38-1-22 14-38 36-40Z"/><path d="M61 31c18-2 33 10 34 28 0 17-13 31-31 31-17 0-30-12-31-29 0-16 11-29 28-30Z"/><path d="M95 86c9 6 16 12 26 21l8-7c-9-9-16-15-26-21"/><path d="M128 44c18-1 48-2 66-1 1 14 1 32-1 47-17 1-34 1-50 0"/><path d="M142 57c12-1 25-1 38 0 0 7 0 13-1 20-10 1-21 1-32 0"/><path class="jingga" d="M44 63c4 6 7 9 11 14 8-13 15-22 25-31"/></svg>`;

  let S, A, H;
  const awal = () => ({ sedia: false, tetapan: null, semua: [], susulan: [], hal: 'hariini', minggu: null, hari: null, jadual: null, borang: null, orang: null, profil: null, profilNo: 0, promo: null, balik: '', tab: 'semua', cari: '', buka: null, kotak: null, kotor: false, sibuk: false, no: 0, janji: null, kemas: 0, putus: false, kunci: {}, lukisan: '', kerja: '', lapang: '', sejarah: null, html: '' });
  const cari = id => S.semua.find(t => t.id === id);
  const cap = t => { const { kosong, ...x } = t || {}; return JSON.stringify(x); };
  const lapangan = t => JSON.stringify(t?.kosong);
  const kerja = t => JSON.stringify(t ? [A.arahan(t), A.ayat(t), susul(t)?.jenis] : ''); /* berubah juga ikut masa: tempoh tamat, hari shoot berlalu */

  /* Susulan yang menunggu untuk satu tempahan: peringatan shoot, minta ulasan atau ajakan datang semula. */
  const susul = t => A.susulan(S.susulan).find(x => x.id === t.id);
  const ucapan = (t, juru) => { const u = susul(t); return u ? A.mesejSusulan(t, u.jenis) : A.mesej(t, juru); };
  const terbuka = () => !!(S.buka || S.borang || S.orang);

  /* ---------- Data ---------- */
  /* Jawapan yang lambat tidak boleh menimpa jawapan yang lebih baharu. */
  const muat = () => {
    const s = S, n = ++s.no, dari = s.hal === 'kalendar' ? s.minggu : null;
    const jadual = () => API.rpc('jadual', { p_dari: dari, p_hingga: A.tambah(dari, 6) }).then(isi => ({ dari, isi }), e => { if (['sesi_tamat', 'bukan_pemilik'].includes(e.kod)) throw e; return { dari, gagal: true }; });
    const baca = async () => {
      let j = dari && await jadual(), x, u;
      /* Jadual tidak menyebut siapa, jadi ia dibaca sebelum dan selepas senarai. Kalau berbeza, sesuatu berubah di tengah, dan petak itu boleh disangka ditutup: baca semula. */
      for (let k = 0; ; k++) {
        [x, u] = await Promise.all([API.rpc('urusan_senarai', {}), API.rpc('urusan_susulan', {})]);
        if (!dari || j.gagal || n !== s.no) break;
        const j2 = await jadual(), sama = JSON.stringify(j2) === JSON.stringify(j);
        j = j2; if (sama) break;
        if (k === 3) { j = { dari, gagal: true }; break; }
      }
      if (n !== s.no) return s.janji;
      s.semua = x; s.susulan = u; if (j) s.jadual = j; s.kemas = Date.now(); s.putus = false;
    };
    return (s.janji = baca());
  };
  /* true: sesi sudah tiada, dan halaman log masuk sudah ditunjuk. */
  const tamat = e => {
    if (e.kod === 'sesi_tamat') { lukisMasuk('Sesi awak sudah tamat. Log masuk semula.'); return true; }
    if (e.kod === 'bukan_pemilik') { API.keluar(); lukisMasuk('Akaun ini tidak didaftarkan sebagai pengurus Lensara.'); return true; }
  };

  /* ---------- Log masuk ---------- */
  const bersihkan = () => { S = awal(); A = null; document.title = 'Urusan Lensara'; document.body.className = 'masuk'; $('#nav').hidden = $('#keluar').hidden = true; $('#nav').innerHTML = $('#panel').innerHTML = $('#nota').textContent = ''; $('#mesej').textContent = ''; $('#mesej').classList.remove('nampak'); $('#tirai').hidden = true; for (const e of [$('#atas'), $('#utama')]) e.inert = false; $('#panel').inert = true; };
  const lukisMasuk = (nota = '') => {
    bersihkan();
    $('#utama').innerHTML = `<form class="pintu" id="masuk" method="post" novalidate><h1>Log masuk pengurus</h1><p>Untuk pemilik Lensara sahaja. Pelanggan boleh menempah tanpa akaun di <a href="../">laman utama</a>.</p>
      <label class="medan">E-mel<input type="email" name="emel" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
      <div class="rahsia"><label class="medan">Kata laluan<input type="password" name="kata" autocomplete="current-password" required></label><button type="button" data-tunjuk aria-pressed="false" aria-label="Tunjuk kata laluan">Tunjuk</button></div>
      <p class="ralat" role="alert"></p><button class="btn">Log masuk</button></form>`;
    $('#masuk .ralat').textContent = nota;
    if (lebar.matches || nota) $('[name=emel]').focus();
  };
  const cubaMasuk = async f => {
    if (S.sibuk) return;
    const s = S, r = $('.ralat', f), b = $('.btn', f), salah = (x, m) => { r.textContent = x; m?.focus(); };
    r.textContent = '';
    if (!f.emel.value.trim() || !f.emel.validity.valid) return salah('Tulis e-mel yang lengkap.', f.emel);
    if (!f.kata.value) return salah('Tulis kata laluan.', f.kata);
    s.sibuk = true; b.textContent = 'Menyemak'; f.setAttribute('aria-busy', 'true');
    try { await API.masuk(f.emel.value, f.kata.value); } catch (e) {
      if (s !== S) return;
      s.sibuk = false; b.textContent = 'Log masuk'; f.removeAttribute('aria-busy');
      return salah(RALAT[e.kod] || RALAT.pelayan, e.kod === 'salah_masuk' ? f.kata : null);
    }
    if (s === S) mulaKerja();
  };
  const mulaKerja = async () => {
    bersihkan();
    const s = S;
    $('#utama').innerHTML = '<p class="tunggu" role="status">Memuatkan tempahan</p>';
    $('#keluar').hidden = false;
    try { [s.tetapan] = await Promise.all([API.rpc('urusan_tetapan', {}), muat()]); } catch (e) {
      if (s !== S || tamat(e)) return;
      $('#utama').innerHTML = `<div class="pintu"><h1>Tempahan tidak dapat dibuka</h1><p>${RALAT[e.kod] || RALAT.pelayan}</p><button type="button" class="btn" data-ulang>Cuba lagi</button></div>`;
      return;
    }
    if (s !== S) return;
    if (!API.ada()) return lukisMasuk('Awak sudah log keluar.');
    A = K.aturan({ kini: () => Date.now(), tetapan: s.tetapan, semua: () => s.semua, pautan: t => new URL('../status/#' + t.kod, location.href).href, laman: new URL('../', location.href).href });
    s.sedia = true;
    document.body.classList.remove('masuk');
    lukisNav(); lukisUtama(); lukisPanel(); selaras(); lukisNota();
    $('#utama').focus({ preventScroll: true });
  };

  /* ---------- Rangka ---------- */
  const lukisNav = () => { $('#nav').hidden = false; $('#nav').innerHTML = `<ul>${NAV.map(x => `<li><button type="button" data-hal="${x.id}" ${x.id === S.hal ? 'aria-current="page"' : ''}>${ic(x.ikon)}<span>${x.nama}</span></button></li>`).join('')}</ul>`; };
  const lukisNota = () => {
    /* Pada telefon, bahagian pertama sahaja yang nampak. */
    const n = $('#nota'), [a, b] = S.putus ? ['Tiada sambungan', `. Data setakat ${A.jam(new Date(S.kemas).toISOString())}.`] : S.tetapan.cubaan ? ['Laman percubaan', `: data dipadam selepas ${S.tetapan.simpan_cubaan_hari} hari.`] : ['', ''];
    if (n.textContent !== a + b) n.innerHTML = a && `${a}<span>${b}</span>`;
    n.classList.toggle('nota--putus', S.putus);
  };
  const lukisUtama = () => {
    const semua = S.hal === 'semua', orang = S.hal === 'orang';
    S.html = '';
    $('#utama').innerHTML = `<div class="meja"><div class="kepala-m"><div><h1 id="ayat"></h1><p id="ringkas"></p></div>${S.hal === 'kalendar' ? H.kepala(S.hal) : `<label class="cari">${ic('i-cari')}<span class="sr">Cari ${orang ? 'pelanggan' : 'tempahan'}</span><input type="search" id="cari" placeholder="${orang ? 'Nama atau nombor telefon' : 'Nama, telefon atau nombor LS'}" value="${esc(S.cari)}" autocomplete="off"></label>`}</div>
      ${semua ? `<div class="tab-m" id="tab" role="tablist" aria-label="Status tempahan">${TAB.map(p => `<button type="button" role="tab" id="f-${p.id}" data-tab="${p.id}" aria-controls="senarai">${p.nama} <b></b></button>`).join('')}<i class="garis" aria-hidden="true"></i></div>` : ''}
      <div id="senarai" ${semua ? 'role="tabpanel"' : ''}></div></div>`;
    lukisSenarai();
    document.fonts?.ready.then(garis);
  };

  /* ---------- Senarai ---------- */
  /* Masa hanya ditunjuk kalau ia mendesak; selebihnya ada dalam panel. */
  const masa = a => (a.masa && a.nada ? `<span class="masa masa--${a.nada}">${esc(a.masa)}</span>` : '');
  const siapa = t => `<span class="slaid__siapa"><strong>${esc(t.nama)}</strong><span>${esc(A.sesi(t))}</span><span>${A.bila(t)}</span></span>`;
  const kerjaApa = a => `<span class="slaid__buat"><b>${esc(a.buat)}</b><span>${esc(a.sebab)}</span>${masa(a)}</span>`;
  const utama = t => `<section class="utama" aria-labelledby="utama-t"><h2 id="utama-t">Mula dengan ini</h2><button type="button" class="slaid slaid--utama" data-buka="${t.id}">${kerjaApa(A.arahan(t))}${siapa(t)}<span class="btn" aria-hidden="true">Selesaikan sekarang</span></button></section>`;
  const kerjaBaris = t => `<li><button type="button" class="slaid slaid--baris slaid--kerja" data-buka="${t.id}">${kerjaApa(A.arahan(t))}${siapa(t)}${ic('i-kanan')}</button></li>`;
  const baris = t => { const a = A.arahan(t); return `<li><button type="button" class="slaid slaid--baris" data-buka="${t.id}">
      <span class="slaid__siapa"><strong>${esc(t.nama)}</strong><span>${esc(A.sesi(t))}</span></span><span class="slaid__bila">${A.bila(t)}</span><span class="slaid__keadaan"><b>${A.NAMA[t.status]}</b><span>${esc(A.tutup(t) ? a.sebab : a.buat)}</span></span>${ic('i-kanan')}</button></li>`; };
  const susulBaris = u => `<li><button type="button" class="slaid slaid--baris slaid--kerja" data-susul="${u.id}">${kerjaApa(u)}${siapa(cari(u.id) || u)}${ic('i-kanan')}</button></li>`;
  const temu = t => { const [, no, bln] = A.tarikh(t.tarikh).split(/,? /), h = A.beza(t.tarikh); return `<li><button type="button" class="slaid temu ${h <= 0 ? 'temu--ini' : ''}" data-buka="${t.id}"><span class="temu__tarikh"><b>${no}</b>${bln}</span><span class="slaid__siapa"><strong>${esc(t.nama)}</strong><span>${esc(A.sesi(t))}, ${A.masa(A.mulaNo(t), t.bahagian)}</span><span>${esc(A.namaPasukan(t))}, ${esc(t.kawasan)}</span></span><span class="temu__lagi">${h <= 0 ? 'Hari ini' : h === 1 ? 'Esok' : `${h} hari lagi`}</span></button></li>`; };
  const nanti = t => { const a = A.arahan(t); return `<li><button type="button" class="slaid nanti" data-buka="${t.id}"><strong>${esc(t.nama)}</strong><span>${esc(a.buat)}</span><span>${esc(a.sebab)}</span></button></li>`; };
  const HAD_SISI = 5;
  const lebihan = x => (x.length > HAD_SISI ? `<p class="bantu">Dan ${x.length - HAD_SISI} lagi dalam Tempahan.</p>` : '');
  /* Halaman pertama: satu kerja untuk dimulakan, kerja lain ikut jenis, dan di sisi apa yang akan datang. Setiap tempahan aktif muncul sekali sahaja. */
  const lukisHari = () => {
    const perlu = S.semua.filter(A.perlu).sort(A.susun), u = A.pertama(perlu), lain = perlu.filter(t => t !== u), shoot = A.shootNanti(S.semua), hubungi = A.susulan(S.susulan), tunggu = S.semua.filter(t => !A.perlu(t) && !A.tutup(t) && !shoot.includes(t)).sort(A.susun);
    if (!S.semua.length) return `<div class="tiada">${LAKAR}<p>Permintaan yang dihantar melalui borang di laman utama akan muncul di sini.</p></div>`;
    return `<div class="hari"><div class="hari__kerja">${u ? utama(u) : hubungi.length ? '' : `<div class="tiada">${LAKAR}<p>Permintaan baharu akan muncul di sini dengan sendirinya.</p></div>`}
      ${A.kumpulkan(lain).map(g => `<section class="kumpulan" data-tugas="${g.id}"><h2>${g.nama} <b>${g.isi.length}</b></h2><ul class="baris-baris">${g.isi.map(kerjaBaris).join('')}</ul></section>`).join('')}
      ${hubungi.length ? `<section class="kumpulan" data-tugas="susulan"><h2>Hubungi pelanggan <b>${hubungi.length}</b></h2><ul class="baris-baris">${hubungi.map(susulBaris).join('')}</ul></section>` : ''}</div>
      <div class="hari__sisi"><section class="kumpulan" data-tugas="shoot"><h2>Shoot akan datang</h2>${shoot.length ? `<ul class="baris-baris">${shoot.slice(0, HAD_SISI).map(temu).join('')}</ul>${lebihan(shoot)}` : '<p>Belum ada tarikh yang dikunci.</p>'}</section>
      ${tunggu.length ? `<section class="kumpulan" data-tugas="tunggu"><h2>Sedang menunggu</h2><p>Tiada apa-apa yang perlu awak buat sekarang.</p><ul class="nanti-nanti">${tunggu.slice(0, HAD_SISI).map(nanti).join('')}</ul>${lebihan(tunggu)}</section>` : ''}</div></div>`;
  };
  const PILIHAN = '#senarai :is([data-buka], [data-susul], [data-orang])';
  const tanda = () => { for (const b of $$(PILIHAN)) (b.dataset.orang ? !S.buka && +b.dataset.orang === S.orang : +(b.dataset.buka || b.dataset.susul) === S.buka) ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); };
  const lukisSenarai = () => {
    const n = S.semua.filter(A.perlu).length + A.susulan(S.susulan).length, lain = S.hal === 'kalendar' || S.hal === 'orang', q = S.cari.trim(), senarai = S.hal === 'semua', p = TAB.find(x => x.id === S.tab);
    document.title = `${n ? `(${n}) ` : ''}Urusan Lensara`;
    $('#ayat').textContent = lain ? H.tajuk(S.hal) : senarai ? 'Semua tempahan' : n ? `${n} kerja perlu dibuat` : S.semua.length ? 'Semua kerja sudah dibuat' : 'Belum ada tempahan';
    $('#ringkas').textContent = lain || senarai || q ? '' : A.ringkas(S.semua);
    if (senarai) {
      for (const x of TAB) { const e = $('#f-' + x.id), b = S.semua.filter(t => x.st.includes(t.status)).length, on = x === p; $('b', e).textContent = b; e.setAttribute('aria-selected', on); e.tabIndex = on ? 0 : -1; e.setAttribute('aria-label', `${x.nama}, ${b} tempahan`); }
      $('#tab').classList.toggle('mencari', !!q); garis();
      $('#senarai').setAttribute('aria-labelledby', 'f-' + p.id);
    }
    let html;
    if (lain) html = H.isi(S.hal);
    else if (!senarai && !q) html = lukisHari();
    else {
      const ada = S.semua.filter(t => A.padan(t, q) && (q || p.st.includes(t.status))).sort(A.susun);
      html = (q ? `<p class="hasil">${ada.length} hasil untuk "${esc(q)}" dalam semua status</p>` : '') + (ada.length ? `<ul class="baris-baris">${ada.map(baris).join('')}</ul>` : `<div class="tiada">${LAKAR}<p>${q ? 'Tiada tempahan yang sepadan. Cuba nama, nombor telefon atau nombor rujukan.' : p.kosong}</p>${q ? '<button type="button" class="btn btn--garis" data-kosongkan>Kosongkan carian</button>' : ''}</div>`);
    }
    if (html === S.html) return tanda();
    const e = document.activeElement?.closest?.('#senarai button'), k = e && ['buka', 'susul', 'orang', 'petak', 'hari'].find(x => e.dataset[x]), fokus = k && `#senarai [data-${k}="${e.dataset[k]}"]`;
    S.html = html; $('#senarai').innerHTML = html; tanda();
    if (fokus) $(fokus)?.focus({ preventScroll: true });
  };
  /* Kad yang bertukar tempat meluncur dari tempat lama, supaya mata boleh mengikutnya. */
  const alih = f => {
    if (halus.matches || S.hal === 'kalendar') return f(); /* dalam kalendar, kedudukan petak ialah tarikhnya: ia tidak meluncur */
    const dulu = new Map($$('#senarai [data-buka]').filter(e => e.offsetWidth).map(e => [e.dataset.buka, e.getBoundingClientRect()]));
    f();
    for (const e of $$('#senarai [data-buka]')) {
      const a = dulu.get(e.dataset.buka), b = e.getBoundingClientRect();
      if (!b.width || b.top > innerHeight + 200) continue;
      if (!a) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' });
      else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 2) e.animate([{ translate: `${a.left - b.left}px ${a.top - b.top}px` }, { translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(.77,0,.175,1)' });
    }
  };
  const garis = () => { const g = $('.garis'), b = g && $('#tab [aria-selected="true"]'); if (b) g.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth})`; };
  const pilihTab = id => { if (S.cari) { S.cari = ''; $('#cari').value = ''; } S.tab = id; alih(lukisSenarai); const b = $('#f-' + id); b.focus({ preventScroll: true }); $('#tab').scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - $('#tab').clientWidth / 2, behavior: halus.matches ? 'auto' : 'smooth' }); };

  /* ---------- Panel ---------- */
  const langkahNo = t => A.LANGKAH.indexOf(t.status);
  const baki = t => A.sen(t.baki);
  const pautWa = (t, x) => `https://wa.me/${t.telefon}?text=${encodeURIComponent(x)}`;
  const medanBayar = (label, n) => `<div class="medan-dua"><label class="medan">${label}<span class="rm"><i>RM</i><input name="jumlah" inputmode="decimal" autocomplete="off" value="${n}" required></span></label><label class="medan">Tarikh terima<input type="date" name="terima" value="${A.hariIni()}" max="${A.hariIni()}" required></label></div>`;
  const pilihSesi = t => {
    const x = S.tetapan.pilihan.filter(p => (!p.jenis || p.jenis === t.jenis) && p.kawasan.includes(t.kawasan) && A.mulaNo(t) + p.bahagian <= 3);
    return x.length ? `<fieldset class="pilih"><legend>Sesi ${esc(K.types[t.jenis].label.toLowerCase())}</legend>${x.map(p => `<label><input type="radio" name="sesi" value="${esc(p.id)}" ${p.id === t.pilihan ? 'checked' : ''}><span>${esc(p.nama)}<small>${A.rm(p.harga)}</small></span></label>`).join('')}</fieldset>` : '<p>Tiada sesi yang sesuai dengan kawasan dan masa ini. Tukar tarikh atau masa dahulu.</p>';
  };
  /* Isi borang dan butang utama bagi setiap status. */
  const langkah = t => {
    const k = A.sahkanBoleh(t), m = t.minta_jurugambar;
    switch (t.status) {
      case 'baharu':
        if (t.tarikh >= A.hariIni() && !t.pilihan) return { butang: 'Simpan sesi', isi: pilihSesi(t) };
        if (!k.length) return { kotak: 'tukar', butang: 'Tukar tarikh' };
        /* Dua jurugambar: kotak bertanda, dan yang ketiga ditolak semasa ditekan. */
        if (A.dua(t)) return { butang: 'Sahkan dan tahan tarikh', isi: `<fieldset class="pilih"><legend>Pilih dua jurugambar</legend>${S.tetapan.jurugambar.filter(j => j.aktif).map(j => { const x = k.includes(j.id); return `<label><input type="checkbox" name="juru" value="${esc(j.id)}" ${x ? '' : 'disabled'} ${x && (m === j.id || k.length === 2) ? 'checked' : ''}><span>${esc(j.nama)}<small>${m === j.id ? 'diminta, ' : ''}${x ? 'boleh hadir' : 'tidak boleh hadir'}</small></span></label>`; }).join('')}</fieldset>` };
        return { butang: 'Sahkan dan tahan tarikh', isi: `<fieldset class="pilih"><legend>Jurugambar</legend>${S.tetapan.jurugambar.filter(j => j.aktif && (t.boleh_ganti || !m || m === j.id)).map(j => { const x = k.includes(j.id); return `<label><input type="radio" name="juru" value="${esc(j.id)}" ${x ? '' : 'disabled'} ${x && (m === j.id || k.length === 1) ? 'checked' : ''}><span>${esc(j.nama)}<small>${m === j.id ? 'diminta, ' : ''}${x ? 'boleh hadir' : 'tidak boleh hadir'}</small></span></label>`; }).join('')}</fieldset>` };
      case 'tunggu_deposit': return { butang: 'Rekod deposit', isi: medanBayar('Jumlah diterima', A.depositKurang(t)) };
      case 'dikunci': return A.lepas(t) ? { butang: 'Tanda sudah shoot' } : {};
      case 'sudah_shoot': return { butang: 'Mula menyunting' };
      case 'menyunting': return { butang: 'Simpan pautan gambar', isi: '<label class="medan">Pautan gambar<input type="url" name="pautan" placeholder="https://" autocomplete="off" required></label>' };
      case 'gambar_dihantar': return t.baki > 0 ? { butang: 'Rekod baki', isi: medanBayar('Jumlah diterima', baki(t)) } : { butang: 'Tutup kerja' };
      default: return {};
    }
  };
  const pilihan = (x, label) => `<label class="medan">${label}<select name="sebab"><option value="">Pilih sebab</option>${x.map(s => `<option>${s}</option>`).join('')}</select></label>`;
  const borangKotak = (id, tajuk, isi, butang, batal, merah) => `<form class="kad kad--kotak" id="borang-${id}" novalidate><h4 tabindex="-1">${tajuk}</h4>${isi}<p class="ralat" role="alert"></p><div class="deret"><button class="btn btn--sm ${merah ? 'btn--merah' : ''}">${butang}</button><button type="button" class="btn btn--garis" data-kotak="">${batal}</button></div></form>`;
  const pilihJuru = (nama, label, orang, kini, kelas = '') => `<label class="medan ${kelas}">${label}<select name="${nama}">${orang.map(j => `<option value="${esc(j.id)}" ${j.id === kini ? 'selected' : ''}>${esc(j.nama)}</option>`).join('')}</select></label>`;
  const kotak = t => {
    const s = t.status, x = S.kotak;
    if (x.jenis === 'tukar') {
      const percuma = A.tukarPercuma(t), dikunci = s === 'dikunci';
      x.izin = dikunci && !percuma; /* yang ditunjuk kepada pengurus; dihantar semasa menyimpan */
      const nota = s === 'baharu' ? 'Hubungi pelanggan dahulu. Simpan di sini selepas dia setuju dengan tarikh baharu.' : s === 'tunggu_deposit' ? 'Tempoh deposit bermula semula untuk tarikh baharu.' : percuma ? 'Pertukaran tarikh ini percuma, sekali sahaja.' : t.tukar_percuma_guna ? 'Pertukaran percuma sudah digunakan. Teruskan hanya kalau awak benarkan.' : `Kurang ${S.tetapan.tukar_had_hari} hari sebelum shoot, jadi tidak lagi percuma. Teruskan hanya kalau awak benarkan.`;
      const orang = S.tetapan.jurugambar.filter(j => j.id === t.jurugambar || j.id === t.jurugambar2 || j.aktif && (A.dua(t) || t.boleh_ganti || !t.minta_jurugambar || t.minta_jurugambar === j.id));
      return borangKotak('tukar', 'Tukar tarikh', `<p>${nota}</p><div class="medan-dua"><label class="medan">Tarikh baharu<input type="date" name="tarikh" value="${t.tarikh >= A.hariIni() ? t.tarikh : ''}" min="${A.hariIni()}" max="${A.tambah(A.hariIni(), 800)}" required></label>
        <label class="medan">Masa<select name="mula">${A.MASA.map((m, i) => (i + t.bahagian > 3 ? '' : `<option value="${m}" ${m === t.mula ? 'selected' : ''}>${besar(A.masa(i, t.bahagian))}</option>`)).join('')}</select></label></div>
        ${s === 'baharu' ? '' : A.dua(t) ? `<div class="medan-dua">${pilihJuru('juru', 'Jurugambar pertama', orang, t.jurugambar)}${pilihJuru('juru2', 'Jurugambar kedua', orang, t.jurugambar2)}</div>` : pilihJuru('juru', 'Jurugambar', orang, t.jurugambar, 'medan-satu')}<p class="bantu" id="lapang" role="status"></p>`, dikunci && !percuma ? 'Benarkan dan tukar' : 'Simpan tarikh baharu', 'Jangan tukar');
    }
    if (x.jenis === 'batal') return s === 'baharu'
      ? borangKotak('batal', 'Tolak permintaan ini?', `<p>Permintaan akan ditutup dan tidak boleh dibuka semula.</p>${pilihan(['Tiada jurugambar yang boleh hadir', 'Pelanggan tukar fikiran', 'Pelanggan tidak menjawab', 'Permintaan berulang'], 'Sebab')}`, 'Ya, tolak', 'Jangan', true)
      : borangKotak('batal', 'Batalkan tempahan ini?', `<p>Tarikh dibuka semula kepada orang lain, dan tempahan ini tidak boleh dihidupkan semula.${t.dibayar > 0 ? ` ${A.rm(t.dibayar)} sudah diterima; rekodnya kekal, dan pemulangan wang perlu awak uruskan sendiri.` : ''}</p>${pilihan(['Pelanggan minta batal', 'Deposit tidak diterima', 'Kami tidak dapat hadir'], 'Sebab')}`, 'Ya, batalkan', 'Jangan', true);
    if (x.jenis === 'sesi') return borangKotak('sesi', 'Tukar sesi', pilihSesi(t), 'Simpan sesi', 'Jangan tukar');
    if (x.jenis === 'bayar') return borangKotak('bayar', 'Rekod bayaran baki', medanBayar('Jumlah diterima', baki(t)), 'Simpan bayaran', 'Tutup');
    if (x.jenis === 'silap') { const b = t.bayaran.find(y => y.id === x.id && !y.batal); return b ? borangKotak('silap', `Batalkan rekod ${A.rm(b.jumlah)}?`, `<p>Rekod ini tidak dikira lagi, tetapi kekal dalam sejarah.${A.bukaDeposit(t, b) ? ' Tempahan akan kembali ke Tunggu deposit.' : ''}</p>${pilihan(['Silap jumlah', 'Silap tempahan', 'Bayaran dipulangkan'], 'Sebab')}`, 'Ya, batalkan rekod', 'Jangan', true) : ''; }
    return '';
  };

  const jalur = t => {
    const batal = t.status === 'batal', i = batal ? -1 : langkahNo(t), nanti = A.LANGKAH[i + 1];
    return `<div class="jalur"><ol class="jalur-f ${batal ? 'is-batal' : ''}" aria-label="Perjalanan tempahan">${A.LANGKAH.map((s, k) => `<li class="${k <= i ? 'terang' : ''}" ${k === i ? 'aria-current="step"' : ''}><span></span><em class="sr">${A.NAMA[s]}${batal ? '' : k < i ? ', sudah' : k === i ? ', sekarang' : ', belum'}</em></li>`).join('')}</ol>
      <p><b id="status" tabindex="-1">${A.NAMA[t.status]}</b>${batal || !nanti ? '' : `<span>Seterusnya: ${A.NAMA[nanti].toLowerCase()}</span>`}</p></div>`;
  };
  const butir = (i, l, v) => `<div>${ic(i)}<dt>${l}</dt><dd>${v}</dd></div>`;
  const bayaran = t => {
    if (!t.harga) return '';
    const n = Math.floor(t.dibayar / t.harga * 10 + 1e-9), p = Math.round(t.deposit / t.harga * 100), boleh = !A.tutup(t) && !S.kotak;
    return `<section class="kad"><h4>Bayaran</h4><div class="wang"><span class="petak" role="img" aria-label="${A.rm(t.dibayar)} dibayar daripada ${A.rm(t.harga)}">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'penuh' : ''}"></i>`).join('')}</span>
      <dl><div class="${t.dibayar >= t.deposit ? 'sudah' : ''}"><dt>Deposit ${p}%</dt><dd>${A.rm(t.deposit)}</dd></div><div class="${t.baki <= 0 ? 'sudah' : ''}"><dt>Baki ${100 - p}%</dt><dd>${A.rm(t.harga - t.deposit)}</dd></div></dl><p>${A.rm(t.dibayar)} sudah diterima daripada ${A.rm(t.harga)}.</p></div>
      ${t.bayaran.some(b => !b.batal) ? `<ul class="resit">${t.bayaran.filter(b => !b.batal).map(b => `<li><span><b>${b.jenis === 'deposit' ? 'Deposit' : 'Baki'} ${A.rm(b.jumlah)}</b>, ${A.tarikh(b.diterima)}</span>${boleh ? `<button type="button" class="link" data-kotak="silap" data-id="${b.id}" aria-label="Silap rekod: ${A.rm(b.jumlah)}">Silap rekod?</button>` : ''}</li>`).join('')}</ul>` : ''}
      ${boleh && t.baki > 0 && ['dikunci', 'sudah_shoot', 'menyunting'].includes(t.status) && !A.langkahKerja(t).some(l => l.jenis === 'bayar') ? '<div class="deret"><button type="button" class="btn btn--garis" data-kotak="bayar">Rekod bayaran baki</button></div>' : ''}</section>`;
  };
  const giliran = t => {
    if (susul(t)) return '<div class="giliran"><p>Tandakan selepas mesej dihantar. Peringatan ini tidak akan muncul lagi.</p><div class="deret"><button type="button" class="btn btn--garis" data-hubungi>Sudah dihubungi</button></div></div>';
    if (A.belumDiberitahu(t)) return '<div class="giliran"><p>Tandakan selepas mesej dihantar. Selagi belum, tempahan ini kekal dalam senarai kerja awak.</p><div class="deret"><button type="button" class="btn btn--garis" data-beritahu>Pelanggan sudah diberitahu</button></div></div>';
    if (t.status !== 'baharu') return '';
    const m = A.menungguPelanggan(t);
    return `<div class="giliran"><p>${m ? `Awak membalas ${A.lama(t.dibalas_pada)} lalu. Tandakan bila pelanggan menjawab.` : 'Tandakan selepas mesej dihantar, supaya masa menunggu dikira dengan betul.'}</p><div class="deret">${m ? '<button type="button" class="btn btn--garis" data-jawab>Pelanggan sudah jawab</button>' : ''}<button type="button" class="btn btn--garis" data-balas>${m ? 'Sudah bertanya semula' : 'Saya sudah balas'}</button></div></div>`;
  };
  const lukisPanel = () => {
    const t = cari(S.buka), p = $('#panel');
    S.kotor = false; S.lukisan = cap(t); S.kerja = kerja(t); S.lapang = lapangan(t); S.hubungi = t && susul(t)?.jenis;
    S.sibuk ? p.setAttribute('aria-busy', 'true') : p.removeAttribute('aria-busy');
    if (!t) { S.buka = S.kotak = null; p.innerHTML = S.borang || S.orang ? H.panel() : ''; return; }
    const s = t.status, a = A.arahan(t), L = langkah(t), u = susul(t), langkah2 = S.kotak ? [] : [...(u ? [{ jenis: 'mesej', tajuk: u.buat }] : []), ...A.langkahKerja(t)], ubah = ['baharu', 'tunggu_deposit', 'dikunci'].includes(s) && !S.kotak, mesej = ucapan(t);
    const sebab = s === 'baharu' && A.menungguPelanggan(t) || s === 'selesai' ? '' : a.sebab, tandaMasa = A.tutup(t) ? '' : a.masa || (s === 'baharu' ? a.sebab : '');
    /* Oren hanya pada langkah pertama, dan hanya kalau memang giliran pengurus. */
    const oren = i => (i === 0 && !(s === 'baharu' && !A.perlu(t)) ? '' : 'btn--garis');
    const pautWaBtn = kelas => `<p class="ucap" id="ucap">${esc(mesej)}</p><div class="deret"><a class="btn ${kelas}" id="wa" href="${esc(pautWa(t, mesej))}" target="_blank" rel="noopener noreferrer">Buka WhatsApp</a><button type="button" class="btn btn--garis" data-salin>Salin mesej</button></div>${giliran(t)}`;
    const penerangan = A.ayat(t) ? `<p>${esc(A.ayat(t))}</p>` : '';
    const isiLangkah = (l, i) => l.jenis === 'mesej' ? `<p>Mesej sudah ditulis. Semak, kemudian tekan hantar di WhatsApp.</p>${pautWaBtn(oren(i))}`
      : l.jenis === 'bayar' ? '<button type="button" class="btn btn--garis" data-kotak="bayar">Rekod bayaran baki</button>'
      : L.isi ? `<form id="borang" novalidate>${penerangan}${L.isi}<p class="ralat" role="alert"></p><button class="btn ${oren(i)}" data-buat>${L.butang}</button></form>` : `${penerangan}<button type="button" class="btn ${oren(i)}" data-buat ${L.kotak ? `data-kotak="${L.kotak}"` : 'data-maju'}>${L.butang}</button>`;
    const adaMesej = langkah2.some(l => l.jenis === 'mesej');
    p.innerHTML = `<div class="buka"><div><h2 id="tajuk-panel">${esc(t.nama)}</h2><p>${esc(A.sesi(t))}</p><p>${A.bila(t, true)}</p></div><button type="button" class="icon-btn" data-tutup aria-label="Tutup butiran">${ic('i-tutup')}</button></div>${jalur(t)}<div class="isi">
      <div class="isi__buat"><div class="st"><h3>${esc(s === 'selesai' ? 'Semua kerja dan bayaran sudah siap' : a.buat)}</h3>${tandaMasa ? `<p class="tanda-panel ${a.nada ? 'tanda-panel--' + a.nada : ''}">${ic('i-masa')}${esc(tandaMasa)}</p>` : ''}${sebab ? `<p>${esc(/[.]$/.test(sebab) ? sebab : sebab + '.')}</p>` : ''}${langkah2.length || S.kotak ? '' : penerangan}</div>
        <p class="ralat ralat--panel" id="ralat-panel" role="alert"></p>
        ${S.sibuk && S.sibuk.id !== t.id ? `<p class="bantu bantu--tunggu" role="status">Menunggu ${esc(S.sibuk.rujukan)} (${esc(S.sibuk.nama)}) disimpan dahulu.</p>` : ''}
        ${S.kotak ? kotak(t) : langkah2.length ? `<ol class="buat-buat ${langkah2.length > 1 ? 'buat-buat--no' : ''}">${langkah2.map((l, i) => `<li><h4>${esc(l.tajuk)}</h4>${isiLangkah(l, i)}</li>`).join('')}</ol>` : ''}</div>
      <div class="isi__butir"><section class="kad"><h4>Butiran</h4><dl class="butir">
          ${t.nota ? butir('i-nota', 'Nota', esc(t.nota)) : ''}${butir('i-jurugambar', 'Jurugambar', esc(t.jurugambar ? A.namaPasukan(t) : t.minta_jurugambar ? `Minta ${A.juru(t.minta_jurugambar)}${t.boleh_ganti ? ', boleh diganti' : A.dua(t) ? ' dan seorang lagi' : ' sahaja'}` : A.dua(t) ? 'Dua orang yang ada' : 'Sesiapa yang ada'))}${butir('i-kawasan', 'Kawasan', esc(t.kawasan))}
          ${butir('i-telefon', 'Telefon', `<a href="tel:+${esc(t.telefon)}">${esc(A.telefon(t.telefon))}</a>`)}${butir('i-kamera', 'Rujukan', esc(t.rujukan))}${butir('i-cari', 'Sumber', A.SUMBER[t.sumber] || 'Tidak dijawab')}
          ${/^https:/.test(t.gambar || '') ? butir('i-album', 'Gambar', `<a href="${esc(t.gambar)}" target="_blank" rel="noopener noreferrer">${esc(t.gambar)}</a>`) : ''}</dl>
          ${ubah ? `<div class="deret"><button type="button" class="btn btn--garis" data-kotak="tukar">Tukar tarikh</button>${s === 'baharu' && t.pilihan ? '<button type="button" class="btn btn--garis" data-kotak="sesi">Tukar sesi</button>' : ''}<button type="button" class="btn btn--garis btn--tolak" data-kotak="batal">${s === 'baharu' ? 'Tolak' : 'Batalkan'}</button></div>` : ''}</section>${bayaran(t)}</div>
      <div class="isi__lain">${adaMesej ? '' : `<section class="kad"><h4>${s === 'baharu' ? 'Mahu bertanya kepada pelanggan dahulu?' : 'Mesej untuk pelanggan'}</h4>${pautWaBtn('btn--garis')}</section>`}
        <details class="kad"><summary>Sejarah</summary><div id="sejarah"></div></details></div>
      </div>`;
    $('.jalur-f', p).style.setProperty('--i', s === 'batal' ? 0 : langkahNo(t));
    lukisSejarah(t);
    if (S.kotak?.jenis === 'tukar') semakLapang();
  };
  /* Mesej WhatsApp menyebut jurugambar yang sedang dipilih. */
  const kemasMesej = t => { if (!$('#ucap')) return; const f = $('#borang'), x = ucapan(t, f && new FormData(f).getAll('juru')); $('#ucap').textContent = x; $('#wa').href = pautWa(t, x); };
  const lukisSejarah = async t => {
    const s = S, c = cap(t), tulis = x => { const e = $('#sejarah'); if (e && s === S && s.buka === t.id && cap(cari(t.id)) === c) e.innerHTML = x; };
    if (s.sejarah?.c !== c) {
      tulis('<p class="bantu">Memuatkan sejarah</p>');
      try { s.sejarah = { c, isi: await API.rpc('urusan_sejarah', { p_id: t.id }) }; } catch (e) { if (s === S && !tamat(e)) tulis('<p class="bantu">Sejarah tidak dapat dibaca sekarang.</p>'); return; }
      if (s !== S) return;
    }
    if (s.sejarah.c === c) tulis(`<ol class="sejarah">${[...s.sejarah.isi].reverse().map(x => `<li><b>${x.status ? A.NAMA[x.status] : `${x.jenis === 'deposit' ? 'Deposit' : 'Baki'} ${A.rm(x.jumlah)} ${x.batal ? 'dibatalkan' : 'diterima'}${x.sebab ? `: ${esc(x.sebab)}` : ''}`}</b><span>${A.saat(x.pada)}</span></li>`).join('')}</ol>`);
  };
  /* Semasa memilih tarikh baharu: siapa yang boleh hadir. Pangkalan data tetap menyemak semula semasa disimpan. */
  let jamLapang;
  const semakLapang = () => {
    clearTimeout(jamLapang);
    jamLapang = setTimeout(async () => {
      const s = S, f = $('#borang-tukar'), t = cari(S.buka);
      if (!f || !t) return;
      const tk = f.tarikh.value, m = A.MASA.indexOf(f.mula.value), e = $('#lapang'), tulis = (x, k) => { if (s === S && e.isConnected && f.tarikh.value === tk && A.MASA.indexOf(f.mula.value) === m) { e.textContent = x; e.className = 'bantu ' + k; } };
      if (!tk || tk < A.hariIni()) return tulis('', '');
      try {
        const x = A.lapang(t, await API.rpc('jadual', { p_dari: tk, p_hingga: A.tambah(tk, t.hari - 1) }), tk, m);
        tulis(x.length ? `Boleh hadir: ${x.map(A.juru).join(', ')}.` : 'Tiada jurugambar yang boleh hadir pada masa itu.', x.length ? 'bantu--baik' : 'bantu--lewat');
      } catch (e) { if (s === S && !tamat(e)) tulis('Jadual tidak dapat dibaca. Tarikh akan disemak semasa disimpan.', ''); }
    }, 250);
  };

  /* ---------- Buka dan tutup panel ---------- */
  const menindih = () => !lebar.matches;
  const selaras = () => {
    const x = menindih() && terbuka(), p = $('#panel');
    document.body.classList.toggle('ada-panel', x);
    document.body.classList.toggle('panel-buka', terbuka());
    $('#tirai').hidden = !x;
    for (const e of [$('#atas'), $('#utama')]) e.inert = x;
    p.inert = !terbuka();
    if (x) { p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'tajuk-panel'); } else { p.removeAttribute('role'); p.removeAttribute('aria-modal'); p.removeAttribute('aria-labelledby'); }
  };
  const susun = (id = S.buka) => (!menindih() && document.body.classList.contains('panel-buka') !== terbuka() ? alih(() => { selaras(); garis(); $(`#senarai [data-buka="${id}"]`)?.scrollIntoView({ block: 'nearest' }); }) : selaras());
  /* Pada komputer, panel menggantikan lajur kanan. Kalau butang yang ditekan ada di situ, fokus berpindah ke panel. */
  const buka = id => { if (S.buka === id) return $('#status').focus({ preventScroll: true }); const asal = document.activeElement, dariProfil = !!S.orang; S.buka = id; S.kotak = S.borang = null; lukisPanel(); $('#panel').scrollTop = 0; susun(); tanda(); if (menindih() || dariProfil || asal?.closest('#senarai') && !asal.offsetWidth) $('#panel [data-tutup]').focus({ preventScroll: true }); };
  const tutup = () => {
    const id = S.buka; if (!terbuka()) return;
    if (id && S.orang) { S.buka = S.kotak = null; lukisPanel(); $('#panel').scrollTop = 0; tanda(); $('#tajuk-panel').focus({ preventScroll: true }); return H.segar(); } /* tempahan dibuka daripada profil: kembali ke profil */
    const balik = id ? `:is([data-buka="${id}"], [data-susul="${id}"])` : S.balik;
    S.buka = S.kotak = S.borang = S.orang = S.promo = null; susun(id); tanda(); if (lebar.matches) lukisPanel();
    ($$(`#utama ${balik}`).find(e => e.offsetWidth) || $('#utama')).focus({ preventScroll: true });
  };
  H = K.halaman({ get S() { return S; }, get A() { return A; }, API, $, $$, esc, ic, LAKAR, RALAT, tamat, muat, lukisSenarai, lukisPanel, lukisNota, selaras, tutup, tanda, susun, pasti: (...x) => pasti(...x), kata: x => kata(x), ralat: (...x) => ralat(...x) });
  const bukaKotak = (jenis, id) => { S.kotak = jenis ? { jenis, id } : null; lukisPanel(); if (S.kotak) { $('.kad--kotak').scrollIntoView({ block: 'nearest' }); $('.kad--kotak h4').focus({ preventScroll: true }); } else $('#status').focus({ preventScroll: true }); };

  let jamMesej;
  const kata = x => { const m = $('#mesej'); m.textContent = x; m.classList.add('nampak'); clearTimeout(jamMesej); jamMesej = setTimeout(() => m.classList.remove('nampak'), 4200); };
  const ralat = (f, x, medan) => { $(f ? '.ralat' : '#ralat-panel', f || document).textContent = x; medan?.setAttribute('aria-invalid', 'true'); medan?.focus(); };

  /* Tempahan berubah di peranti lain selepas panel dilukis: tunjuk yang terbaharu dahulu, jangan bertindak atas maklumat lama. */
  const basi = t => { if (cap(t) === S.lukisan) return false; S.kotak = null; lukisPanel(); $('#status').focus({ preventScroll: true }); $('#panel').scrollTop = 0; ralat(null, 'Tempahan ini baru berubah di tempat lain. Semak keadaan terbaharu ini dahulu.'); return true; };

  /* Sebelum mesej dibuka atau disalin: tempahan masih sama, jurugambar yang disebut masih boleh hadir, dan tempoh dalam ayatnya masih betul. */
  const mesejLapuk = t => {
    if (basi(t)) return true;
    if (susul(t)?.jenis !== S.hubungi) { lukisPanel(); $('#status').focus({ preventScroll: true }); $('#panel').scrollTop = 0; ralat(null, 'Peringatan ini tidak lagi diperlukan. Semak keadaan terbaharu dahulu.'); return true; } /* contohnya tengah malam berlalu, atau pelanggan sudah dihubungi */
    if (t.status === 'baharu' && lapangan(t) !== S.lapang) { lukisPanel(); $('#status').focus({ preventScroll: true }); $('#panel').scrollTop = 0; ralat(null, 'Jurugambar yang boleh hadir baru berubah. Semak pilihan dan mesej ini dahulu.'); return true; }
    kemasMesej(t);
  };

  /* Untuk fungsi yang selamat diulang: kalau jawapannya hilang, tanya sekali lagi, supaya hasilnya diketahui dan bukan diteka. */
  const pasti = async (fungsi, isi) => { try { return await API.rpc(fungsi, isi); } catch (e) { if (!e.ragu) throw e; return API.rpc(fungsi, isi); } };

  /* ---------- Tindakan ---------- */
  /* f: borang, atau null untuk butang tanpa borang. ucap(t): ayat selepas berjaya.
     sah(t): bukti dalam data yang dibaca semula bahawa perubahan ini sudah ada. Dipakai bila jawapan asal hilang; tanpa bukti, halaman tidak mengatakan ia disimpan. */
  const jalankan = async (t, f, fungsi, isi, sah, ucap) => {
    if (S.sibuk) return;
    const s = S, dulu = cap(t), dari = langkahNo(t), p = $('#panel');
    let jawapan, gagal, terbaca = true;
    s.sibuk = t; p.setAttribute('aria-busy', 'true');
    if (f) $('.ralat', f).textContent = '';
    try { jawapan = await (fungsi === 'urusan_tanda_susulan' ? pasti : API.rpc)(fungsi, isi); } catch (e) { gagal = e; }
    if (s !== S || gagal && tamat(gagal)) return;
    if (!gagal && !sah(jawapan)) gagal = { kod: 'status_salah' }; /* contohnya bayaran ini sudah sampai tadi, kemudian dibatalkan di peranti lain */
    if (!gagal || gagal.ragu || BERUBAH.includes(gagal.kod)) try { await muat(); } catch (e) { if (s !== S || tamat(e)) return; terbaca = false; s.putus = true; }
    if (s !== S) return;
    s.sibuk = false; p.removeAttribute('aria-busy'); $('.bantu--tunggu')?.remove();
    if (jawapan && !terbaca) s.semua = s.semua.map(x => (x.id === t.id ? { ...x, ...jawapan } : x)); /* jawapan pangkalan data sendiri, walaupun senarai penuh gagal dibaca */
    lukisNota();
    const kini = cari(t.id), berubah = cap(kini) !== dulu, sini = s.buka === t.id, siapa = sini ? t.nama : `${t.nama} (${t.rujukan})`;
    /* status_salah termasuk: pelayar kadang-kadang menghantar semula sendiri, dan kali kedua ditolak kerana kali pertama sudah berjaya. */
    const siap = !gagal || terbaca && kini && (gagal.ragu || gagal.kod === 'status_salah') && sah(kini);
    if (siap || terbaca && berubah && (gagal.ragu || BERUBAH.includes(gagal.kod))) {
      if (sini) s.kotak = null;
      alih(lukisSenarai);
      if (sini) {
        lukisPanel(); selaras(); tanda();
        if (kini) { gerak(kini, dari); $('#panel').scrollTo({ top: 0 }); $('#status').focus({ preventScroll: true }); } else $('#utama').focus({ preventScroll: true });
      }
      const x = !kini ? RALAT.tiada_tempahan : siap ? ucap(kini) : gagal.ragu ? RALAT.status_salah : RALAT[gagal.kod];
      return siap || !sini || !kini ? kata(`${siapa}: ${x}`) : ralat(null, x);
    }
    if (terbaca) lukisSenarai();
    const ayat = !gagal.ragu ? RALAT[gagal.kod] || RALAT.pelayan : terbaca ? 'Perubahan ini belum sampai ke pangkalan data. Cuba lagi.' : 'Sambungan terputus, jadi kami belum pasti sama ada ini sudah disimpan. Semak internet, kemudian cuba lagi.';
    if (sini && terbaca && lapangan(kini) !== s.lapang) { lukisPanel(); $('#panel').scrollTop = 0; $('#status').focus({ preventScroll: true }); return ralat(null, ayat); } /* siapa yang boleh hadir sudah berubah */
    sini && (!f || f.isConnected) ? ralat(f, ayat) : kata(`${siapa}: ${ayat}`);
  };
  /* Garis oren bergerak dari langkah lama ke langkah baharu. */
  const gerak = (t, dari) => {
    const j = $('.jalur-f'), ke = langkahNo(t);
    if (halus.matches || dari < 0 || ke <= dari) return;
    const li = $$('li', j)[ke];
    li.classList.remove('terang'); j.style.setProperty('--i', dari); void j.offsetWidth; j.style.setProperty('--i', ke); li.classList.add('terang');
  };
  /* Kunci yang sama dipakai selagi senarai bayaran tempahan itu belum berubah, walaupun panel ditutup dan dibuka semula.
     Jumlah yang dilihat pada skrin (p_dibayar) turut dihantar, jadi pangkalan data menolak bayaran daripada skrin lama. */
  const kunciBayar = t => { const b = JSON.stringify(t.bayaran), k = S.kunci[t.id]; return (k?.b === b ? k : (S.kunci[t.id] = { b, id: crypto.randomUUID() })).id; };
  const rekodBayaran = (t, f, jenis) => {
    kemasTarikh();
    const x = f.jumlah.value.trim(), n = Number(x.replace(/,/g, '')); /* koma hanya untuk ribu, seperti 1,234.50. "1,50" ditolak, bukan dibaca sebagai 150 */
    if (!(n > 0) || !/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(x)) return ralat(f, RALAT.jumlah_salah, f.jumlah);
    if (n > baki(t)) return ralat(f, `Jumlah ini melebihi baki ${A.rm(baki(t))}.`, f.jumlah);
    if (!f.terima.value || f.terima.value > A.hariIni()) return ralat(f, 'Tarikh terima tidak boleh selepas hari ini.', f.terima);
    const kunci = kunciBayar(t), terima = f.terima.value;
    jalankan(t, f, 'urusan_bayaran', { p_id: t.id, p_jenis: jenis, p_jumlah: n, p_diterima: terima, p_kunci: kunci, p_dibayar: t.dibayar }, k => k.bayaran.some(b => b.kunci === kunci && !b.batal && b.jenis === jenis && A.sen(b.jumlah) === A.sen(n) && b.diterima === terima),
      k => `${A.rm(n)} direkod. ${k.status === 'tunggu_deposit' ? `Deposit kurang ${A.rm(A.depositKurang(k))} lagi` : t.status === 'tunggu_deposit' ? 'Tarikh dikunci' : k.baki > 0 ? `Baki ${A.rm(k.baki)}` : 'Bayaran penuh'}`);
  };
  const simpanSesi = (t, f) => {
    const v = f.sesi && new FormData(f).get('sesi');
    if (!v) return ralat(f, 'Pilih satu sesi dahulu.', $('input', f));
    if (v === t.pilihan) return ralat(f, 'Ini sesi yang sama.', $('input:checked', f));
    jalankan(t, f, 'urusan_pilih', { p_id: t.id, p_pilihan: v }, k => k.pilihan === v, k => `${A.sesi(k)}, ${A.rm(k.harga)}`);
  };

  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, t = S.sedia && cari(S.buka);
    if (f.id === 'masuk') return cubaMasuk(f);
    if (S.sedia && H.hantar(f)) return;
    if (!t || S.sibuk || basi(t)) return;
    if (f.id === 'borang-batal') return f.sebab.value ? jalankan(t, f, 'urusan_batal', { p_id: t.id, p_sebab: f.sebab.value, p_status: t.status, p_dibayar: t.dibayar }, k => k.status === 'batal', () => 'tempahan ditutup') : ralat(f, 'Pilih satu sebab supaya ia tersimpan.', f.sebab);
    const silap = S.kotak?.id;
    if (f.id === 'borang-silap') return f.sebab.value ? jalankan(t, f, 'urusan_batal_bayaran', { p_bayaran: silap, p_sebab: f.sebab.value }, k => k.bayaran.some(b => b.id === silap && b.batal), () => 'rekod bayaran dibatalkan') : ralat(f, 'Pilih satu sebab supaya ia tersimpan.', f.sebab);
    if (f.id === 'borang-bayar') return rekodBayaran(t, f, 'baki');
    if (f.id === 'borang-sesi') return simpanSesi(t, f);
    if (f.id === 'borang-tukar') {
      const tk = f.tarikh.value, m = f.mula.value, j = f.juru?.value || null, j2 = f.juru2?.value || null;
      if (!tk || tk < A.hariIni()) return ralat(f, 'Pilih tarikh hari ini atau selepasnya.', f.tarikh);
      if (tk === t.tarikh && m === t.mula && (!j || j === t.jurugambar) && (!j2 || j2 === t.jurugambar2)) return ralat(f, 'Ini tarikh dan masa yang sama.', f.tarikh);
      if (j2 && j === j2) return ralat(f, RALAT.perlu_dua, f.juru2);
      const izin = t.status === 'dikunci' && !A.tukarPercuma(t);
      if (izin !== S.kotak.izin) { /* tengah malam berlalu semasa borang terbuka */
        lukisPanel(); const b = $('#borang-tukar'); b.tarikh.value = tk; b.mula.value = m; if (j) b.juru.value = j; if (j2) b.juru2.value = j2;
        S.kotor = true; semakLapang(); return ralat(b, RALAT.tidak_percuma, b.tarikh);
      }
      return jalankan(t, f, 'urusan_tukar_tarikh', { p_id: t.id, p_tarikh: tk, p_mula: m, p_jurugambar: j, p_izin: izin, ...(j2 && { p_kedua: j2 }) }, k => k.tarikh === tk && k.mula === m && (!j || k.jurugambar === j) && (!j2 || k.jurugambar2 === j2), k => `tarikh sekarang ${A.bila(k)}`);
    }
    if (f.id !== 'borang') return;
    switch (t.status) {
      case 'baharu': {
        if (!t.pilihan) return simpanSesi(t, f);
        const [j, j2] = new FormData(f).getAll('juru');
        if (A.dua(t)) {
          if (!j2) return ralat(f, 'Pilih dua jurugambar dahulu.', $('input:enabled:not(:checked)', f));
          return jalankan(t, f, 'urusan_sahkan', { p_id: t.id, p_jurugambar: j, p_kedua: j2 }, k => k.status === 'tunggu_deposit' && k.jurugambar === j && k.jurugambar2 === j2, k => `tarikh ditahan sampai ${A.saat(k.tahan_hingga)}. Sekarang beritahu pelanggan`);
        }
        return j ? jalankan(t, f, 'urusan_sahkan', { p_id: t.id, p_jurugambar: j }, k => k.status === 'tunggu_deposit' && k.jurugambar === j, k => `tarikh ditahan sampai ${A.saat(k.tahan_hingga)}. Sekarang beritahu pelanggan`) : ralat(f, 'Pilih jurugambar dahulu.', $('input:enabled', f));
      }
      case 'tunggu_deposit': return rekodBayaran(t, f, 'deposit');
      case 'gambar_dihantar': return rekodBayaran(t, f, 'baki');
      case 'menyunting': {
        const v = f.pautan.value.trim();
        return /^https:\/\/[^\s<>"']+$/.test(v) && v.length <= 500 ? jalankan(t, f, 'urusan_maju', { p_id: t.id, p_ke: 'gambar_dihantar', p_pautan: v }, k => k.gambar === v, () => 'pautan disimpan. Mesej untuk pelanggan sudah sedia') : ralat(f, RALAT.pautan_salah, f.pautan);
      }
    }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('button, [data-tutup]'); if (!b) return;
    const d = b.dataset;
    if ('tunjuk' in d) { const i = $('[name=kata]'), x = i.type === 'password'; i.type = x ? 'text' : 'password'; b.textContent = x ? 'Sembunyi' : 'Tunjuk'; b.setAttribute('aria-pressed', x); return i.focus(); }
    if ('ulang' in d) return mulaKerja();
    if (b.id === 'keluar') { API.keluar(); return lukisMasuk(); }
    if (!S.sedia) return;
    const t = cari(S.buka);
    if (d.buka || d.susul) buka(+(d.buka || d.susul));
    else if ('tutup' in d) tutup();
    else if (d.tab) pilihTab(d.tab);
    else if (d.hal) { if (terbuka()) { S.buka = S.kotak = S.borang = S.orang = S.promo = null; lukisPanel(); selaras(); } S.hal = d.hal; S.cari = ''; H.mula(d.hal); lukisNav(); lukisUtama(); H.masuk(d.hal); scrollTo(0, 0); $('#utama').scrollTop = 0; $(`#nav [data-hal="${d.hal}"]`).focus({ preventScroll: true }); }
    else if ('kosongkan' in d) { S.cari = ''; $('#cari').value = ''; lukisSenarai(); $('#cari').focus(); }
    else if (H.klik(d)) return;
    else if (!t || S.sibuk) return;
    else if ('kotak' in d) bukaKotak(d.kotak, +d.id || null);
    else if (('maju' in d || 'balas' in d || 'jawab' in d || 'beritahu' in d || 'hubungi' in d) && basi(t)) return;
    else if ('maju' in d) { const ke = A.LANGKAH[langkahNo(t) + 1]; jalankan(t, null, 'urusan_maju', { p_id: t.id, p_ke: ke, p_pautan: null }, k => k.status === ke, k => A.NAMA[k.status].toLowerCase()); }
    else if ('balas' in d) jalankan(t, null, 'urusan_balas', { p_id: t.id }, k => k.dibalas_pada !== t.dibalas_pada, () => 'sekarang menunggu jawapan pelanggan');
    else if ('beritahu' in d) jalankan(t, null, 'urusan_beritahu', { p_id: t.id, p_tahan: t.tahan_hingga }, k => k.diberitahu, () => 'sekarang menunggu deposit pelanggan');
    else if ('jawab' in d) jalankan(t, null, 'urusan_jawab', { p_id: t.id }, k => k.dijawab_pada !== t.dijawab_pada, () => 'giliran awak membalas');
    else if ('hubungi' in d) {
      const u = susul(t); if (!u) return lukisPanel();
      /* Fungsi ini tidak memulangkan apa-apa. Hilangnya daripada senarai bukan bukti, sebab peringatan 7 hari hilang sendiri bila tiba 3 hari. */
      jalankan(t, null, 'urusan_tanda_susulan', { p_id: t.id, p_jenis: u.jenis }, k => { if (k !== null) return false; S.susulan = S.susulan.filter(x => x.id !== t.id || x.jenis !== u.jenis); return true; }, () => 'ditanda sudah dihubungi');
    }
    else if ('salin' in d) { if (mesejLapuk(t)) return; try { await navigator.clipboard.writeText($('#ucap').textContent); kata('Mesej disalin'); } catch { getSelection().selectAllChildren($('#ucap')); kata('Mesej dipilih. Tekan Ctrl C untuk salin'); } }
  });
  /* Tempahan berubah di peranti lain semasa borang sedang diisi: mesej lama (contohnya permintaan deposit yang sudah dibayar) tidak boleh terhantar. */
  const jagaWa = e => {
    if (!e.target.closest('#wa')) return;
    const t = S.sedia && cari(S.buka);
    if (!t || S.sibuk || mesejLapuk(t)) e.preventDefault();
  };
  document.addEventListener('click', jagaWa); document.addEventListener('auxclick', jagaWa);
  document.addEventListener('input', e => {
    e.target.removeAttribute('aria-invalid');
    if (e.target.name === 'terima') e.target.dataset.disentuh = '';
    if (e.target.id === 'cari') { S.cari = e.target.value; return lukisSenarai(); }
    if (e.target.closest('#panel')) S.kotor = true;
    if (e.target.name === 'juru' && e.target.form?.id === 'borang') {
      const f = e.target.form, lebih = e.target.type === 'checkbox' && new FormData(f).getAll('juru').length > 2;
      const t = cari(S.buka), wajib = !!t && A.dua(t) && !t.boleh_ganti && t.minta_jurugambar === e.target.value && !e.target.checked;
      if (wajib) { e.target.checked = true; ralat(f, `Pelanggan mahu ${A.juru(e.target.value)} sebagai salah seorang jurugambar.`, e.target); }
      if (lebih) { e.target.checked = false; ralat(f, 'Dua orang sahaja. Buang satu pilihan dahulu.', e.target); }
      kemasMesej(cari(S.buka));
    }
    if (e.target.closest('#borang-tukar')) semakLapang();
  });
  document.addEventListener('keydown', e => {
    if (!S.sedia) return;
    if (e.key === 'Escape' && terbuka() && !S.sibuk) return S.kotak ? bukaKotak(null) : tutup();
    if (!e.target.closest?.('#tab') || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const i = TAB.findIndex(x => x.id === S.tab), n = TAB.length;
    pilihTab(TAB[e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n].id);
  });
  document.addEventListener('change', e => { if (S.sedia && e.target.id === 'pergi') H.pergi(e.target.value); });
  addEventListener('resize', () => garis());
  lebar.addEventListener('change', () => { if (S.sedia) { selaras(); garis(); } });

  /* ---------- Kemas kini sendiri ---------- */
  /* Permintaan baharu masuk tanpa memuat semula. Apa yang sedang ditaip tidak diganggu. */
  const tinjau = async () => {
    const s = S;
    if (!s.sedia || s.sibuk || document.hidden || Date.now() - s.kemas < SEGAR) return;
    const dulu = new Map(s.semua.map(t => [t.id, cap(t)]));
    try { await muat(); } catch (e) { if (s === S && !tamat(e)) { s.putus = true; lukisNota(); } return; }
    if (s !== S || s.sibuk) return;
    lukisNota();
    const baharu = s.semua.filter(t => !dulu.has(t.id));
    baharu.length || dulu.size !== s.semua.length ? alih(lukisSenarai) : lukisSenarai();
    if (baharu.length) kata(baharu.length === 1 ? `Permintaan baharu daripada ${baharu[0].nama}` : `${baharu.length} permintaan baharu`);
    H.segar();
    const t = cari(s.buka);
    const berubah = t && cap(t) !== s.lukisan, sedangIsi = s.kotor || s.kotak;
    if (!s.buka || t && !berubah && (sedangIsi || lapangan(t) === s.lapang && kerja(t) === s.kerja)) return;
    if (t && sedangIsi) return ralat(null, 'Tempahan ini baru berubah di tempat lain. Apa yang awak tulis belum disimpan.');
    const p = $('#panel'), y = p.scrollTop, dalam = p.contains(document.activeElement);
    lukisPanel(); selaras(); p.scrollTop = y;
    if (dalam) (t ? $('#status') : $('#utama')).focus({ preventScroll: true });
    if (!t) kata(RALAT.tiada_tempahan);
  };
  /* Tengah malam berlalu semasa borang bayaran terbuka: tarikh yang belum disentuh ikut hari baharu; yang dipilih sendiri kekal. */
  const kemasTarikh = () => { if (S.sedia) for (const i of $$('#panel [name=terima]')) { const h = A.hariIni(); if (i.max === h) continue; i.max = h; if (!('disentuh' in i.dataset)) i.value = i.defaultValue = h; } };
  const denyut = () => { kemasTarikh(); tinjau(); };
  setInterval(denyut, TINJAU);
  document.addEventListener('visibilitychange', denyut);
  addEventListener('online', tinjau);
  /* Log keluar di satu tab menutup semua tab; halaman lama dalam sejarah pelayar tidak menunjuk data selepas log keluar. */
  addEventListener('storage', e => { if (K.sambungan.url && (e.key === API.NAMA || e.key === null) && !API.ada() && !$('#masuk')) lukisMasuk('Awak sudah log keluar.'); });
  addEventListener('pageshow', e => { if (e.persisted && S.sedia && !API.ada()) lukisMasuk(); });

  if (!K.sambungan.url) { bersihkan(); $('#utama').innerHTML = '<div class="pintu"><h1>Belum disambung</h1><p>Alamat ini tiada pangkalan data. Dalam komputer, buka halaman ini melalui <b>npm run cuba</b>.</p></div>'; }
  else { S = awal(); API.ada() ? mulaKerja() : lukisMasuk(); }
})();
