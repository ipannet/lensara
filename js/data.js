/* Data contoh. Tukar isi fail ini untuk tukar sesi, harga, gambar dan jurugambar. */
window.LENSARA = {
  types: {
    konvo: { label: 'Konvo', img: '1782898638881-e84fcdaafb81' },
    produk: { label: 'Produk', img: '1763970586854-62e14f07ae35' },
    keluarga: { label: 'Keluarga', img: '1770871821382-60ea99b0a941' },
    kahwin: { label: 'Kahwin', img: '1769540209420-f137f98194e8' },
    acara: { label: 'Acara', img: '1587825140708-dfaf72ae4b04' }
  },

  whatsapp: '', /* nombor sebenar, cth. 60123456789. Kosong: butang WhatsApp tidak ditunjuk */

  places: ['Kuala Lumpur', 'Selangor', 'Putrajaya', 'Melaka', 'Pulau Pinang'],

  sessions: [
    { id: 'akad', type: 'kahwin', name: 'Akad nikah', pendek: 'Akad nikah', hours: '3 jam', price: 650, places: ['Kuala Lumpur', 'Selangor', 'Putrajaya', 'Melaka'], img: '1652943055585-0b932b58b7ea', alt: 'Tangan berinai menandatangani dokumen nikah', tags: 'masjid rumah nikah' },
    { id: 'kampus', type: 'konvo', name: 'Konvo di kampus', pendek: 'Di kampus', hours: '1 jam 30 minit', price: 280, places: ['Kuala Lumpur', 'Selangor', 'Putrajaya', 'Melaka', 'Pulau Pinang'], img: '1793605609140-aea2906c1194', alt: 'Graduan bertudung berdiri di antara pokok dengan jambangan bunga', tags: 'graduan universiti jubah' },
    { id: 'menu', type: 'produk', name: 'Menu restoran', pendek: 'Menu restoran', hours: '4 jam', price: 850, places: ['Kuala Lumpur', 'Selangor', 'Melaka', 'Pulau Pinang'], img: '1532980400857-e8d9d275d858', alt: 'Penkek dengan oren dan beri biru dalam kuali hitam', tags: 'makanan kafe food' },
    { id: 'sidang', type: 'acara', name: 'Persidangan sehari', pendek: 'Persidangan', hours: '8 jam', price: 1800, places: ['Kuala Lumpur', 'Selangor', 'Putrajaya', 'Pulau Pinang'], img: '1531058020387-3be344556be6', alt: 'Peserta persidangan duduk dalam dewan bertingkap tinggi', tags: 'seminar korporat syarikat' },
    { id: 'taman', type: 'keluarga', name: 'Keluarga di taman', pendek: 'Di taman', hours: '1 jam', price: 320, places: ['Kuala Lumpur', 'Selangor', 'Putrajaya', 'Melaka', 'Pulau Pinang'], img: '1761839258657-457dda39b5cc', alt: 'Ibu bapa dan dua anak bergambar di taman yang hijau', tags: 'raya anak outdoor' },
    { id: 'resepsi', type: 'kahwin', name: 'Resepsi di taman', pendek: 'Resepsi', hours: '8 jam', price: 1800, places: ['Kuala Lumpur', 'Selangor', 'Pulau Pinang'], img: '1775566416253-b1044819390c', alt: 'Pasangan pengantin berpakaian tradisi merah dan krim di taman', tags: 'sanding luar kenduri' },
    { id: 'studio', type: 'produk', name: 'Sepuluh produk di studio', pendek: 'Di studio', hours: '3 jam', price: 600, places: ['Kuala Lumpur', 'Selangor'], img: '1560343090-f0409e92791a', alt: 'Kasut kulit hijau di atas kotak putih dengan latar pastel', tags: 'shopee lazada barang kasut' },
    { id: 'geng', type: 'konvo', name: 'Konvo satu kumpulan', pendek: 'Satu kumpulan', hours: '2 jam', price: 480, places: ['Kuala Lumpur', 'Selangor', 'Melaka'], img: '1722648325285-058946b4487b', alt: 'Graduan membaling topi ke langit biru', tags: 'kawan graduan ramai' },
    { id: 'bayi', type: 'keluarga', name: 'Bayi baru lahir di rumah', pendek: 'Bayi di rumah', hours: '2 jam', price: 450, places: ['Kuala Lumpur', 'Selangor', 'Putrajaya'], img: '1583086762675-5a88bcc72548', alt: 'Bayi baru lahir tidur dalam balutan kain putih', tags: 'newborn baby anak' },
    { id: 'pantai', type: 'kahwin', name: 'Potret berdua di pantai', pendek: 'Di pantai', hours: '2 jam', price: 550, places: ['Melaka', 'Pulau Pinang'], img: '1769540209420-f137f98194e8', alt: 'Pasangan pengantin berjalan di pantai ketika matahari terbenam', tags: 'outdoor laut senja pre-wedding' },
    { id: 'dinner', type: 'acara', name: 'Makan malam syarikat', pendek: 'Makan malam', hours: '4 jam', price: 1100, places: ['Kuala Lumpur', 'Selangor', 'Putrajaya'], img: '1768508947825-0a63f7c46a2b', alt: 'Tetamu berbual di majlis makan malam dengan lampu hangat', tags: 'annual dinner korporat' },
    { id: 'teh', type: 'kahwin', name: 'Upacara minum teh', pendek: 'Minum teh', hours: '3 jam', price: 700, places: ['Kuala Lumpur', 'Selangor', 'Pulau Pinang'], img: '1582254950501-99da0243d070', alt: 'Tangan memegang cawan teh, lengan baju merah berbunga', tags: 'cina tea ceremony' }
  ],

  plans: {
    separuh: { name: 'Pakej separuh hari', gambar: 1000, video: 1800 },
    sehari: { name: 'Pakej satu hari', gambar: 1800, video: 3000 },
    duahari: { name: 'Pakej dua hari', gambar: 3200, video: 5200 }
  },

  team: [
    { id: 'sofea', name: 'Sofea', type: 'keluarga', focus: 'Keluarga dan potret malam', base: 'Kuala Lumpur', img: '1554080353-a576cf803bda', alt: 'Jurugambar wanita mengangkat kamera di tepi jalan bandar' },
    { id: 'daniel', name: 'Daniel', type: 'acara', focus: 'Acara dan persidangan', base: 'Selangor', img: '1603574670812-d24560880210', alt: 'Jurugambar lelaki berbaju biru melihat melalui kamera' },
    { id: 'meiling', name: 'Mei Ling', type: 'kahwin', focus: 'Majlis kahwin', base: 'Pulau Pinang', img: '1549981832-2ba2ee913334', alt: 'Jurugambar wanita berbaju putih menghalakan kamera ke depan' },
    { id: 'hana', name: 'Hana', type: 'konvo', focus: 'Konvo dan potret luar', base: 'Melaka', img: '1495745966610-2a67f2297e5e', alt: 'Jurugambar di sebalik bunga merah jambu dengan kamera merah' }
  ],

  /* ratio: lebar/tinggi cetakan pada dawai. */
  folio: [
    { ratio: '4/3', title: 'Sebelum tetamu sampai', type: 'acara', img: '1519225421980-715cb0215aed', alt: 'Meja panjang berhias bunga dan kain putih sebelum majlis bermula' },
    { ratio: '4/5', title: 'Lepas sidang petang', type: 'konvo', img: '1793039107608-6b6631e35879', alt: 'Graduan bertudung putih berpaling ke arah cahaya petang' },
    { ratio: '4/3', title: 'Set teh nenek', type: 'produk', img: '1739843642071-a07b91365dff', alt: 'Teko dan cawan teh merah putih di atas meja gelap' },
    { ratio: '3/4', title: 'Sebelum pintu dibuka', type: 'kahwin', img: '1622277430358-f4d134452e2e', alt: 'Pengantin bergaun putih berdiri membelakangkan kamera di pintu' },
    { ratio: '4/5', title: 'Belum sempat mendarat', type: 'keluarga', img: '1762438421221-1626a4958dbf', alt: 'Bapa melambung anak ke udara di padang, gambar hitam putih' },
    { ratio: '4/5', title: 'Dua tangan', type: 'kahwin', img: '1465495976277-4387d4b0b4c6', alt: 'Tangan pasangan pengantin bertindih di atas jambangan bunga' },
    { ratio: '4/3', title: 'Dua cincin', type: 'kahwin', img: '1667210205546-8b21c276a3fe', alt: 'Sepasang cincin perak di atas kotak baldu merah' },
    { ratio: '4/5', title: 'Madu terakhir', type: 'produk', img: '1642177057604-bcbe54bedcb1', alt: 'Madu dituang ke atas timbunan penkek dengan strawberi' }
  ]
};
