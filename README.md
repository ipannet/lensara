# Lensara

Laman tempahan jurugambar untuk kahwin, konvo, keluarga, acara dan produk.

**Buka laman:** https://lensara.pages.dev

Lensara ialah jenama contoh, dan ini laman percubaan. Harga, nama, polisi dan ulasan rekaan. Borang tempahan benar-benar menyimpan permintaan, tetapi tiada shoot atau bayaran sebenar, dan data cubaan dipadam selepas 7 hari.

## Jalankan di komputer

Klik dua kali `index.html`. Tiada pemasangan diperlukan, tetapi gambar dan fon perlukan internet. Di komputer, borang tidak menghantar apa-apa.

## Fail

| Fail | Isi |
|---|---|
| `index.html` | Struktur laman |
| `js/data.js` | Sesi, harga, pakej, jurugambar dan portfolio |
| `js/gudang.js` | Peraturan tarikh, dan sambungan ke pangkalan data atau jadual contoh |
| `js/sambungan.js` | Pangkalan data mana untuk alamat laman mana (kunci awam sahaja) |
| `js/saringan.js` | Penapis spam Cloudflare Turnstile |
| `js/kalendar.js` | Kalendar dalam borang tempahan |
| `js/ui.js` | Senarai harga, kad, borang dan ulasan |
| `js/motion.js` | Animasi scroll |
| `css/style.css` | Rupa laman |
| `urusan/` | Halaman pengurus: log masuk (`akses.js`), ayat dan susunan (`aturan.js`), paparan dan tindakan (`urusan.js`) |
| `status/` | Halaman status pelanggan, dibuka dengan pautan rahsia: ayat (`ayat.js`) dan paparan (`status.js`) |
| `_headers` | Arahan keselamatan Cloudflare Pages untuk halaman pengurus dan halaman status |

## Kredit

Gambar contoh daripada [Unsplash](https://unsplash.com/license). Fon Mona Sans. Animasi menggunakan [GSAP](https://gsap.com) dan [Lenis](https://github.com/darkroomengineering/lenis); lesen masing-masing terpakai.
