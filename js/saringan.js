/* Penapis spam (Cloudflare Turnstile). Dimuatkan hanya bila orang mula mengisi borang.
   K.saringan kosong kalau tiada kunci laman. token() memberi satu token, yang hanya boleh dipakai sekali; panggil semula() selepas menghantar.
   Setiap kegagalan membuang percubaan itu, supaya tekan Hantar sekali lagi sentiasa bermula semula. */
(() => {
  const K = window.LENSARA, sitekey = K.sambungan.turnstile, MUAT = 12000, JAWAB = 45000;
  if (!sitekey) return;
  let kotak, muat, id, token = '', rosak = false, tunggu = [];
  const beri = nilai => { const t = tunggu; tunggu = []; t.forEach(([ya, tidak]) => (nilai ? ya(nilai) : tidak(new Error('saringan')))); };
  const gagal = () => { token = ''; rosak = true; beri(''); return true; };
  const nampak = ya => kotak.classList.toggle('is-nampak', ya);
  const semula = () => {
    token = '';
    rosak = false;
    if (id === undefined) return;
    try { window.turnstile.reset(id); } catch { id = muat = undefined; kotak.replaceChildren(); }
  };
  const skrip = () => new Promise((ya, tidak) => {
    if (window.turnstile) { ya(); return; }
    const s = document.createElement('script'), henti = () => { clearTimeout(t); s.remove(); tidak(new Error('skrip')); }, t = setTimeout(henti, MUAT);
    Object.assign(s, { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', onload: () => { clearTimeout(t); ya(); }, onerror: henti });
    document.head.append(s);
  });
  const sedia = k => {
    kotak = k || kotak;
    muat ||= skrip().then(() => {
      id = window.turnstile.render(kotak, {
        sitekey, theme: 'light', appearance: 'interaction-only', callback: t => { token = t; rosak = false; beri(t); },
        'before-interactive-callback': () => nampak(true), 'after-interactive-callback': () => nampak(false),
        'error-callback': gagal, 'unsupported-callback': gagal, 'expired-callback': semula
      });
    }).catch(() => { muat = undefined; gagal(); });
  };
  K.saringan = {
    sedia, semula,
    token: () => token ? Promise.resolve(token) : new Promise((ya, tidak) => {
      const t = setTimeout(gagal, JAWAB);
      tunggu.push([x => { clearTimeout(t); ya(x); }, x => { clearTimeout(t); tidak(x); }]);
      if (rosak) semula();
      sedia();
    })
  };
})();
