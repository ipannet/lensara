/* Dua halaman pengurus: Kalendar (jadual jurugambar, tutup dan buka tarikh) dan Pelanggan (senarai dan profil).
   Rangka, panel dan aliran tempahan kekal dalam urusan.js; peraturan dan ayat dalam aturan.js.
   K.halaman(U): U membawa alat yang dikongsi oleh urusan.js. U.S dan U.A sentiasa sesi semasa. */
(() => {
  const K = window.LENSARA;
  K.halaman = U => {
    const { API, $, $$, esc, ic, RALAT, kata, ralat, tamat, muat, lukisSenarai, lukisPanel, lukisNota, selaras, tutup } = U;
    const besar = s => s[0].toUpperCase() + s.slice(1);
    const JENIS = { kosong: 'kosong', ditahan: 'tunggu deposit', dikunci: 'dikunci', tutup: 'ditutup' };
    const kepalaPanel = (tajuk, isi = '') => `<div class="buka"><div><h2 id="tajuk-panel" tabindex="-1">${esc(tajuk)}</h2>${isi}</div><button type="button" class="icon-btn" data-tutup aria-label="Tutup butiran">${ic('i-tutup')}</button></div>`;
    /* Baca semula selepas sesuatu disimpan. true: skrin menunjuk data terbaharu. */
    const bacaSemula = async s => { try { await muat(); } catch (e) { if (s !== U.S || tamat(e)) return null; s.putus = true; return false; } return s === U.S || null; };

    /* ---------- Kalendar ---------- */
    const hariPilih = () => { const s = U.S, h = U.A.hariIni(), dalam = x => x && x >= s.minggu && x <= U.A.tambah(s.minggu, 6); return dalam(s.hari) ? s.hari : dalam(h) ? h : s.minggu; };
    const kepalaKalendar = () => `<div class="alih-m"><button type="button" class="btn btn--garis" data-minggu="-7" aria-label="Sebelum: tujuh hari sebelumnya">Sebelum</button><button type="button" class="btn btn--garis" data-minggu="7" aria-label="Seterusnya: tujuh hari berikutnya">Seterusnya</button>
      <label class="medan pergi"><span class="sr">Pergi ke tarikh</span><input type="date" id="pergi" value="${U.S.minggu}"></label><button type="button" class="btn btn--sm" data-tutup-tarikh>Tutup tarikh</button></div>`;
    const petak = (j, h, k) => {
      const A = U.A, bila = `${A.tarikh(h.tarikh)}, ${A.masa(k.mula, k.n)}`, kelas = `ptk ptk--${k.jenis} ptk--n${k.n}`;
      if (k.id) return `<button type="button" class="${kelas}" data-buka="${k.id}" aria-label="${esc(`${j.nama}, ${bila}: ${k.nama}, ${JENIS[k.jenis]}`)}">${esc(A.singkat(k.nama))}</button>`;
      if (h.lepas) return `<span class="${kelas} ptk--lepas"><span class="sr">${bila}: sudah lepas</span></span>`;
      return `<button type="button" class="${kelas}" data-petak="${esc(j.id)}|${h.tarikh}|${k.mula}|${k.n}" aria-label="${esc(`${j.nama}, ${bila}: ${JENIS[k.jenis]}. ${k.jenis === 'tutup' ? 'Buka semula' : 'Tutup masa ini'}`)}">${k.jenis === 'tutup' ? 'Ditutup' : ''}</button>`;
    };
    const isiKalendar = () => {
      const s = U.S, A = U.A, j = s.jadual?.dari === s.minggu ? s.jadual : null;
      if (!j) return '<p class="tunggu" role="status">Memuatkan jadual</p>';
      if (j.gagal) return `<div class="tiada">${U.LAKAR}<h2>Jadual tidak dapat dibaca</h2><p>Semak sambungan internet. Jangan beri tarikh kepada pelanggan sehingga jadual keluar semula.</p><button type="button" class="btn btn--garis" data-minggu="0">Cuba semula</button></div>`;
      const x = A.jadualMinggu(s.minggu, j.isi), pilih = hariPilih(), hari = x[0]?.hari || [], ini = A.hariIni(), nama = t => A.tarikh(t).split(/,? /), belum = A.belumSah(s.minggu), dua = A.duaTempat(s.minggu);
      return `<div class="kal"><div class="kal__utama"><ul class="kal__hari" aria-label="Pilih hari">${hari.map((h, i) => { const [a, n] = nama(h.tarikh), ada = x.some(y => y.hari[i].petak.some(k => k.id)); return `<li><button type="button" data-hari="${h.tarikh}" aria-pressed="${h.tarikh === pilih}">${a}<b>${n}</b><i class="${ada ? 'ada' : ''}"></i>${ada ? '<span class="sr">ada shoot</span>' : ''}</button></li>`; }).join('')}</ul>
        <p class="kal__tajuk">${A.tarikh(pilih, true)}</p>
        <div class="jad"><div class="jad__atas" aria-hidden="true"><span>Jurugambar</span>${hari.map(h => { const [a, n] = nama(h.tarikh); return `<b class="${h.tarikh === ini ? 'ini' : ''}">${a} ${n}</b>`; }).join('')}</div>
        ${x.map(y => `<section class="jad__juru" aria-label="${esc(y.nama)}"><h2>${esc(y.nama)}</h2><p class="jad__masa" aria-hidden="true"><span>Pagi</span><span>Petang</span><span>Malam</span></p>${y.hari.map(h => `<div class="jad__hr ${h.tarikh === pilih ? 'dipilih' : ''}">${h.petak.map(k => petak(y, h, k)).join('')}</div>`).join('')}</section>`).join('')}
        <ul class="jad__petunjuk">${['kosong', 'ditahan', 'dikunci', 'tutup'].map(k => `<li><i class="ptk--${k}"></i>${besar(JENIS[k])}</li>`).join('')}</ul></div></div>
        <div class="kal__sisi">${dua.map(d => `<section class="amaran"><h2>${esc(d.tajuk)}</h2><p>${esc(d.ayat)}</p></section>`).join('')}
        <section class="kumpulan"><h2>Belum disahkan ${belum.length ? `<b>${belum.length}</b>` : ''}</h2>${belum.length ? `<p>Permintaan dalam tujuh hari ini yang belum mengambil tarikh sesiapa.</p><ul class="baris-baris">${belum.map(t => `<li><button type="button" class="slaid slaid--baris belum" data-buka="${t.id}"><span class="slaid__siapa"><strong>${esc(t.nama)}</strong><span>${A.bila(t)}</span><span>${esc(A.arahan(t).buat)}</span></span>${ic('i-kanan')}</button></li>`).join('')}</ul>` : '<p>Tiada permintaan yang menunggu dalam tujuh hari ini.</p>'}</section></div></div>`;
    };
    const bacaKalendar = async () => {
      const s = U.S, dari = s.minggu;
      s.jadual = null; lukisSenarai();
      const ok = await bacaSemula(s);
      if (ok === null) return;
      if (!ok && s.minggu === dari) s.jadual = { dari, gagal: true };
      lukisNota();
      if (s.hal === 'kalendar') lukisSenarai();
    };
    const pergi = dari => { const s = U.S; s.minggu = dari; s.hari = null; const i = $('#pergi'); if (i) i.value = dari; bacaKalendar(); };

    const mulaBorang = (b, balik) => { const s = U.S; s.buka = s.kotak = null; s.borang = b; s.balik = balik; lukisPanel(); $('#panel').scrollTop = 0; selaras(); U.tanda(); $('#tajuk-panel').focus({ preventScroll: true }); };
    const panelJadual = () => {
      const b = U.S.borang, A = U.A, t = b.mod === 'tutup', ini = A.hariIni();
      return `${kepalaPanel(t ? 'Tutup tarikh' : 'Buka semula tarikh')}<div class="isi"><form id="borang-jadual" class="borang-jadual" novalidate><p>${t ? 'Pelanggan tidak boleh memilih masa yang ditutup. Tempahan yang sudah ada tidak dibatalkan.' : 'Masa ini boleh dipilih oleh pelanggan semula. Tempahan yang sudah ada tidak berubah.'}</p>
        <fieldset class="pilih"><legend>Jurugambar</legend>${U.S.tetapan.jurugambar.filter(j => j.aktif || j.id === b.juru).map(j => `<label><input type="radio" name="juru" value="${esc(j.id)}" ${j.id === b.juru ? 'checked' : ''}><span>${esc(j.nama)}</span></label>`).join('')}</fieldset>
        <div class="medan-dua"><label class="medan">Hari pertama<input type="date" name="dari" value="${b.dari}" min="${ini}" required></label><label class="medan">Hari terakhir<input type="date" name="hingga" value="${b.dari}" min="${ini}" required></label></div>
        <fieldset class="pilih pilih--tiga"><legend>Bahagian hari</legend>${A.MASA.map(m => `<label><input type="checkbox" name="bahagian" value="${m}" ${b.bahagian.includes(m) ? 'checked' : ''}><span>${besar(m)}</span></label>`).join('')}</fieldset>
        <div class="ralat" role="alert"></div><button class="btn">${t ? 'Tutup tarikh ini' : 'Buka semula'}</button></form></div>`;
    };
    const halang = (f, x) => { const A = U.A, t = x[0]; $('.ralat', f).innerHTML = `<p>Belum ditutup. ${esc(t.nama)} ada shoot pada ${A.bila(t)}${x.length > 1 ? `, dan ${x.length - 1} lagi dalam tempoh ini` : ''}. Tukar tarikh shoot itu dahulu, atau tutup masa yang lain.</p><button type="button" class="link" data-buka="${t.id}">Buka tempahan ${esc(t.nama)}</button>`; $('.ralat', f).scrollIntoView({ block: 'nearest' }); };
    const simpanJadual = async f => {
      const s = U.S, A = U.A, b = s.borang, t = b.mod === 'tutup', j = new FormData(f).get('juru'), dari = f.dari.value, hingga = f.hingga.value, bhg = $$('[name=bahagian]:checked', f).map(e => e.value);
      if (s.sibuk) return;
      $('.ralat', f).textContent = '';
      if (!j) return ralat(f, 'Pilih jurugambar dahulu.', $('[name=juru]', f));
      if (!dari || dari < A.hariIni()) return ralat(f, 'Hari pertama mesti hari ini atau selepasnya.', f.dari);
      if (!hingga || hingga < dari) return ralat(f, 'Hari terakhir mesti sama atau selepas hari pertama.', f.hingga);
      if (A.beza(hingga) - A.beza(dari) > 100) return ralat(f, 'Paling lama 100 hari sekali. Bahagikan tempoh yang lebih panjang.', f.hingga);
      if (!bhg.length) return ralat(f, 'Pilih sekurang-kurangnya satu bahagian hari.', $('[name=bahagian]', f));
      if (t) { const x = A.halangTutup(j, dari, hingga, bhg); if (x.length) return halang(f, x); }
      const p = $('#panel');
      let gagal;
      s.sibuk = { id: 0, rujukan: 'jadual', nama: A.juru(j) }; p.setAttribute('aria-busy', 'true');
      try { await U.pasti(t ? 'urusan_tutup' : 'urusan_buka', { p_jurugambar: j, p_dari: dari, p_hingga: hingga, p_bahagian: bhg, ...(t && { p_sebab: null }) }); } catch (e) { gagal = e; }
      if (s !== U.S || gagal && tamat(gagal)) return;
      const terbaca = await bacaSemula(s);
      if (terbaca === null) return;
      if (!terbaca) s.jadual = { dari: s.minggu, gagal: true }; /* sudah atau mungkin berubah, jadi jadual lama tidak boleh ditunjuk */
      s.sibuk = false; p.removeAttribute('aria-busy'); $('.bantu--tunggu')?.remove();
      lukisNota(); lukisSenarai();
      const sini = s.borang === b && f.isConnected, tempoh = `${A.tarikh(dari)}${hingga > dari ? ` hingga ${A.tarikh(hingga)}` : ''}, ${bhg.length === 3 ? 'sepanjang hari' : bhg.join(' dan ')}`;
      if (!gagal) { if (sini) tutup(); return kata(`${A.juru(j)}, ${tempoh}: ${t ? 'ditutup' : 'dibuka semula'}`); }
      const x = gagal.kod === 'ada_tempahan' && terbaca ? A.halangTutup(j, dari, hingga, bhg) : [], ayat = gagal.ragu ? 'Sambungan terputus, jadi kami belum pasti sama ada ini sudah disimpan. Semak internet, kemudian cuba lagi.' : RALAT[gagal.kod] || RALAT.pelayan;
      if (!sini) return kata(`${A.juru(j)}, ${tempoh}: ${ayat}`);
      x.length ? halang(f, x) : ralat(f, ayat);
    };

    /* ---------- Pelanggan ---------- */
    const isiPelanggan = () => {
      const s = U.S, x = U.A.orang(s.cari.trim());
      return x.length ? `<ul class="baris-baris">${x.map(o => `<li><button type="button" class="slaid slaid--baris orang" data-orang="${o.id}"><span class="slaid__siapa"><strong>${esc(o.nama)}</strong><span>${esc(U.A.telefon(o.telefon))}</span></span><span class="slaid__bila">${o.ayat}</span><span class="slaid__keadaan"><span>${o.n} tempahan</span></span>${ic('i-kanan')}</button></li>`).join('')}</ul>`
        : `<div class="tiada">${U.LAKAR}<p>${s.cari.trim() ? 'Tiada pelanggan yang sepadan. Cuba nama atau nombor telefon.' : 'Senarai ini terisi sendiri apabila pelanggan menghantar borang tempahan.'}</p>${s.cari.trim() ? '<button type="button" class="btn btn--garis" data-kosongkan>Kosongkan carian</button>' : ''}</div>`;
    };
    const bacaProfil = async id => {
      const s = U.S, n = s.profilNo = (s.profilNo || 0) + 1;
      let x;
      try { x = { id, isi: await API.rpc('urusan_pelanggan', { p_id: id }) }; } catch (e) { if (s !== U.S || tamat(e)) return; x = { id, gagal: e.kod }; }
      if (s !== U.S || n !== s.profilNo || s.orang !== id) return;
      if (x.gagal && s.profil?.isi && s.profil.id === id) return; /* data yang sudah ada kekal; nota di atas menyebut talian terputus */
      const sama = JSON.stringify(x) === JSON.stringify(s.profil);
      s.profil = x;
      if (!s.buka && !s.kotor && !sama) { const p = $('#panel'), y = p.scrollTop, dalam = p.contains(document.activeElement); lukisPanel(); p.scrollTop = y; if (dalam) $('#tajuk-panel').focus({ preventScroll: true }); }
    };
    const bukaOrang = id => { const s = U.S; s.buka = s.kotak = s.borang = s.promo = null; s.orang = id; s.balik = `[data-orang="${id}"]`; if (s.profil?.id !== id) s.profil = null; lukisPanel(); $('#panel').scrollTop = 0; U.susun(); U.tanda(); $('#tajuk-panel').focus({ preventScroll: true }); bacaProfil(id); };
    const promosi = v => {
      const s = U.S;
      if (s.promo === 'henti') return '<p>Pelanggan ini tidak akan masuk senarai ajakan lagi. Awak hanya boleh membenarkannya semula kalau dia menanda persetujuan pada borang baharu.</p><div class="deret"><button type="button" class="btn btn--sm btn--merah" data-promo="henti-ya">Ya, jangan hubungi</button><button type="button" class="btn btn--garis" data-promo="">Jangan ubah</button></div>';
      if (v.promosi) return '<p>Bersetuju dihubungi tentang sesi dan tawaran akan datang.</p><div class="deret"><button type="button" class="btn btn--garis" data-promo="henti">Jangan hubungi untuk promosi</button></div>';
      if (v.promosi_minta_semula) return '<p>Dahulu minta jangan dihubungi, tetapi persetujuan ditanda semula pada borang yang lebih baharu. Nombor telefon boleh dikongsi, jadi pastikan ia orang yang sama.</p><div class="deret"><button type="button" class="btn btn--garis" data-promo="benar">Benarkan semula</button></div>';
      return '<p>Tiada persetujuan, jadi jangan hantar mesej promosi. Mesej tentang tempahan masih boleh dihantar.</p>';
    };
    const panelOrang = () => {
      const s = U.S, A = U.A, o = A.orang('').find(x => x.id === s.orang), v = s.profil?.id === s.orang ? s.profil : null;
      if (!o) return `${kepalaPanel('Pelanggan ini tiada lagi')}<div class="isi"><p>Rekodnya sudah dipadam atau digabungkan.</p></div>`;
      const atas = kepalaPanel(o.nama, `<p>${esc(A.telefon(o.telefon))}</p>`);
      if (!v) return `${atas}<div class="isi"><p class="tunggu" role="status">Memuatkan profil</p></div>`;
      if (v.gagal) return `${atas}<div class="isi"><p>${RALAT[v.gagal] || RALAT.pelayan}</p><button type="button" class="btn btn--garis" data-orang="${o.id}">Cuba semula</button></div>`;
      s.notaAsas = v.isi.nota; /* nota yang ditunjuk; dibandingkan semula sebelum menyimpan */
      const x = v.isi, lain = x.telefon.filter(n => n !== o.telefon);
      return `${atas}<div class="isi"><div class="deret deret--atas"><a class="btn" href="https://wa.me/${esc(o.telefon)}" target="_blank" rel="noopener noreferrer">Buka WhatsApp</a></div>
        <dl class="butir butir--orang"><div><dt>Jumlah dibayar</dt><dd>${A.rm(x.dibayar)}</dd></div><div><dt>Datang daripada</dt><dd>${esc(x.sumber.map(k => A.SUMBER[k] || k).join(', ') || 'Tidak dijawab')}</dd></div>${o.lain.length ? `<div><dt>Nama lain</dt><dd>${esc(o.lain.join(', '))}</dd></div>` : ''}${lain.length ? `<div><dt>Nombor lain</dt><dd>${esc(lain.map(A.telefon).join(', '))}</dd></div>` : ''}</dl>
        <section class="kad"><h4>Tempahan</h4><ul class="nanti-nanti">${x.tempahan.map(t => `<li><button type="button" class="slaid nanti nanti--panah" data-buka="${t.id}"><span><strong>${esc(A.sesi(t))}</strong><span>${A.bila(t, true)}</span><span>${A.NAMA[t.status]}${t.jurugambar ? `, bersama ${esc(A.juru(t.jurugambar))}` : ''}</span></span>${ic('i-kanan')}</button></li>`).join('')}</ul></section>
        <form class="kad" id="borang-nota" novalidate><h4><label for="nota-orang">Nota awak</label></h4><textarea id="nota-orang" name="nota" rows="3" maxlength="2000" placeholder="Contohnya: anak takut kilat lampu">${esc(x.nota)}</textarea><p class="ralat" role="alert"></p><div class="deret"><button class="btn btn--garis">Simpan nota</button></div></form>
        <section class="kad" id="promosi"><h4 tabindex="-1">Mesej promosi</h4>${promosi(x)}<p class="ralat" role="alert"></p></section></div>`;
    };
    const namaOrang = id => U.A.orang('').find(x => x.id === id)?.nama || 'Pelanggan';
    const mulaSimpan = f => { const s = U.S; if (s.sibuk) return false; $('.ralat', f).textContent = ''; s.sibuk = { id: 0, rujukan: 'profil', nama: namaOrang(s.orang) }; $('#panel').setAttribute('aria-busy', 'true'); if (f.nota) f.nota.readOnly = true; return true; };
    const tamatSimpan = (s, f) => { s.sibuk = false; $('#panel').removeAttribute('aria-busy'); $('.bantu--tunggu')?.remove(); if (f.nota) f.nota.readOnly = false; };
    /* Simpan, kemudian baca profil semula. Dipanggil selepas mulaSimpan. jadi: nilai profil selepas perubahan, sebagai bukti ia sudah disimpan. */
    const ubahOrang = async (f, fungsi, isi, jadi, ucap) => {
      const s = U.S, id = s.orang, nama = namaOrang(id);
      let gagal, x;
      try { await API.rpc(fungsi, isi); } catch (e) { gagal = e; }
      if (s !== U.S || gagal && tamat(gagal)) return;
      try { x = await API.rpc('urusan_pelanggan', { p_id: id }); } catch (e) { if (s !== U.S || tamat(e)) return; }
      if (s !== U.S) return;
      if (gagal?.ragu && x && Object.keys(jadi).every(k => x[k] === jadi[k])) gagal = null;
      /* Mungkin sudah dihentikan: jangan tawarkan ajakan lagi, walaupun jawapannya belum pasti. */
      if (fungsi === 'urusan_henti_promosi' && (!gagal || gagal.ragu)) s.susulan = s.susulan.filter(u => u.jenis !== 'semula' || u.pelanggan_id !== id);
      tamatSimpan(s, f);
      const sini = s.orang === id && !s.buka && f.isConnected, draf = sini && f.id === 'promosi' && s.kotor ? { teks: $('#nota-orang').value, asas: s.notaAsas } : null;
      if (gagal) { const ayat = gagal.ragu ? 'Sambungan terputus, jadi kami belum pasti sama ada ini sudah disimpan. Semak internet, kemudian cuba lagi.' : RALAT[gagal.kod] || RALAT.pelayan; return sini ? ralat(f, ayat) : kata(`${nama}: ${ayat}`); }
      s.profilNo++; /* bacaan lama yang masih dalam perjalanan tidak boleh menimpa hasil ini */
      s.promo = null;
      if (s.orang === id) s.profil = x ? { id, isi: x } : s.profil?.isi ? { id, isi: { ...s.profil.isi, ...jadi } } : null; /* profil gagal dibaca semula: guna yang ada, dengan perubahan yang pasti sudah disimpan */
      if (sini) { s.kotor = false; lukisPanel(); if (draf) { $('#nota-orang').value = draf.teks; s.notaAsas = draf.asas; s.kotor = true; } $(f.id === 'promosi' ? '#promosi h4' : '#nota-orang')?.focus({ preventScroll: true }); if (!x) bacaProfil(id); }
      kata(`${nama}: ${ucap}`);
      if (f.id !== 'promosi') return;
      await bacaSemula(s); if (s === U.S) lukisNota();
    };
    const simpanNota = async f => {
      const s = U.S, id = s.orang, nota = f.nota.value.trim();
      if (nota === s.notaAsas) return kata('Nota tidak berubah');
      if (!mulaSimpan(f)) return;
      /* Peranti lain mungkin sudah menulis nota: jangan memadamnya tanpa sedar. */
      let kini; try { kini = await API.rpc('urusan_pelanggan', { p_id: id }); } catch (e) { if (s !== U.S || tamat(e)) return; tamatSimpan(s, f); return f.isConnected ? ralat(f, 'Nota belum disimpan. Semak internet, kemudian cuba lagi.') : kata(`${namaOrang(id)}: nota belum disimpan`); }
      if (s !== U.S) return;
      if (s.orang !== id || !f.isConnected) { tamatSimpan(s, f); return kata(`${namaOrang(id)}: nota belum disimpan`); }
      if (kini.nota !== s.notaAsas && kini.nota !== nota) { s.notaAsas = kini.nota; tamatSimpan(s, f); return ralat(f, `Nota ini baru diubah di tempat lain: "${kini.nota || 'kosong'}". Gabungkan apa yang perlu, kemudian simpan sekali lagi.`, f.nota); }
      ubahOrang(f, 'urusan_ubah_pelanggan', { p_id: id, p_nama: kini.nama, p_nota: nota }, { nota }, 'nota disimpan');
    };
    const klikPromo = x => {
      const s = U.S, id = s.orang, f = $('#promosi');
      if (s.sibuk || !s.profil?.isi) return;
      if (x === 'henti-ya') return mulaSimpan(f) && ubahOrang(f, 'urusan_henti_promosi', { p_id: id }, { promosi: false }, 'tidak akan dihubungi untuk promosi');
      if (x === 'benar') { const t = s.profil.isi.tempahan.filter(y => y.promosi).sort((a, b) => Date.parse(b.dicipta) - Date.parse(a.dicipta))[0]; return t && mulaSimpan(f) && ubahOrang(f, 'urusan_benar_promosi', { p_tempahan: t.id }, { promosi: true, promosi_minta_semula: false }, 'boleh dihubungi semula untuk promosi'); }
      s.promo = x || null; $('.deret--atas .btn').classList.toggle('btn--garis', !!s.promo); /* satu butang utama pada satu masa */
      f.innerHTML = `<h4 tabindex="-1">Mesej promosi</h4>${promosi(s.profil.isi)}<p class="ralat" role="alert"></p>`;
      $('h4', f).focus({ preventScroll: true });
    };

    /* ---------- Untuk urusan.js ---------- */
    return {
      kepala: hal => (hal === 'kalendar' ? kepalaKalendar() : ''),
      tajuk: hal => (hal === 'kalendar' ? U.A.julat(U.S.minggu) : `${U.A.orang('').length} pelanggan`),
      isi: hal => (hal === 'kalendar' ? isiKalendar() : isiPelanggan()),
      panel: () => (U.S.borang ? panelJadual() : panelOrang()),
      mula: hal => { const s = U.S; if (hal === 'kalendar') { s.minggu = U.A.hariIni(); s.hari = s.jadual = null; /* sentiasa bermula dari hari ini: yang lepas jarang diperlukan */ } },
      masuk: hal => { if (hal === 'kalendar') bacaKalendar(); },
      segar: () => { const s = U.S; if (s.orang && !s.buka && !s.kotor && !s.promo && !s.sibuk) bacaProfil(s.orang); },
      pergi: x => { if (/^\d{4}-\d\d-\d\d$/.test(x) && x >= '2020-01-01' && x <= U.A.tambah(U.A.hariIni(), 1000)) pergi(x); },
      hantar: f => (f.id === 'borang-jadual' ? (simpanJadual(f), true) : f.id === 'borang-nota' ? (U.S.sibuk || simpanNota(f), true) : false),
      klik: d => {
        const s = U.S, A = U.A;
        if (d.orang) bukaOrang(+d.orang);
        else if (d.minggu) pergi(A.tambah(s.minggu, +d.minggu));
        else if (d.hari) { s.hari = d.hari; lukisSenarai(); $(`[data-hari="${d.hari}"]`)?.focus({ preventScroll: true }); }
        else if ('tutupTarikh' in d) { const h = hariPilih(); mulaBorang({ mod: 'tutup', juru: '', dari: h < A.hariIni() ? A.hariIni() : h, bahagian: [...A.MASA] }, '[data-tutup-tarikh]'); }
        else if (d.petak) { const [juru, dari, m, n] = d.petak.split('|'), tutupkah = !s.jadual.isi[juru]?.[dari]?.includes(+m); mulaBorang({ mod: tutupkah ? 'tutup' : 'buka', juru, dari, bahagian: A.MASA.slice(+m, +m + +n) }, `[data-petak^="${juru}|${dari}|${m}|"]`); }
        else if ('promo' in d) klikPromo(d.promo);
        else return false;
        return true;
      }
    };
  };
})();
