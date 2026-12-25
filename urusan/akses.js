/* Log masuk pemilik, dan panggilan ke fungsi urusan di pangkalan data. Tiada kod rupa di sini.
   Halaman ini boleh dibuka oleh sesiapa; pangkalan data yang menentukan siapa pemilik pada setiap panggilan.
   K.akses.masuk(emel, kata), .keluar(), .ada(), .rpc(fungsi, isi)
   Setiap ralat membawa .kod, dan .ragu: true kalau kita tidak tahu sama ada perubahan itu sempat disimpan. */
(() => {
  const K = window.LENSARA, S = K.sambungan, NAMA = 'lensara.urusan', AWAL = 60e3, HAD = 20e3;
  const ralat = (kod, ragu = false) => Object.assign(new Error(kod), { kod, ragu });

  /* Token sahaja yang disimpan, bukan kata laluan. Kalau storan ditutup, sesi kekal sehingga tab ini ditutup. */
  let ingatan = null;
  const baca = () => { try { return JSON.parse(localStorage.getItem(NAMA)); } catch { return ingatan; } };
  const simpan = j => { ingatan = { akses: j.access_token, segar: j.refresh_token, tamat: Date.now() + j.expires_in * 1000 }; try { localStorage.setItem(NAMA, JSON.stringify(ingatan)); } catch { /* guna ingatan */ } return ingatan.akses; };
  const padam = () => { ingatan = null; try { localStorage.removeItem(NAMA); } catch { /* tiada storan */ } };

  const minta = async (laluan, isi, akses) => {
    let r, j = null;
    try {
      r = await fetch(S.url + laluan, { method: 'POST', headers: { 'content-type': 'application/json', apikey: S.kunci, ...(akses && { authorization: 'Bearer ' + akses }) }, body: JSON.stringify(isi), cache: 'no-store', signal: AbortSignal.timeout(HAD) });
      const teks = await r.text();
      try { j = teks ? JSON.parse(teks) : null; } catch { /* bukan JSON: dikendalikan ikut status */ }
    } catch { throw ralat('talian', true); }
    return { ok: r.ok, status: r.status, j };
  };

  /* Token pembaharuan hanya boleh dipakai sekali, jadi tab dan panggilan beratur. */
  let giliran = Promise.resolve();
  const beratur = f => (navigator.locks ? navigator.locks.request(NAMA, f) : (giliran = giliran.catch(() => {}).then(f)));
  const segarkan = lama => beratur(async () => {
    const t = baca();
    if (!t) throw ralat('sesi_tamat');
    if (t.akses !== lama && t.tamat > Date.now() + AWAL) return t.akses; /* sudah diperbaharui oleh panggilan atau tab lain */
    const r = await minta('/auth/v1/token?grant_type=refresh_token', { refresh_token: t.segar }).catch(() => { throw ralat('talian'); });
    if (baca()?.segar !== t.segar) throw ralat('sesi_tamat'); /* pemilik log keluar sementara menunggu */
    if (r.ok) return simpan(r.j);
    if (r.status === 429) throw ralat('terlalu_kerap');
    if (r.status >= 500) throw ralat('pelayan');
    padam();
    throw ralat('sesi_tamat');
  });

  K.akses = {
    NAMA,
    ada: () => !!baca(),
    async masuk(emel, kata) {
      const r = await minta('/auth/v1/token?grant_type=password', { email: emel.trim(), password: kata });
      if (r.ok) return void simpan(r.j);
      const kod = r.j?.error_code || r.j?.code;
      throw ralat(r.status === 429 ? 'terlalu_kerap' : kod === 'invalid_credentials' ? 'salah_masuk' : kod === 'email_not_confirmed' ? 'emel_belum_sah' : 'pelayan');
    },
    /* Peranti ini dilupakan serta-merta; pelayan diberitahu selepas itu. */
    async keluar() {
      const t = baca();
      padam();
      if (!t) return;
      try {
        const r = await minta('/auth/v1/logout?scope=local', {}, t.akses);
        if (r.status !== 401) return;
        const b = await minta('/auth/v1/token?grant_type=refresh_token', { refresh_token: t.segar });
        if (b.ok) await minta('/auth/v1/logout?scope=local', {}, b.j.access_token);
      } catch { /* di luar talian: token akses tamat sendiri dalam sejam */ }
    },
    async rpc(fungsi, isi = {}) {
      const t = baca();
      if (!t) throw ralat('sesi_tamat');
      let akses = t.tamat > Date.now() + AWAL ? t.akses : await segarkan(t.akses);
      const panggil = () => minta('/rest/v1/rpc/' + fungsi, isi, akses);
      let r = await panggil();
      if (r.status === 401) { akses = await segarkan(akses); r = await panggil(); } /* 401: belum sempat dijalankan, jadi selamat diulang */
      if (r.ok) return r.j;
      if (r.status === 401) { padam(); throw ralat('sesi_tamat'); }
      if (r.status >= 500) throw ralat('pelayan', true);
      throw ralat(/^[a-z][a-z_0-9]*$/.test(r.j?.message) ? r.j.message : 'pelayan');
    }
  };
})();
