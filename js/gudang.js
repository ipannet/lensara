/* Jadual dan penghantaran permintaan. Tiada kod rupa di sini.
   K.slot   peraturan jadual (dipakai kalendar sekarang, dan perlu sama di pelayan nanti)
   K.gudang tempat data datang dan pergi. Sekarang contoh; pangkalan data menggantikan dua fungsi di bawah sahaja:
     jadual(dari, hingga)  -> Promise { idJurugambar: { 'YYYY-MM-DD': [bahagian yang sudah diambil] } }
     hantar(permintaan)    -> Promise { rujukan, pautan } (pautan: halaman status pelanggan), atau gagal dengan ralat.kod = 'penuh' bila tarikh baru diambil */
(() => {
  const K = window.LENSARA;
  const NOTIS = 3; /* earliest date, in days from today: time to reply and to receive the deposit */

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const tarikh = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const tambah = (s, n) => { const d = tarikh(s); d.setDate(d.getDate() + n); return iso(d); };

  /* How much of the diary a choice takes: parts of a day, and days in a row. */
  const perlu = pilihan => {
    const [jenis, id] = (pilihan || '').split(':');
    if (jenis === 'p') return { bahagian: id === 'separuh' ? 1 : 2, hari: id === 'duahari' ? 2 : 1 };
    const s = jenis === 's' && K.sessions.find(x => x.id === id);
    return { bahagian: s && parseInt(s.hours, 10) > 4 ? 2 : 1, hari: 1 };
  };
  const mula = p => (p.bahagian === 2 ? [0, 1] : [0, 1, 2]);

  const lapang = (jadual, id, hari, m, p) => {
    for (let h = 0; h < p.hari; h++) {
      const ambil = jadual[id]?.[tambah(hari, h)] || [];
      for (let b = m; b < m + p.bahagian; b++) if (ambil.includes(b)) return false;
    }
    return true;
  };

  /* One day seen by a customer. siapa: one photographer, or '' for anyone. */
  const semak = (jadual, hari, p, siapa) => {
    const orang = siapa ? [siapa] : K.team.map(t => t.id), semua = mula(p);
    let ada = 0;
    const boleh = semua.filter(m => { const n = orang.filter(id => lapang(jadual, id, hari, m, p)).length; ada += n; return n; });
    const had = Math.max(1, Math.floor(orang.length * semua.length / 3));
    return { boleh, keadaan: !ada ? 'penuh' : ada <= had ? 'sedikit' : 'kosong' };
  };

  K.slot = { NOTIS, iso, tarikh, tambah, perlu, mula, lapang, semak };

  /* ---------- Sample diary: made up from the date, so it is the same on every visit ---------- */
  const acak = s => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const sesak = hari => {
    const r = acak('hari' + hari), minggu = [0, 6].includes(tarikh(hari).getDay());
    return minggu ? (r < .22 ? 1 : r < .5 ? .76 : .4) : (r < .07 ? 1 : r < .2 ? .8 : .25);
  };

  K.gudang = {
    contoh: true, /* true: nothing is sent or stored, and the page says so */
    async jadual(dari, hingga) {
      const out = Object.fromEntries(K.team.map(t => [t.id, {}]));
      for (let h = dari; h <= hingga; h = tambah(h, 1)) {
        const s = sesak(h);
        for (const t of K.team) {
          const ambil = [0, 1, 2].filter(b => acak(t.id + h + b) < s);
          if (ambil.length) out[t.id][h] = ambil;
        }
      }
      return out;
    },
    async hantar() { return { rujukan: '', pautan: '' }; }
  };
})();
