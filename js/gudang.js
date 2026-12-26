/* Jadual dan penghantaran permintaan. Tiada kod rupa di sini.
   K.slot   peraturan jadual (dipakai kalendar sekarang, dan perlu sama di pelayan nanti)
   K.gudang tempat data datang dan pergi: pangkalan data kalau K.sambungan.url diisi (sambungan.js), kalau tidak jadual contoh.
     jadual(dari, hingga)  -> Promise { idJurugambar: { 'YYYY-MM-DD': [bahagian yang sudah diambil] } }
     hantar(permintaan)    -> Promise { rujukan, pautan, emel } (pautan: halaman status pelanggan, kosong selagi halaman itu belum ada),
                              atau gagal dengan ralat.kod, cth. 'penuh' bila tarikh baru diambil. Tiada kod: talian terputus */
(() => {
  const K = window.LENSARA;
  const NOTIS = 3; /* earliest date, in days from today: time to reply and to receive the deposit */

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const tarikh = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  /* Today in Malaysia, wherever the visitor's clock is: the server counts the same way. Malaysia has no daylight saving. */
  const hariIni = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  const tambah = (s, n) => { const d = tarikh(s); d.setDate(d.getDate() + n); return iso(d); };

  /* How much of the diary a choice takes: parts of a day, days in a row, and photographers (the same people every day). */
  const perlu = pilihan => {
    const [jenis, id] = (pilihan || '').split(':');
    if (jenis === 'p') return { bahagian: id === 'separuh' ? 1 : 2, hari: id === 'duahari' ? 2 : 1, orang: K.plans[id]?.orang || 1 };
    const s = jenis === 's' && K.sessions.find(x => x.id === id);
    return { bahagian: s && parseInt(s.hours, 10) > 4 ? 2 : 1, hari: 1, orang: 1 };
  };
  const mula = p => (p.bahagian === 2 ? [0, 1] : [0, 1, 2]);

  const lapang = (jadual, id, hari, m, p) => {
    for (let h = 0; h < p.hari; h++) {
      const ambil = jadual[id]?.[tambah(hari, h)] || [];
      for (let b = m; b < m + p.bahagian; b++) if (ambil.includes(b)) return false;
    }
    return true;
  };

  /* Only photographers named in the diary count: the server leaves out those who no longer work here. */
  /* One day seen by a customer. siapa: one photographer, or '' for anyone. */
  const semak = (jadual, hari, p, siapa) => {
    const orang = K.team.map(t => t.id).filter(id => jadual?.[id]), semua = mula(p), pasukan = siapa ? 1 : Math.floor(orang.length / p.orang);
    let ada = 0;
    const boleh = semua.filter(m => {
      const bebas = orang.filter(id => lapang(jadual, id, hari, m, p));
      /* n: how many bookings like this one still fit */
      const n = siapa ? +(bebas.includes(siapa) && bebas.length >= p.orang) : Math.floor(bebas.length / p.orang);
      ada += n;
      return n;
    });
    const had = Math.max(1, Math.floor(pasukan * semua.length / 3));
    return { boleh, keadaan: !ada ? 'penuh' : ada <= had ? 'sedikit' : 'kosong' };
  };

  K.slot = { NOTIS, hariIni, iso, tarikh, tambah, perlu, mula, lapang, semak };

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

  const S = K.sambungan;
  const minta = async (laluan, badan) => {
    const r = await fetch(S.url + laluan, { method: 'POST', headers: { 'content-type': 'application/json', apikey: S.kunci }, body: JSON.stringify(badan) });
    const j = await r.json();
    if (!r.ok) throw Object.assign(new Error('pelayan'), { kod: j.kod || 'cuba_lagi' });
    return j;
  };

  K.gudang = S.url ? {
    contoh: false,
    jadual: (dari, hingga) => minta('/rest/v1/rpc/jadual', { p_dari: dari, p_hingga: hingga }),
    async hantar({ saring, emel, ...isi }) {
      const { rujukan, kod, emel: surat } = await minta('/functions/v1/tempah', { saring, ...(emel && { emel }), isi });
      return { rujukan, pautan: kod ? 'status/#' + kod : '', ...(surat && { emel: surat }) }; /* after the #, so the secret never reaches a server log or another site */
    },
    status: kod => minta('/rest/v1/rpc/status_tempahan', { p_kod: kod }),
    /* { kod } atau { sebab: 'tiada' | 'kerap' } */
    cari: (rujukan, telefon) => minta('/rest/v1/rpc/cari_status', { p_rujukan: rujukan, p_telefon: telefon })
  } : {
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
