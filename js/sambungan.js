/* Sambungan ke pangkalan data, ikut alamat laman. Alamat yang tiada dalam senarai (cth. localhost) ialah laman contoh: borang tidak menghantar apa-apa.
   url        alamat projek Supabase
   kunci      kunci "publishable" sahaja (sb_publishable_...). JANGAN letak kunci secret di sini: fail ini boleh dibaca semua orang
   turnstile  kunci laman (sitekey) Turnstile, penapis spam
   cubaan     true: laman percubaan, pelawat diberitahu tiada tempahan sebenar
   emel       true selepas EMEL_KUNCI dan EMEL_DARI ditetapkan untuk fungsi "tempah": borang meminta e-mel dan nombor tempahan dihantar ke situ
   simpan     berapa hari data cubaan disimpan (sama dengan simpan_cubaan_hari di pangkalan data) */
(() => {
  const TIADA = { url: '', kunci: '', turnstile: '', cubaan: true, emel: false, simpan: 7 };
  const LAMAN = {
    /* staging: laman percubaan untuk orang ramai */
    'lensara.pages.dev': { url: 'https://jczkzqyiwgrjyfieszkh.supabase.co', kunci: 'sb_publishable_bvhNQvHztnmhR5BNs2uBCw_y37Elt_O', turnstile: '0x4AAAAAAHAmqH6yWQGfLtBU', cubaan: true, emel: false, simpan: 7 }
    /* production: tambah domain sebenar di sini nanti, dengan projek Supabase yang berasingan dan cubaan: false */
  };
  const s = LAMAN[typeof location === 'undefined' ? '' : location.hostname];
  window.LENSARA.sambungan = s && s.turnstile ? s : TIADA; /* tanpa penapis spam, jangan buka borang */
})();
