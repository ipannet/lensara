/* Peraturan paparan halaman urusan: masa Malaysia, ayat dan susunan. Tiada DOM dan tiada rangkaian di sini, jadi boleh diuji sendiri.
   K.aturan({ kini, tetapan, semua, pautan, laman })
     kini()    -> masa sekarang dalam milisaat
     tetapan   jawapan urusan_tetapan
     semua()   -> tempahan daripada urusan_senarai (dipakai untuk mencari sebab jurugambar tidak boleh hadir)
     pautan(t) -> alamat halaman status pelanggan itu, dimasukkan ke dalam mesej. Boleh ditinggalkan
     laman     alamat laman utama, untuk mesej ajakan menempah semula
   Pangkalan data tetap yang memutuskan; di sini hanya apa yang ditunjuk kepada pengurus. */
(() => {
  const K = window.LENSARA, HARI = 864e5, JAM = 36e5;
  const JANJI = 14; /* hari untuk menghantar gambar selepas shoot, sama seperti janji di laman awam */
  const LANGKAH = ['baharu', 'tunggu_deposit', 'dikunci', 'sudah_shoot', 'menyunting', 'gambar_dihantar', 'selesai'];
  const NAMA = { baharu: 'Baharu', tunggu_deposit: 'Tunggu deposit', dikunci: 'Dikunci', sudah_shoot: 'Sudah shoot', menyunting: 'Menyunting', gambar_dihantar: 'Gambar dihantar', selesai: 'Selesai', batal: 'Batal' };
  /* Jenis kerja pada halaman "Hari ini", ikut urutan paparan. */
  const TUGAS = [{ id: 'jawab', nama: 'Jawab permintaan' }, { id: 'ingat', nama: 'Ingatkan pelanggan' }, { id: 'gambar', nama: 'Siapkan gambar' }, { id: 'bayar', nama: 'Kutip baki dan tutup kerja' }];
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

  K.aturan = ({ kini, tetapan: T, semua, pautan, laman }) => {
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
    /* Pakej satu hari dan dua hari menempah dua jurugambar: jurugambar dan jurugambar2. */
    const dua = t => t.orang === 2;
    const pasukan = t => [t.jurugambar, t.jurugambar2].filter(Boolean);
    const namaPasukan = t => pasukan(t).map(juru).join(' dan ');
    const bersama = (t, j) => pasukan(t).includes(j);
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
    const alasan = (t, j) => (semua().some(x => x.id !== t.id && bersama(x, j) && !['baharu', 'batal'].includes(x.status) && !x.tahan_tamat && bertindih(x, t)) ? 'ada shoot lain' : 'tidak bekerja');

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
      if (dua(t)) return !k.length ? { buat: 'Cadang tarikh lain', sebab: `Pakej ini perlu dua jurugambar, tetapi ${m ? `${juru(m)} dan seorang lagi tidak dapat hadir bersama` : 'tidak cukup orang'} pada hari itu.` }
        : m && k.includes(m) ? { buat: 'Pilih jurugambar kedua', sebab: `${juru(m)} yang diminta boleh hadir. Pakej ini perlu dua jurugambar.` }
        : { buat: 'Pilih dua jurugambar', sebab: m ? `${juru(m)} yang diminta ${alasan(t, m)} pada hari itu.` : `${k.length} jurugambar boleh hadir.` };
      if (m && k.includes(m)) return { buat: 'Sahkan tempahan', sebab: `${juru(m)} yang diminta boleh hadir.` };
      if (m) return { buat: k.length ? 'Pilih jurugambar lain' : 'Cadang tarikh lain', sebab: `${juru(m)} yang diminta ${alasan(t, m)} pada hari itu.` };
      return k.length ? { buat: 'Pilih jurugambar', sebab: `${k.length} jurugambar boleh hadir.` } : { buat: 'Cadang tarikh lain', sebab: 'Semua jurugambar penuh pada hari itu.' };
    };

    /* Untuk setiap tempahan: { susun, buat, sebab, masa, nada }. susun kecil = lebih mendesak; di bawah 10 bermakna pengurus perlu bertindak. */
    const arahan = t => {
      const j = namaPasukan(t);
      switch (t.status) {
        case 'baharu': {
          if (menungguPelanggan(t)) return jumlahJam(t.dibalas_pada) >= 24 * T.senyap_hari
            ? { susun: 2, buat: 'Susuli pelanggan', sebab: 'Pelanggan belum menjawab mesej awak.', masa: `Awak membalas ${lama(t.dibalas_pada)} lalu`, nada: 'perlu' }
            : { susun: 11, buat: 'Menunggu jawapan pelanggan', sebab: `Awak membalas ${lama(t.dibalas_pada)} lalu` };
          const s = sejak(t), n = jumlahJam(s);
          return { susun: 0, ...permintaan(t), masa: n < 1 ? (s === t.dicipta ? 'Permintaan baru masuk' : 'Pelanggan baru menjawab') : `Pelanggan sudah menunggu ${lama(s)}`, nada: n >= 24 ? 'lewat' : '' };
        }
        case 'tunggu_deposit': {
          if (beza(t.tarikh) < 0) return { susun: 1, buat: 'Semak deposit yang belum lengkap', sebab: `Hari shoot sudah lepas, tetapi deposit ${rm(depositKurang(t))} belum direkod.`, masa: '', nada: 'lewat' };
          const kurang = depositKurang(t), sebahagian = t.dibayar > 0, h = beza(hariBagi(t.tahan_hingga)), habis = Date.parse(t.tahan_hingga) <= kini();
          const sebab = sebahagian ? `${rm(t.dibayar)} sudah diterima, kurang ${rm(kurang)}.` : 'Pelanggan belum membayar deposit.';
          if (habis) return { susun: 1, buat: 'Hubungi pelanggan atau batalkan', sebab: sebahagian ? sebab : `Deposit ${rm(kurang)} tidak diterima dalam tempohnya.`, masa: sebahagian ? 'Tempoh deposit sudah tamat' : 'Tarikh sudah terbuka kepada orang lain', nada: 'lewat' };
          if (!t.diberitahu) return { susun: 1, buat: 'Beritahu pelanggan tarikh ditahan', sebab: `${j} sudah disahkan. Deposit ${rm(kurang)} belum diterima.`, masa: h <= 1 ? `Tempoh tamat ${kala(h)}, ${jam(t.tahan_hingga)}` : `Tarikh ditahan sampai ${saat(t.tahan_hingga)}`, nada: h <= 1 ? 'perlu' : '' };
          if (h <= 1) return { susun: 1, buat: `Ingatkan deposit ${rm(kurang)}`, sebab, masa: sebahagian ? `Tempoh tamat ${kala(h)}, ${jam(t.tahan_hingga)}` : `Tarikh dilepaskan ${kala(h)}, ${jam(t.tahan_hingga)}`, nada: 'perlu' };
          return { susun: 12, buat: sebahagian ? `Menunggu baki deposit ${rm(kurang)}` : 'Menunggu deposit pelanggan', sebab: `Tarikh ditahan sampai ${saat(t.tahan_hingga)}` };
        }
        case 'dikunci': {
          const h = beza(t.tarikh);
          if (lepas(t)) return { susun: 3, buat: 'Tanda sudah shoot', sebab: `Hari shoot bersama ${j} sudah lepas.`, masa: '', nada: '' };
          return { susun: h <= 3 ? 10 : 14, buat: h > 0 ? `Shoot ${h} hari lagi` : 'Shoot hari ini', sebab: `Bersama ${j} di ${t.kawasan}` };
        }
        case 'sudah_shoot': return { susun: 3, buat: 'Mula menyunting', sebab: `Shoot bersama ${j} sudah selesai.${hutang(t)}`, ...tempoh(t) };
        /* Baki dibayar pada hari shoot, jadi selepas itu ia tidak patut tersembunyi di bawah "sedang menunggu". */
        case 'menyunting': return bakiDahulu(t) ? { susun: 4, buat: `Minta baki ${rm(t.baki)}`, sebab: 'Shoot sudah selesai, baki belum direkod.', ...tempoh(t) } : beza(janji(t)) >= 4 ? { susun: 13, buat: 'Sedang disunting', sebab: `Gambar dijanjikan sebelum ${tarikh(janji(t))}` } : { susun: 3, buat: 'Siapkan dan hantar gambar', sebab: `Gambar masih disunting.${hutang(t)}`, ...tempoh(t) };
        case 'gambar_dihantar': return t.baki > 0 ? { susun: 4, buat: `Minta baki ${rm(t.baki)}`, sebab: 'Gambar sudah dihantar, baki belum dibayar.', masa: '', nada: '' } : { susun: 4, buat: 'Tutup kerja', sebab: 'Gambar sudah dihantar dan bayaran sudah penuh.', masa: '', nada: '' };
        case 'selesai': return { susun: 20, buat: 'Selesai', sebab: 'Semua kerja dan bayaran sudah siap.' };
        default: return { susun: 21, buat: 'Dibatalkan', sebab: SEBAB_BATAL[t.batal_sebab] || t.batal_sebab || 'Tiada sebab direkod' };
      }
    };
    const hutang = t => (t.baki > 0 ? ` Baki ${rm(t.baki)} belum direkod.` : '');
    const bakiDahulu = t => t.status === 'menyunting' && t.baki > 0 && beza(janji(t)) >= 4;
    const tempoh = t => { const h = beza(janji(t)); return { masa: h < 0 ? `Lewat ${-h} hari daripada janji` : `Gambar dijanjikan sebelum ${tarikh(janji(t))}`, nada: h < 0 ? 'lewat' : h < 4 ? 'perlu' : '' }; };

    const perlu = t => arahan(t).susun < 10;
    /* Tahanan yang masih hidup dan belum disampaikan kepada pelanggan. */
    const belumDiberitahu = t => t.status === 'tunggu_deposit' && !t.diberitahu && Date.parse(t.tahan_hingga) > kini() && beza(t.tarikh) >= 0;
    /* arahan().susun -> jenis kerja. */
    const tugas = t => ['jawab', 'ingat', 'ingat', 'gambar', 'bayar'][arahan(t).susun];
    const tutup = t => t.status === 'selesai' || t.status === 'batal';
    /* Dalam kumpulan yang sama: yang paling lama menunggu, atau yang paling dekat tarikhnya, di hadapan. Yang ditutup: terbaharu dahulu. */
    const kunci = t => (t.status === 'baharu' ? Date.parse(menungguPelanggan(t) ? t.dibalas_pada : sejak(t)) : t.status === 'tunggu_deposit' ? Date.parse(t.tahan_hingga) : hariMs(t.tarikh));
    const susun = (a, b) => (tutup(a) && tutup(b) ? hariMs(b.tarikh) - hariMs(a.tarikh) || b.id - a.id : arahan(a).susun - arahan(b).susun || kunci(a) - kunci(b) || a.id - b.id);

    /* Satu kerja untuk dimulakan dahulu: yang sudah lewat, kemudian yang hampir tamat tempohnya, kemudian ikut susunan biasa. */
    const segera = t => ['lewat', 'perlu'].indexOf(arahan(t).nada) + 1 || 3;
    const pertama = x => x.filter(perlu).sort((a, b) => segera(a) - segera(b) || susun(a, b))[0];
    /* Kerja ikut jenis. Kumpulan yang ada perkara paling mendesak di atas; selebihnya ikut urutan TUGAS. */
    const kumpulkan = x => TUGAS.map(g => ({ ...g, isi: x.filter(t => perlu(t) && tugas(t) === g.id).sort(susun) })).filter(g => g.isi.length).sort((a, b) => Math.min(...a.isi.map(segera)) - Math.min(...b.isi.map(segera)));
    const shootNanti = x => x.filter(t => t.status === 'dikunci' && !lepas(t)).sort((a, b) => hariMs(a.tarikh) - hariMs(b.tarikh) || mulaNo(a) - mulaNo(b));
    /* Ayat di bawah tajuk: hanya bila ada shoot hari ini atau esok. */
    const ringkas = x => {
      const dekat = shootNanti(x), ini = dekat.filter(t => beza(t.tarikh) <= 0), y = ini.length ? ini : dekat.filter(t => beza(t.tarikh) === 1), w = ini.length ? 'hari ini' : 'esok';
      return !y.length ? '' : y.length === 1 ? `Shoot ${w}: ${y[0].nama}, ${masa(mulaNo(y[0]), y[0].bahagian)}, bersama ${namaPasukan(y[0])} di ${y[0].kawasan}.` : `${y.length} shoot ${w}: ${y.map(t => t.nama).join(', ')}.`;
    };

    /* Carian: nama, sesi, nombor rujukan, atau nombor telefon dalam apa-apa bentuk. */
    const padan = (t, q) => {
      const x = q.trim().toLowerCase(), n = x.replace(/[\s()+-]/g, '');
      if (!x || `${t.rujukan} ${t.nama} ${sesi(t)}`.toLowerCase().includes(x)) return true;
      return /^\d{4,}$/.test(n) && t.telefon.includes(n.replace(/^(60|0)/, ''));
    };

    /* Permintaan baharu: apa yang menghalangnya daripada disahkan. Langkah dan mesej dibina daripada jawapan yang sama, jadi kedua-duanya bertanya perkara yang sama. */
    const halangan = t => (t.tarikh >= hariIni() && !t.pilihan ? 'sesi' : !sahkanBoleh(t).length ? 'tarikh' : '');
    /* Langkah bernombor dalam panel, ikut urutan sebenar kerja itu. mesej: tulis kepada pelanggan. borang: rekod dalam sistem. bayar: buka borang bayaran baki. Kosong: tiada apa yang perlu dibuat. */
    const langkahKerja = t => {
      const m = tajuk => ({ jenis: 'mesej', tajuk }), b = tajuk => ({ jenis: 'borang', tajuk });
      switch (t.status) {
        case 'baharu': {
          const x = halangan(t), lagi = menungguPelanggan(t);
          if (x === 'sesi') return [m(lagi ? 'Tanya semula tentang sesi yang dia mahu' : 'Tanya pelanggan tentang sesi yang dia mahu'), b('Pilih sesi yang dipersetujui')];
          if (x === 'tarikh') return [m(lagi ? 'Tanya semula tentang tarikh lain' : 'Cadangkan tarikh lain kepada pelanggan'), b('Tukar tarikh selepas dia setuju')];
          return lagi ? [m('Tanya semula kalau dia lama tidak menjawab'), b(`Bila dia setuju, pilih ${dua(t) ? 'dua ' : ''}jurugambar dan sahkan`)] : [b(`Pilih ${dua(t) ? 'dua ' : ''}jurugambar dan sahkan`)];
        }
        case 'tunggu_deposit': {
          const habis = Date.parse(t.tahan_hingga) <= kini();
          if (beza(t.tarikh) < 0) return [b('Rekod deposit kalau ia sudah masuk bank')];
          return [m(habis ? 'Tanya sama ada dia masih mahu tarikh ini' : !t.diberitahu ? 'Hantar butiran deposit kepada pelanggan' : beza(hariBagi(t.tahan_hingga)) <= 1 ? 'Ingatkan pelanggan tentang deposit' : 'Hantar semula kalau dia bertanya'), b('Rekod deposit selepas ia masuk bank')];
        }
        case 'dikunci': return lepas(t) ? [b('Tandakan shoot sudah selesai')] : [];
        case 'sudah_shoot': return [b('Tandakan gambar mula disunting')];
        case 'menyunting': return [...(bakiDahulu(t) ? [m('Ingatkan pelanggan tentang baki'), { jenis: 'bayar', tajuk: 'Rekod baki selepas ia masuk bank' }] : []), b('Tampal pautan muat turun bila gambar siap')];
        case 'gambar_dihantar': return t.baki > 0 ? [m('Hantar gambar dan minta baki'), b('Rekod baki selepas ia masuk bank')] : [m('Pastikan pelanggan sudah dapat gambarnya'), b('Tutup kerja ini')];
        default: return [];
      }
    };
    /* Apa yang berlaku kalau langkah "borang" itu dibuat, atau penerangan kalau tiada langkah. */
    const ayat = t => {
      switch (t.status) {
        case 'baharu':
          if (halangan(t) === 'sesi') return 'Harga dan deposit mengikut sesi ini.';
          if (halangan(t) === 'tarikh') return t.minta_jurugambar && !t.boleh_ganti ? (dua(t) ? `Pelanggan mahu ${juru(t.minta_jurugambar)} sebagai salah seorang jurugambar.` : `Pelanggan hanya mahu ${juru(t.minta_jurugambar)}.`) : 'Semasa memilih tarikh, awak akan nampak siapa yang boleh hadir.';
          return `Selepas disahkan, tarikh ditahan ${hadDekat(t) ? `sampai ${saat(hadDekat(t))} sahaja` : `${T.tahan_hari} hari`} sementara menunggu deposit ${rm(t.deposit)}.`;
        case 'tunggu_deposit': return beza(t.tarikh) < 0 ? 'Kalau shoot itu tidak berlaku, batalkan tempahan ini di bawah.' : Date.parse(t.tahan_hingga) <= kini() ? 'Deposit yang lewat masih boleh diterima selagi tarikhnya belum diambil orang lain.' : 'Tarikh dikunci sebaik deposit penuh direkod.';
        case 'dikunci': return lepas(t) ? 'Selepas ini kerja sunting boleh bermula.' : `Tarikh ini milik ${t.nama}. Selepas ${tarikh(akhir(t))}, tandakan di sini bahawa shoot sudah selesai.`;
        case 'menyunting': return 'Selepas disimpan, pelanggan boleh membuka gambar daripada halaman statusnya.';
        case 'gambar_dihantar': return t.baki > 0 ? 'Kerja boleh ditutup selepas baki direkod.' : 'Tempahan ini berpindah ke Ditutup.';
        default: return '';
      }
    };

    /* Mesej yang sedia dihantar. Pengurus menyemak dan menekan hantar sendiri. pilih: jurugambar yang sedang dipilih dalam panel, seorang atau senarai. */
    const mesej = (t, pilih) => { const x = tulis(t, pilih); return x + (T.cubaan && /RM /.test(x) ? ' Ini tempahan percubaan, jadi jangan bayar apa-apa.' : '') + pautanStatus(t); };
    /* Mesej "gambar siap" sudah membawa pautan gambar; dua pautan hanya mengelirukan. */
    const pautanStatus = t => (pautan && t.kod && ['baharu', 'tunggu_deposit', 'dikunci', 'sudah_shoot', 'menyunting'].includes(t.status) ? ` Semak status tempahan awak di sini: ${pautan(t)}` : '');
    const ingat = t => t.diberitahu && beza(hariBagi(t.tahan_hingga)) <= 1;
    const tulis = (t, pilih) => {
      const h = 'Hai ' + t.nama.split(' ')[0], d = bila(t, true), k = sahkanBoleh(t), m = t.minta_jurugambar, p = [].concat(pilih || []), siap = p.length ? p : k.includes(m) ? [m] : k.length === (t.orang || 1) ? k : [], j = namaPasukan(t) || siap.map(juru).join(' dan ') + (dua(t) && siap.length === 1 ? ' dan seorang lagi jurugambar' : '');
      switch (t.status) {
        case 'baharu':
          if (menungguPelanggan(t)) return `${h}, sekadar bertanya semula tentang permintaan awak (${t.rujukan}) untuk ${d}. ${{ sesi: 'Sesi mana yang awak mahu?', tarikh: 'Tarikh itu tidak dapat kami penuhi. Boleh kami cadangkan tarikh lain?' }[halangan(t)] || 'Masih berminat?'}`;
          if (halangan(t) === 'sesi') return `${h}, terima kasih kerana menghubungi Lensara. Boleh saya tahu lebih lanjut supaya saya boleh cadangkan sesi yang sesuai?`;
          if (k.length) return `${h}, terima kasih kerana memilih Lensara. ${j || 'Kami'} boleh hadir pada ${d} untuk ${sesi(t)} di ${t.kawasan}. Harganya ${rm(t.harga)}. Tarikh dikunci dengan deposit ${rm(t.deposit)} ${hadDekat(t) ? `sebelum ${saat(hadDekat(t))}` : `dalam masa ${T.tahan_hari} hari`}.`;
          return `${h}, terima kasih kerana memilih Lensara. ${t.tarikh < hariIni() ? 'Tarikh yang awak minta sudah lepas' : `${dua(t) ? 'Kami tidak cukup jurugambar untuk pakej ini' : m ? `${juru(m)} tidak dapat hadir` : 'Kami sudah penuh'} pada ${d}`}. Boleh kami cadangkan tarikh lain?`;
        case 'tunggu_deposit': return beza(t.tarikh) < 0 ? `${h}, deposit untuk tempahan awak pada ${d} belum lengkap dalam rekod kami. Boleh kami semak bersama awak?` : Date.parse(t.tahan_hingga) <= kini() ? `${h}, tempoh deposit untuk ${d} sudah tamat. Masih mahu tarikh ini? Depositnya ${rm(depositKurang(t))}.` : `${h}, ${ingat(t) ? 'sekadar mengingatkan: ' : ''}${d} ${ingat(t) ? 'kami tahan' : `bersama ${j} sudah kami tahan`} untuk awak sampai ${saat(t.tahan_hingga)}. ${t.dibayar > 0 ? 'Baki depositnya' : 'Depositnya'} ${rm(depositKurang(t))}.`;
        case 'dikunci': return lepas(t) ? `${h}, adakah sesi awak pada ${d} bersama ${j} berjalan seperti dirancang?` : `${h}, tarikh awak sudah dikunci: ${d} bersama ${j}. Jumpa nanti!`;
        case 'sudah_shoot': case 'menyunting': return `${h}, terima kasih untuk sesi bersama ${j}. Gambar awak sedang kami siapkan${beza(janji(t)) >= 0 ? ` dan akan sampai sebelum ${tarikh(janji(t))}` : '. Maaf kerana lewat daripada yang dijanjikan'}.${t.baki > 0 ? ` Baki ${rm(t.baki)} belum ada dalam rekod kami.` : ''}`;
        case 'gambar_dihantar': return `${h}, gambar awak sudah siap: ${t.gambar}${t.baki > 0 ? ` Bakinya ${rm(t.baki)}.` : ''}`;
        case 'selesai': return `${h}, terima kasih kerana memilih Lensara. Kalau sudi, kongsikan sedikit ulasan tentang sesi awak bersama ${j}.`;
        default: return `${h}, permintaan ${t.rujukan} sudah ditutup. Awak boleh tempah semula pada bila-bila masa.`;
      }
    };

    /* Tukar tarikh selepas dikunci: percuma sekali, kalau masih cukup awal. */
    const tukarPercuma = t => !t.tukar_percuma_guna && beza(t.tarikh) >= T.tukar_had_hari;
    /* Siapa boleh hadir pada tarikh lain. jadual: jawapan fungsi "jadual"; slot tempahan ini sendiri tidak dikira. */
    const lapang = (t, jadual, tk, m) => {
      const x = bebas(t, jadual, tk, m), mahu = !t.boleh_ganti && t.minta_jurugambar;
      if (dua(t)) return x.length < 2 || (mahu && !x.includes(mahu)) ? [] : x;
      return mahu ? x.filter(j => j === mahu) : x;
    };
    const bebas = (t, jadual, tk, m) => T.jurugambar.filter(j => j.aktif || bersama(t, j.id)).filter(j => {
      /* Orang asal yang tidak aktif lagi tiada dalam jadual awam, jadi shootnya yang lain dicari daripada senarai tempahan. */
      if (!j.aktif) return !semua().some(x => x.id !== t.id && mengambil(x) && bersama(x, j.id) && bertindih(x, { ...t, tarikh: tk, mula: MASA[m] }));
      for (let h = 0; h < t.hari; h++) {
        const hari = tambah(tk, h), sendiri = !['baharu', 'batal'].includes(t.status) && bersama(t, j.id) && hari >= t.tarikh && hari <= akhir(t);
        for (let b = m; b < m + t.bahagian; b++) if ((jadual[j.id]?.[hari] || []).includes(b) && !(sendiri && b >= mulaNo(t) && b < mulaNo(t) + t.bahagian)) return false;
      }
      return true;
    }).map(j => j.id);

    /* ---------- Kalendar ---------- */
    const BLNP = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
    /* "11 hingga 17 Januari 2027"; bulan dan tahun ditulis dua kali hanya kalau berlainan. */
    const julat = dari => {
      const [a, b] = [dari, tambah(dari, 6)].map(s => new Date(hariMs(s))), t = a.getUTCFullYear() !== b.getUTCFullYear(), m = t || a.getUTCMonth() !== b.getUTCMonth();
      return `${a.getUTCDate()}${m ? ' ' + BLNP[a.getUTCMonth()] : ''}${t ? ' ' + a.getUTCFullYear() : ''} hingga ${b.getUTCDate()} ${BLNP[b.getUTCMonth()]} ${b.getUTCFullYear()}`;
    };
    const singkat = nama => { const [a, ...x] = nama.trim().split(/\s+/), b = x.find(y => !/^(bin|binti|a\/l|a\/p)$/i.test(y)); return b ? `${a} ${b[0].toUpperCase()}.` : a; };
    /* Tempahan yang benar-benar mengambil tarikh, sama seperti pandangan slot_hidup dalam pangkalan data. */
    const mengambil = t => !['baharu', 'batal'].includes(t.status) && !t.tahan_tamat;
    const pada = (t, s) => t.tarikh <= s && s <= akhir(t);
    const kena = (t, b) => b >= mulaNo(t) && b < mulaNo(t) + t.bahagian;
    /* Satu baris bagi setiap jurugambar, tujuh hari, tiga bahagian. jadual: jawapan fungsi "jadual", yang tidak menyebut siapa;
       petak yang diambil tetapi tiada tempahannya ialah petak yang ditutup pengurus. Hari yang sudah lepas tidak ada dalam jawapan itu. */
    const jadualMinggu = (dari, jadual) => {
      const hari = Array.from({ length: 7 }, (_, i) => tambah(dari, i)), ada = semua().filter(t => mengambil(t) && t.tarikh <= hari[6] && akhir(t) >= dari);
      return T.jurugambar.filter(j => j.aktif || ada.some(t => bersama(t, j.id))).map(j => ({ id: j.id, nama: j.nama, hari: hari.map(s => {
        const petak = [];
        for (let b = 0; b < 3; b++) {
          const t = ada.find(x => bersama(x, j.id) && pada(x, s) && kena(x, b)), jenis = t ? (t.status === 'tunggu_deposit' ? 'ditahan' : 'dikunci') : (jadual[j.id]?.[s] || []).includes(b) ? 'tutup' : 'kosong', d = petak[petak.length - 1];
          if (d && jenis !== 'kosong' && d.jenis === jenis && d.id === t?.id) d.n++;
          else petak.push({ jenis, mula: b, n: 1, ...(t && { id: t.id, nama: t.nama }) });
        }
        return { tarikh: s, lepas: s < hariIni(), petak };
      }) }));
    };
    const belumSah = dari => semua().filter(t => t.status === 'baharu' && t.tarikh <= tambah(dari, 6) && akhir(t) >= dari).sort((a, b) => hariMs(a.tarikh) - hariMs(b.tarikh) || mulaNo(a) - mulaNo(b));
    const duaTempat = dari => {
      const keluar = [];
      for (const j of T.jurugambar) for (let i = 0; i < 7; i++) {
        const s = tambah(dari, i), x = s < hariIni() ? [] : semua().filter(t => mengambil(t) && bersama(t, j.id) && pada(t, s)).sort((a, b) => mulaNo(a) - mulaNo(b));
        if (new Set(x.map(t => t.kawasan)).size > 1) keluar.push({ tajuk: `${j.nama} ke dua tempat`, ayat: `${tarikh(s)}: ${x.map(t => `${masa(mulaNo(t), t.bahagian)} di ${t.kawasan}`).join(', ')}. Pastikan masa perjalanannya cukup.` });
      }
      return keluar;
    };
    const halangTutup = (j, dari, hingga, bahagian) => semua().filter(t => mengambil(t) && bersama(t, j) && t.tarikh <= hingga && akhir(t) >= dari && bahagian.some(b => kena(t, MASA.indexOf(b)))).sort((a, b) => hariMs(a.tarikh) - hariMs(b.tarikh) || mulaNo(a) - mulaNo(b));

    /* ---------- Pelanggan ---------- */
    /* Satu orang bagi setiap profil. Nama yang dipakai ialah nama pada tempahan terbaharu; nama lain disebut dalam profil. */
    const orang = q => {
      const k = new Map();
      for (const t of semua()) k.set(t.pelanggan_id, [...(k.get(t.pelanggan_id) || []), t]);
      return [...k].filter(([, x]) => x.some(t => padan(t, q))).map(([id, x]) => {
        x.sort((a, b) => b.id - a.id);
        const nama = x[0].nama, aktif = x.filter(t => mengambil(t)).sort((a, b) => hariMs(a.tarikh) - hariMs(b.tarikh)), nanti = aktif.find(t => !lepas(t)), dulu = aktif[aktif.length - 1];
        return { id, nama, telefon: x[0].telefon, n: x.length, lain: [...new Set(x.map(t => t.nama))].filter(y => y !== nama),
          ayat: nanti ? `Shoot ${tarikh(nanti.tarikh)}` : x.some(t => !tutup(t) && !mengambil(t)) ? 'Permintaan belum disahkan' : dulu ? `Shoot terakhir ${tarikh(dulu.tarikh)}` : 'Permintaan sudah ditutup' };
      }).sort((a, b) => a.nama.localeCompare(b.nama, 'ms'));
    };

    /* ---------- Susulan ---------- */
    /* Pelanggan senyap dan deposit hampir tamat sudah ada dalam arahan(), jadi di sini hanya yang lain. Satu susulan bagi setiap tempahan. */
    const SUSULAN = { ingat_3: 'Ingatkan tentang shoot', ingat_7: 'Ingatkan tentang shoot', ulasan: 'Minta ulasan', semula: 'Ajak menempah semula' }, URUT = Object.keys(SUSULAN);
    /* Peringatan tidak lagi berguna selepas harinya, dan ulasan janggal diminta berbulan-bulan selepas shoot. */
    const susulan = x => {
      const y = x.filter(s => URUT.includes(s.jenis) && (s.jenis === 'semula' || beza(s.tarikh) >= (s.jenis === 'ulasan' ? -180 : 0))).sort((a, b) => URUT.indexOf(a.jenis) - URUT.indexOf(b.jenis) || hariMs(a.tarikh) - hariMs(b.tarikh) || a.id - b.id);
      return y.map(s => {
        const h = beza(s.tarikh);
        return { ...s, buat: SUSULAN[s.jenis], sebab: s.jenis === 'ulasan' ? 'Gambar dan bayaran sudah selesai.' : s.jenis === 'semula' ? `Hampir setahun sejak shoot pada ${tarikh(s.tarikh)}.` : `Shoot ${kala(h) || `${h} hari lagi`} bersama ${namaPasukan(s)}.` };
      });
    };
    const mesejSusulan = (t, jenis) => {
      const h = 'Hai ' + t.nama.split(' ')[0];
      if (jenis === 'ulasan') return tulis(t);
      if (jenis === 'semula') return `${h}, hampir setahun sejak sesi ${sesi(t)} awak bersama ${namaPasukan(t)}. Kalau mahu menempah lagi, tarikh kosong ada di ${laman} Kalau awak tidak mahu menerima mesej seperti ini lagi, beritahu sahaja.`;
      const x = `${h}, sekadar mengingatkan sesi awak pada ${bila(t, true)} bersama ${namaPasukan(t)} di ${t.kawasan}.${t.baki > 0 ? ` Bakinya ${rm(t.baki)}, dibayar pada hari shoot.` : ''}`;
      return x + (T.cubaan && t.baki > 0 ? ' Ini tempahan percubaan, jadi jangan bayar apa-apa.' : '') + pautanStatus(t);
    };

    return { julat, singkat, jadualMinggu, belumSah, duaTempat, halangTutup, orang, susulan, mesejSusulan, LANGKAH, NAMA, TUGAS, SUMBER, MASA, hariIni, beza, tambah, tarikh, hariBagi, jam, saat, lama, rm, telefon, juru, dua, namaPasukan, bila, masa, mulaNo, akhir, sesi, lepas, janji, sahkanBoleh, menungguPelanggan, sen, depositKurang, bukaDeposit, arahan, perlu, belumDiberitahu, tugas, pertama, kumpulkan, shootNanti, ringkas, langkahKerja, tutup, susun, padan, ayat, mesej, tukarPercuma, lapang };
  };
})();
