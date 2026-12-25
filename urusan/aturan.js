/* Peraturan paparan halaman urusan: masa Malaysia, ayat dan susunan. Tiada DOM dan tiada rangkaian di sini, jadi boleh diuji sendiri.
   K.aturan({ kini, tetapan, semua })
     kini()    -> masa sekarang dalam milisaat
     tetapan   jawapan urusan_tetapan
     semua()   -> tempahan daripada urusan_senarai (dipakai untuk mencari sebab jurugambar tidak boleh hadir)
   Pangkalan data tetap yang memutuskan; di sini hanya apa yang ditunjuk kepada pengurus. */
(() => {
  const K = window.LENSARA, HARI = 864e5, JAM = 36e5;
  const JANJI = 14; /* hari untuk menghantar gambar selepas shoot, sama seperti janji di laman awam */
  const LANGKAH = ['baharu', 'tunggu_deposit', 'dikunci', 'sudah_shoot', 'menyunting', 'gambar_dihantar', 'selesai'];
  const NAMA = { baharu: 'Baharu', tunggu_deposit: 'Tunggu deposit', dikunci: 'Dikunci', sudah_shoot: 'Sudah shoot', menyunting: 'Menyunting', gambar_dihantar: 'Gambar dihantar', selesai: 'Selesai', batal: 'Batal' };
  const PENDEK = ['Baharu', 'Deposit', 'Dikunci', 'Shoot', 'Sunting', 'Hantar', 'Selesai'];
  const SUMBER = { instagram: 'Instagram', tiktok: 'TikTok', google: 'Google', kawan: 'Kawan atau keluarga', pernah: 'Pernah tempah', lain: 'Lain-lain' };
  const SEBAB_BATAL = { deposit_tamat: 'Deposit tidak diterima dalam tempohnya, jadi tarikh dilepaskan.' };
  const MASA = ['pagi', 'petang', 'malam'];
  const HARI3 = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'], HARIP = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const BLN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];

  /* Hari ditulis 'YYYY-MM-DD' dan dikira dalam UTC, supaya zon masa komputer tidak mengganggu. Malaysia sentiasa UTC+8. */
  const hariMs = s => Date.parse(s + 'T00:00:00Z');
  const tambah = (s, n) => new Date(hariMs(s) + n * HARI).toISOString().slice(0, 10);
  const my = ms => new Date(ms + 8 * JAM).toISOString();
  const rm = n => 'RM ' + Number(n).toLocaleString('en-MY', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  /* 60123456789 -> 012-345 6789 */
  const telefon = s => { const n = '0' + String(s).replace(/^60/, ''), k = n.startsWith('01') ? 3 : 2; return `${n.slice(0, k)}-${n.slice(k, -4)} ${n.slice(-4)}`; };

  K.aturan = ({ kini, tetapan: T, semua }) => {
    const hariIni = () => my(kini()).slice(0, 10);
    const beza = s => Math.round((hariMs(s) - hariMs(hariIni())) / HARI);
    const tarikh = (s, penuh) => { const d = new Date(hariMs(s)); return `${(penuh ? HARIP : HARI3)[d.getUTCDay()]}, ${d.getUTCDate()} ${BLN[d.getUTCMonth()]}${penuh || s.slice(0, 4) !== hariIni().slice(0, 4) ? ' ' + s.slice(0, 4) : ''}`; };
    const hariBagi = pada => my(Date.parse(pada)).slice(0, 10);
    const jam = pada => { const [j, m] = my(Date.parse(pada)).slice(11, 16).split(':').map(Number); return `${j % 12 || 12}${m ? '.' + String(m).padStart(2, '0') : ''} ${j < 12 ? 'pagi' : j < 14 ? 'tengah hari' : j < 19 ? 'petang' : 'malam'}`; };
    const saat = pada => `${tarikh(hariBagi(pada))}, ${jam(pada)}`;
    const jumlahJam = pada => (kini() - Date.parse(pada)) / JAM;
    const lama = pada => { const j = jumlahJam(pada); return j >= 24 ? `${Math.floor(j / 24)} hari` : j >= 1 ? `${Math.floor(j)} jam` : 'kurang sejam'; };
    const kala = h => (h === 0 ? 'hari ini' : h === 1 ? 'esok' : '');

    const juru = id => T.jurugambar.find(x => x.id === id)?.nama || '';
    const mulaNo = t => MASA.indexOf(t.mula);
    const masa = (m, n) => (n >= 3 ? 'sepanjang hari' : n === 2 ? `${MASA[m]} hingga ${MASA[m + 1]}` : MASA[m]);
    const akhir = t => tambah(t.tarikh, t.hari - 1);
    const bila = (t, penuh) => `${tarikh(t.tarikh, penuh)}${t.hari > 1 ? ` hingga ${tarikh(akhir(t), penuh)}` : ''}, ${masa(mulaNo(t), t.bahagian)}`;
    const sesi = t => t.sesi || 'Sesi belum dipilih';
    const lepas = t => akhir(t) < hariIni();
    const janji = t => tambah(akhir(t), JANJI);
    const sahkanBoleh = t => (t.status === 'baharu' && t.tarikh >= hariIni() ? t.kosong || [] : []);

    /* Pangkalan data memberi siapa yang boleh hadir, bukan sebabnya. Sebabnya dicari daripada tempahan lain. */
    const bertindih = (a, b) => a.tarikh <= akhir(b) && b.tarikh <= akhir(a) && mulaNo(a) < mulaNo(b) + b.bahagian && mulaNo(b) < mulaNo(a) + a.bahagian;
    const alasan = (t, j) => (semua().some(x => x.id !== t.id && x.jurugambar === j && !['baharu', 'batal'].includes(x.status) && !x.tahan_tamat && bertindih(x, t)) ? 'ada shoot lain' : 'tidak bekerja');

    /* Giliran bercakap: sudah dibalas dan pelanggan belum menjawab, atau sebaliknya. */
    const menungguPelanggan = t => t.status === 'baharu' && !!t.dibalas_pada && !(t.dijawab_pada && Date.parse(t.dijawab_pada) >= Date.parse(t.dibalas_pada));
    const sejak = t => (t.dijawab_pada && (!t.dibalas_pada || t.dijawab_pada >= t.dibalas_pada) ? t.dijawab_pada : t.dicipta);
    const sen = n => Math.round(n * 100) / 100;
    const depositKurang = t => Math.max(0, sen(t.deposit - t.dibayar));
    /* Membatalkan rekod bayaran ini akan mengembalikan tempahan ke Tunggu deposit. */
    const bukaDeposit = (t, b) => t.status === 'dikunci' && sen(t.dibayar - b.jumlah) < t.deposit;
    /* Had tahanan kalau disahkan sekarang, sama seperti lensara.had_tahan: beberapa hari, tetapi tidak melepasi permulaan hari shoot (sekurang-kurangnya 3 jam).
       null: tempoh penuh. */
    const hadDekat = t => { const penuh = kini() + T.tahan_hari * HARI, had = Math.max(hariMs(t.tarikh) - 8 * JAM, kini() + 3 * JAM); return had < penuh ? new Date(had).toISOString() : null; };

    /* Permintaan baharu: apa yang boleh dibuat, dan sebabnya. */
    const permintaan = t => {
      const k = sahkanBoleh(t), m = t.minta_jurugambar;
      if (t.tarikh < hariIni()) return { buat: 'Cadang tarikh lain', sebab: 'Tarikh yang diminta sudah lepas.' };
      if (!t.pilihan) return { buat: 'Tetapkan sesi', sebab: 'Pelanggan belum pasti sesi yang sesuai.' };
      if (m && k.includes(m)) return { buat: 'Sahkan tempahan', sebab: `${juru(m)} yang diminta boleh hadir.` };
      if (m) return { buat: k.length ? 'Pilih jurugambar lain' : 'Cadang tarikh lain', sebab: `${juru(m)} yang diminta ${alasan(t, m)} pada hari itu.` };
      return k.length ? { buat: 'Pilih jurugambar', sebab: `${k.length} jurugambar boleh hadir.` } : { buat: 'Cadang tarikh lain', sebab: 'Semua jurugambar penuh pada hari itu.' };
    };

    /* Untuk setiap tempahan: { susun, buat, sebab, masa, nada }. susun kecil = lebih mendesak; di bawah 10 bermakna pengurus perlu bertindak. */
    const arahan = t => {
      const j = juru(t.jurugambar);
      switch (t.status) {
        case 'baharu': {
          if (menungguPelanggan(t)) return jumlahJam(t.dibalas_pada) >= 24 * T.senyap_hari
            ? { susun: 2, buat: 'Susuli pelanggan', sebab: 'Pelanggan belum menjawab mesej awak.', masa: `Awak membalas ${lama(t.dibalas_pada)} lalu`, nada: 'perlu' }
            : { susun: 11, buat: 'Menunggu jawapan pelanggan', sebab: `Awak membalas ${lama(t.dibalas_pada)} lalu` };
          const s = sejak(t), n = jumlahJam(s);
          return { susun: 0, ...permintaan(t), masa: n < 1 ? (s === t.dicipta ? 'Permintaan baru masuk' : 'Pelanggan baru menjawab') : `Pelanggan sudah menunggu ${lama(s)}`, nada: n >= 24 ? 'lewat' : '' };
        }
        case 'tunggu_deposit': {
          const kurang = depositKurang(t), sebahagian = t.dibayar > 0, h = beza(hariBagi(t.tahan_hingga)), habis = Date.parse(t.tahan_hingga) <= kini();
          const sebab = sebahagian ? `${rm(t.dibayar)} sudah diterima, kurang ${rm(kurang)}.` : 'Pelanggan belum membayar deposit.';
          if (habis) return { susun: 1, buat: 'Hubungi pelanggan atau batalkan', sebab: sebahagian ? sebab : `Deposit ${rm(kurang)} tidak diterima dalam tempohnya.`, masa: sebahagian ? 'Tempoh deposit sudah tamat' : 'Tarikh sudah terbuka kepada orang lain', nada: 'lewat' };
          if (h <= 1) return { susun: 1, buat: `Ingatkan deposit ${rm(kurang)}`, sebab, masa: sebahagian ? `Tempoh tamat ${kala(h)}, ${jam(t.tahan_hingga)}` : `Tarikh dilepaskan ${kala(h)}, ${jam(t.tahan_hingga)}`, nada: 'perlu' };
          return { susun: 12, buat: sebahagian ? `Menunggu baki deposit ${rm(kurang)}` : 'Menunggu deposit pelanggan', sebab: `Tarikh ditahan sampai ${saat(t.tahan_hingga)}` };
        }
        case 'dikunci': {
          const h = beza(t.tarikh);
          if (lepas(t)) return { susun: 3, buat: 'Tanda sudah shoot', sebab: `Hari shoot bersama ${j} sudah lepas.`, masa: '', nada: '' };
          return { susun: h <= 3 ? 10 : 14, buat: h > 0 ? `Shoot ${h} hari lagi` : 'Shoot hari ini', sebab: `Bersama ${j} di ${t.kawasan}` };
        }
        case 'sudah_shoot': return { susun: 3, buat: 'Mula menyunting', sebab: `Shoot bersama ${j} sudah selesai.`, ...tempoh(t) };
        case 'menyunting': return beza(janji(t)) >= 4 ? { susun: 13, buat: 'Sedang disunting', sebab: `Gambar dijanjikan sebelum ${tarikh(janji(t))}` } : { susun: 3, buat: 'Siapkan dan hantar gambar', sebab: 'Gambar masih disunting.', ...tempoh(t) };
        case 'gambar_dihantar': return t.baki > 0 ? { susun: 4, buat: `Minta baki ${rm(t.baki)}`, sebab: 'Gambar sudah dihantar, baki belum dibayar.', masa: '', nada: '' } : { susun: 4, buat: 'Tutup kerja', sebab: 'Gambar sudah dihantar dan bayaran sudah penuh.', masa: '', nada: '' };
        case 'selesai': return { susun: 20, buat: 'Selesai', sebab: 'Semua kerja dan bayaran sudah siap.' };
        default: return { susun: 21, buat: 'Dibatalkan', sebab: SEBAB_BATAL[t.batal_sebab] || t.batal_sebab || 'Tiada sebab direkod' };
      }
    };
    const tempoh = t => { const h = beza(janji(t)); return { masa: h < 0 ? `Lewat ${-h} hari daripada janji` : `Gambar dijanjikan sebelum ${tarikh(janji(t))}`, nada: h < 0 ? 'lewat' : h < 4 ? 'perlu' : '' }; };

    const perlu = t => arahan(t).susun < 10;
    const tutup = t => t.status === 'selesai' || t.status === 'batal';
    /* Dalam kumpulan yang sama: yang paling lama menunggu, atau yang paling dekat tarikhnya, di hadapan. Yang ditutup: terbaharu dahulu. */
    const kunci = t => (t.status === 'baharu' ? Date.parse(menungguPelanggan(t) ? t.dibalas_pada : sejak(t)) : t.status === 'tunggu_deposit' ? Date.parse(t.tahan_hingga) : hariMs(t.tarikh));
    const susun = (a, b) => (tutup(a) && tutup(b) ? hariMs(b.tarikh) - hariMs(a.tarikh) || b.id - a.id : arahan(a).susun - arahan(b).susun || kunci(a) - kunci(b) || a.id - b.id);

    /* Carian: nama, sesi, nombor rujukan, atau nombor telefon dalam apa-apa bentuk. */
    const padan = (t, q) => {
      const x = q.trim().toLowerCase(), n = x.replace(/[\s()+-]/g, '');
      if (!x || `${t.rujukan} ${t.nama} ${sesi(t)}`.toLowerCase().includes(x)) return true;
      return /^\d{4,}$/.test(n) && t.telefon.includes(n.replace(/^(60|0)/, ''));
    };

    /* Penerangan dalam panel: apa yang berlaku kalau butang ditekan. */
    const ayat = t => {
      switch (t.status) {
        case 'baharu':
          if (t.tarikh >= hariIni() && !t.pilihan) return 'Bincang dengannya, kemudian pilih sesi di sini.';
          if (!sahkanBoleh(t).length) return `${t.minta_jurugambar && !t.boleh_ganti ? `Pelanggan hanya mahu ${juru(t.minta_jurugambar)}. ` : ''}Cadangkan tarikh lain kepada pelanggan, dan tukar di sini selepas dia setuju.`;
          return `Selepas disahkan, tarikh ditahan ${hadDekat(t) ? `sampai ${saat(hadDekat(t))} sahaja` : `${T.tahan_hari} hari`} sementara menunggu deposit ${rm(t.deposit)}.`;
        case 'tunggu_deposit': return Date.parse(t.tahan_hingga) <= kini() ? 'Deposit yang lewat masih boleh diterima selagi tarikhnya belum diambil orang lain.' : 'Semak bank, kemudian rekod di sini.'; /* tarikh tahanan sudah disebut oleh arahan() */
        case 'dikunci': return lepas(t) ? 'Tandakan supaya kerja sunting boleh bermula.' : `Tarikh ini milik ${t.nama}. Selepas ${tarikh(akhir(t))}, tandakan di sini bahawa shoot sudah selesai.`;
        case 'sudah_shoot': return 'Tandakan apabila gambar mula disunting.';
        case 'menyunting': return 'Tampal pautan muat turun apabila gambar siap.';
        case 'gambar_dihantar': return t.baki > 0 ? 'Kerja boleh ditutup selepas baki direkod.' : 'Tidak ada apa-apa lagi yang tertinggal.';
        default: return '';
      }
    };

    /* Mesej yang sedia dihantar. Pengurus menyemak dan menekan hantar sendiri. pilih: jurugambar yang sedang dipilih dalam panel. */
    const mesej = (t, pilih) => {
      const h = 'Hai ' + t.nama.split(' ')[0], d = bila(t, true), k = sahkanBoleh(t), m = t.minta_jurugambar, j = juru(t.jurugambar || pilih || (k.includes(m) ? m : k.length === 1 ? k[0] : null));
      switch (t.status) {
        case 'baharu':
          if (menungguPelanggan(t)) return `${h}, sekadar bertanya semula tentang permintaan awak (${t.rujukan}) untuk ${d}. Masih berminat?`;
          if (!t.pilihan && t.tarikh >= hariIni()) return `${h}, terima kasih kerana menghubungi Lensara. Boleh saya tahu lebih lanjut supaya saya boleh cadangkan sesi yang sesuai?`;
          if (k.length) return `${h}, terima kasih kerana memilih Lensara. ${j || 'Kami'} boleh hadir pada ${d} untuk ${sesi(t)} di ${t.kawasan}. Harganya ${rm(t.harga)}. Tarikh dikunci dengan deposit ${rm(t.deposit)} ${hadDekat(t) ? `sebelum ${saat(hadDekat(t))}` : `dalam masa ${T.tahan_hari} hari`}.`;
          return `${h}, terima kasih kerana memilih Lensara. ${t.tarikh < hariIni() ? 'Tarikh yang awak minta sudah lepas' : `${m ? `${juru(m)} tidak dapat hadir` : 'Kami sudah penuh'} pada ${d}`}. Boleh kami cadangkan tarikh lain?`;
        case 'tunggu_deposit': return Date.parse(t.tahan_hingga) <= kini() ? `${h}, tempoh deposit untuk ${d} sudah tamat. Masih mahu tarikh ini? Depositnya ${rm(depositKurang(t))}.` : `${h}, sekadar mengingatkan: ${d} kami tahan untuk awak sampai ${saat(t.tahan_hingga)}. ${t.dibayar > 0 ? 'Baki depositnya' : 'Depositnya'} ${rm(depositKurang(t))}.`;
        case 'dikunci': return lepas(t) ? `${h}, terima kasih untuk sesi bersama ${j}. Gambar awak akan sampai sebelum ${tarikh(janji(t))}.` : `${h}, tarikh awak sudah dikunci: ${d} bersama ${j}. Jumpa nanti!`;
        case 'sudah_shoot': case 'menyunting': return `${h}, terima kasih untuk sesi bersama ${j}. Gambar awak sedang kami siapkan${beza(janji(t)) >= 0 ? ` dan akan sampai sebelum ${tarikh(janji(t))}` : '. Maaf kerana lewat daripada yang dijanjikan'}.`;
        case 'gambar_dihantar': return `${h}, gambar awak sudah siap: ${t.gambar}${t.baki > 0 ? ` Bakinya ${rm(t.baki)}.` : ''}`;
        case 'selesai': return `${h}, terima kasih kerana memilih Lensara. Kalau sudi, kongsikan sedikit ulasan tentang sesi awak bersama ${j}.`;
        default: return `${h}, permintaan ${t.rujukan} sudah ditutup. Awak boleh tempah semula pada bila-bila masa.`;
      }
    };

    /* Tukar tarikh selepas dikunci: percuma sekali, kalau masih cukup awal. */
    const tukarPercuma = t => !t.tukar_percuma_guna && beza(t.tarikh) >= T.tukar_had_hari;
    /* Siapa boleh hadir pada tarikh lain. jadual: jawapan fungsi "jadual"; slot tempahan ini sendiri tidak dikira. */
    const lapang = (t, jadual, tk, m) => T.jurugambar.filter(j => j.aktif && (t.boleh_ganti || !t.minta_jurugambar || t.minta_jurugambar === j.id)).filter(j => {
      for (let h = 0; h < t.hari; h++) {
        const hari = tambah(tk, h), sendiri = !['baharu', 'batal'].includes(t.status) && t.jurugambar === j.id && hari >= t.tarikh && hari <= akhir(t);
        for (let b = m; b < m + t.bahagian; b++) if ((jadual[j.id]?.[hari] || []).includes(b) && !(sendiri && b >= mulaNo(t) && b < mulaNo(t) + t.bahagian)) return false;
      }
      return true;
    }).map(j => j.id);

    return { LANGKAH, NAMA, PENDEK, SUMBER, MASA, hariIni, beza, tambah, tarikh, jam, saat, lama, rm, telefon, juru, bila, masa, mulaNo, akhir, sesi, lepas, sahkanBoleh, menungguPelanggan, sen, depositKurang, bukaDeposit, arahan, perlu, tutup, susun, padan, ayat, mesej, tukarPercuma, lapang };
  };
})();
