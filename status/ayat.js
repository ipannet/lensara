/* Ayat halaman status pelanggan. Tiada DOM dan tiada rangkaian di sini, jadi boleh diuji sendiri. Format tarikh dan wang datang daripada ../urusan/aturan.js.
   K.ayatStatus(jawapan status_tempahan, { kini, cubaan, setakat }) -> { tajuk, isi[], cap, buat, bayar, tindakan, ulang, langkah[], butir[], muka, kalendar }
   setakat: waktu maklumat ini dibaca, diberi hanya bila halaman gagal dikemas kini. Arahan membayar ditarik balik sehingga ia berjaya.
   buat menjawab satu soalan sahaja: apa yang pelanggan perlu buat sekarang. buat.awak: true kalau giliran pelanggan. */
(() => {
  const K = window.LENSARA;
  const LANGKAH = ['Permintaan diterima', 'Jurugambar disahkan', 'Tarikh dikunci', 'Hari shoot', 'Gambar disunting', 'Gambar siap'];
  /* Dibaca bila satu bingkai ditekan. */
  const HURAIAN = ['Borang awak sudah sampai. Kami semak jadual jurugambar untuk tarikh itu.', 'Kami pastikan jurugambar boleh hadir, kemudian tahan tarikh itu untuk awak sementara menunggu deposit.', 'Selepas deposit diterima, tarikh itu tidak lagi diberi kepada orang lain.',
    'Jurugambar datang pada tarikh dan masa ini. Kalau ada baki, ia dibayar pada hari yang sama.', 'Kami pilih dan sunting gambar awak satu demi satu.', 'Pautan untuk membuka dan memuat turun gambar keluar di halaman ini.'];
  /* Masa yang tinggal, dibundarkan ke bawah supaya tidak menjanjikan lebih. */
  K.tinggal = (hingga, kini) => { const m = Math.floor((Date.parse(hingga) - kini) / 6e4), h = Math.floor(m / 1440), j = Math.floor(m / 60) % 24; return !(m >= 0) ? '' : m < 1 ? 'Tinggal kurang seminit' : m < 60 ? `Tinggal ${m} minit` : `Tinggal ${[h && `${h} hari`, j && `${j} jam`].filter(Boolean).join(' ')}`; };
  const SUDAH = { baharu: 1, tunggu_deposit: 2, dikunci: 3, sudah_shoot: 4, menyunting: 4, gambar_dihantar: 6, selesai: 6, batal: 0 };

  K.ayatStatus = (s, { kini, cubaan = false, setakat = '' }) => {
    const A = K.aturan({ kini, tetapan: { jurugambar: [], pilihan: [] }, semua: () => [] }), { rm, tarikh } = A;
    const jenis = K.types[s.jenis]?.label || 'Shoot', baki = Math.max(0, A.sen(s.baki || 0)), dibayar = s.dibayar || 0, kurang = A.depositKurang({ deposit: s.deposit || 0, dibayar });
    const mula = A.beza(s.tarikh), lepas = A.lepas(s), janji = A.janji(s), padaHari = x => (x ? tarikh(A.hariBagi(x)) : '');
    const gambar = /^https:\/\/[^\s<>"']+$/.test(s.gambar || '') ? { teks: 'Buka gambar', url: s.gambar, luar: true } : null, semula = { teks: 'Tempah tarikh lain', url: '../#tempah' };
    const nota = cubaan ? 'Ini laman percubaan, jadi jangan bayar apa-apa.' : 'Kami beri cara membayar melalui WhatsApp.';
    const buat = (awak, teks, tambahan = '') => ({ awak, teks, nota: tambahan });
    const siap = A.beza(janji) >= 0 ? `Gambar awak akan siap sebelum ${tarikh(janji)}.` : 'Kami lewat daripada tarikh yang dijanjikan, dan kami minta maaf.';
    const hutang = baki > 0 ? [`Baki dalam rekod kami: ${rm(baki)}.`] : [];
    const tungguGambar = () => ({ isi: [siap, ...hutang], cap: { teks: 'Sudah shoot', nada: 'baik' }, buat: baki > 0 ? buat(true, 'Selesaikan baki kalau belum membayar.', nota) : buat(false, 'Tiada apa-apa. Tunggu gambar siap.') });

    const x = (() => {
      switch (s.status) {
        case 'baharu':
          if (mula < 0) return { tajuk: 'Tarikh yang awak minta sudah lepas', isi: ['Permintaan ini tidak sempat disahkan.'], cap: { teks: 'Sudah lepas', nada: 'tutup' }, buat: buat(true, 'Pilih tarikh lain kalau masih berminat.'), tindakan: semula };
          if (s.menunggu_awak) return { tajuk: 'Kami sudah membalas awak', isi: ['Tarikh belum dikunci sehingga jurugambar disahkan dan deposit diterima.'], cap: { teks: 'Belum dikunci', nada: 'tunggu' }, buat: buat(true, 'Semak WhatsApp dan jawab mesej kami.') };
          return { tajuk: 'Permintaan awak sudah diterima', isi: ['Kami semak jadual dan balas dalam satu hari bekerja.', 'Tarikh belum dikunci, dan awak belum perlu membayar apa-apa.'], cap: { teks: 'Belum dikunci', nada: 'tunggu' }, buat: buat(false, 'Tiada apa-apa. Tunggu balasan kami di WhatsApp.') };
        case 'tunggu_deposit': {
          if (mula < 0) return { tajuk: 'Tarikh shoot ini sudah lepas', isi: [...(dibayar > 0 ? [`${rm(dibayar)} sudah kami terima.`] : []), 'Deposit tempahan ini belum lengkap dalam rekod kami.'], cap: { teks: 'Sudah lepas', nada: 'tutup' }, buat: buat(true, 'Jangan bayar dahulu. Hubungi kami di WhatsApp.') };
          const habis = Date.parse(s.tahan_hingga) <= kini(), had = A.saat(s.tahan_hingga);
          if (s.tahan_tamat || habis && !(dibayar > 0)) return { tajuk: 'Tempoh deposit sudah tamat', isi: [`Deposit belum kami terima sebelum ${had}, jadi tarikh ini terbuka kepada orang lain.`, 'Tarikh ini mungkin masih ada, tetapi tanya kami dahulu sebelum membayar.'], cap: { teks: 'Dilepaskan', nada: 'lewat' }, buat: buat(true, 'Beritahu kami di WhatsApp kalau masih mahu tarikh ini.') };
          const label = dibayar > 0 ? 'Baki deposit' : 'Deposit', sebelum = habis ? 'Tempoh asal sudah lepas' : `Sebelum ${had}`;
          return { tajuk: habis ? 'Tarikh awak masih ditahan' : 'Tarikh awak ditahan', cap: { teks: 'Ditahan', nada: 'tahan' },
            isi: dibayar > 0 ? [`${rm(dibayar)} sudah kami terima.`, 'Tarikh dikunci sebaik bakinya masuk.'] : [`${s.jurugambar} boleh hadir pada ${A.bila(s, true)}.`, 'Tarikh dikunci sebaik deposit diterima.'],
            bayar: { label, jumlah: rm(kurang), sebelum, nota }, buat: buat(true, `Bayar ${label.toLowerCase()} ${rm(kurang)}`, nota) };
        }
        case 'dikunci': {
          /* Hanya pengurus tahu sama ada shoot itu benar-benar berlaku. Sebelum dia menandakannya, tiada ucapan, janji gambar atau permintaan baki. */
          if (lepas) return { tajuk: 'Tarikh shoot awak sudah lepas', isi: ['Halaman ini dikemas kini selepas kami menyemak shoot awak.'], cap: { teks: 'Dikunci', nada: 'baik' }, buat: buat(false, 'Tiada apa-apa. Tunggu kemas kini kami.') };
          const dekat = mula <= 1, hadir = `${s.jurugambar} akan hadir pada ${A.bila(s, true)}.`;
          return { tajuk: mula <= 0 ? 'Shoot awak hari ini' : dekat ? 'Shoot awak esok' : 'Tarikh awak sudah dikunci', cap: { teks: 'Dikunci', nada: 'baik' },
            isi: baki <= 0 ? [hadir, 'Semua bayaran sudah kami terima.'] : dekat ? [hadir] : [hadir, `Baki ${rm(baki)} dibayar pada hari shoot.`],
            buat: dekat && baki > 0 ? buat(true, `Sediakan baki ${rm(baki)} untuk hari shoot.`, cubaan ? nota : '') : buat(false, dekat ? 'Tiada apa-apa. Jumpa nanti.' : 'Tiada apa-apa sehingga hari shoot.', cubaan && baki > 0 ? nota : '') };
        }
        case 'sudah_shoot': return { tajuk: 'Terima kasih, shoot sudah selesai', ...tungguGambar() };
        case 'menyunting': return { tajuk: 'Gambar awak sedang disunting', ...tungguGambar() };
        case 'gambar_dihantar': return { tajuk: 'Gambar awak sudah siap', isi: ['Terima kasih kerana memilih Lensara.', ...hutang], cap: { teks: 'Sudah shoot', nada: 'baik' }, tindakan: gambar,
          buat: buat(true, (gambar ? 'Buka dan simpan gambar awak.' : 'Buka pautan gambar dalam WhatsApp.') + (baki > 0 ? ' Selesaikan baki kalau belum membayar.' : ''), baki > 0 ? nota : '') };
        case 'selesai': return { tajuk: 'Semuanya sudah selesai', isi: ['Gambar sudah dihantar dan bayaran sudah penuh.', 'Terima kasih kerana memilih Lensara.'], cap: { teks: 'Sudah shoot', nada: 'baik' }, tindakan: gambar, buat: buat(false, 'Tiada apa-apa lagi.') };
        default: return { tajuk: 'Tempahan ini sudah ditutup', isi: ['Tarikh ini tidak lagi ditahan untuk awak.', ...(dibayar > 0 ? [`${rm(dibayar)} sudah diterima sebelum tempahan ditutup.`] : [])], cap: { teks: 'Ditutup', nada: 'tutup' }, tindakan: semula,
          buat: dibayar > 0 ? buat(true, 'Tanya kami di WhatsApp tentang bayaran itu.') : buat(false, 'Tiada apa-apa. Awak boleh menempah semula pada bila-bila masa.') };
      }
    })();

    const batal = !(s.status in SUDAH) || s.status === 'batal', sudah = SUDAH[s.status], selepasShoot = !batal && sudah >= 4, p = s.pada || {};
    const terima = [padaHari(s.dicipta), padaHari(p.tunggu_deposit), padaHari(p.dikunci), tarikh(s.tarikh), '', padaHari(p.gambar_dihantar)];
    const jangka = ['', s.status === 'baharu' && mula >= 0 && !s.menunggu_awak ? 'Dalam satu hari bekerja' : '', x.bayar && !setakat ? 'Selepas deposit diterima' : '', tarikh(s.tarikh), '', sudah >= 3 && !(s.status === 'dikunci' && lepas) && A.beza(janji) >= 0 ? `Sebelum ${tarikh(janji)}` : ''];
    const langkah = batal ? [] : LANGKAH.map((nama, i) => ({ nama, huraian: HURAIAN[i], keadaan: i < sudah ? 'sudah' : i === sudah ? 'sekarang' : 'belum', nota: (i < sudah ? terima : jangka)[i] }));

    const butir = [['Sesi', s.sesi || `${jenis}, sesi belum dipilih`]];
    if (!batal || s.jurugambar) butir.push(['Jurugambar', s.jurugambar || 'Belum disahkan']);
    butir.push(['Harga', s.harga ? rm(s.harga) : 'Selepas sesi dipilih']);
    /* Selepas shoot, jumlah sebenar dalam rekod: bayaran boleh dibatalkan, jadi "deposit" dan "baki" tidak boleh diandaikan. Tanpa sambungan, wang tidak ditunjuk langsung. */
    if (!setakat && selepasShoot) butir.push(['Sudah dibayar', rm(dibayar)], ['Baki', baki <= 0 ? 'Sudah dibayar penuh' : `${rm(baki)}, belum diterima`]);
    else if (!setakat && !batal && s.harga) butir.push(
      ['Deposit', kurang <= 0 ? `${rm(s.deposit)}, sudah diterima` : dibayar > 0 ? `${rm(dibayar)} daripada ${rm(s.deposit)} diterima` : `${rm(s.deposit)}, belum diterima`],
      ['Baki', baki <= 0 ? 'Sudah dibayar penuh' : `${rm(A.sen(s.harga - Math.max(dibayar, s.deposit)))}, ${lepas ? 'belum diterima' : 'pada hari shoot'}`]);

    const [hariNama, hariNo, bulan, tahun] = tarikh(s.tarikh, true).split(/,? /);
    const muka = { nama: hariNama, hari: hariNo, bulan: `${bulan} ${tahun}`, masa: A.masa(A.mulaNo(s), s.bahagian), hingga: s.hari > 1 ? `Hingga ${tarikh(A.akhir(s), true)}` : '' };
    /* Fail kalendar (.ics) sepanjang hari: masa tepat dipersetujui di WhatsApp. Pautan rahsia tidak dimasukkan. */
    const padat = d => d.replaceAll('-', ''), lari = v => String(v).replace(/[\\;,]/g, '\\$&');
    const kalendar = s.status === 'dikunci' && !lepas ? ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lensara//Status//MS', 'BEGIN:VEVENT', `UID:${s.rujukan}@lensara`, `DTSTAMP:${new Date(kini()).toISOString().replace(/[-:]|\.\d+/g, '')}`,
      `DTSTART;VALUE=DATE:${padat(s.tarikh)}`, `DTEND;VALUE=DATE:${padat(A.tambah(A.akhir(s), 1))}`, `SUMMARY:${lari(`Shoot Lensara, ${muka.masa}`)}`, `DESCRIPTION:${lari(`${s.rujukan}, bersama ${s.jurugambar}`)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n') : null;

    const lama = setakat ? { tajuk: 'Halaman ini belum dikemas kini', isi: [`Maklumat ini dibaca pada ${setakat}, dan mungkin sudah berubah.`], cap: { teks: 'Belum dikemas kini', nada: 'tutup' }, buat: buat(false, 'Sambung internet dan kemas kini halaman ini dahulu, sebelum membayar atau bertindak.'), bayar: null, tindakan: null } : {};
    /* Jalur bermula penuh. Kalau tarikh dipindahkan, tempoh baharu bermula semula tanpa direkod sebagai status, jadi permulaannya dihadkan kepada tiga hari sebelum tamat. */
    /* Kiraan masa deposit: hanya selagi tahanan itu masih berjalan dan maklumatnya terkini. */
    const tempoh = x.bayar && !setakat && Date.parse(s.tahan_hingga) > kini() ? { dari: new Date(Math.max(Date.parse(p.tunggu_deposit) || 0, Date.parse(s.tahan_hingga) - 2592e5)).toISOString(), hingga: s.tahan_hingga } : null;
    return { bayar: null, tindakan: null, ...x, ...lama, ulang: !!setakat, tempoh, langkah, butir, muka, kalendar: setakat ? null : kalendar };
  };
})();
