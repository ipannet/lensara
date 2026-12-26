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
    sehari: { name: 'Pakej satu hari', gambar: 1800, video: 3000, orang: 2 },
    duahari: { name: 'Pakej dua hari', gambar: 3200, video: 5200, orang: 2 }
  },

  team: [
    { id: 'sofea', name: 'Sofea', type: 'keluarga', focus: 'Keluarga dan potret malam', base: 'Kuala Lumpur', img: '1554080353-a576cf803bda', alt: 'Jurugambar wanita mengangkat kamera di tepi jalan bandar' },
    { id: 'daniel', name: 'Daniel', type: 'acara', focus: 'Acara dan persidangan', base: 'Selangor', img: '1603574670812-d24560880210', alt: 'Jurugambar lelaki berbaju biru melihat melalui kamera' },
    { id: 'meiling', name: 'Mei Ling', type: 'kahwin', focus: 'Majlis kahwin', base: 'Pulau Pinang', img: '1549981832-2ba2ee913334', alt: 'Jurugambar wanita berbaju putih menghalakan kamera ke depan' },
    { id: 'hana', name: 'Hana', type: 'konvo', focus: 'Konvo dan potret luar', base: 'Melaka', img: '1495745966610-2a67f2297e5e', alt: 'Jurugambar di sebalik bunga merah jambu dengan kamera merah' }
  ],

  /* Portfolio: lima shoot, setiap satu dari gambar pertama sampai terakhir. Satu babak ialah satu gambar melintang, atau dua gambar menegak bersebelahan.
     x dan y: titik penting dalam gambar (0 hingga 1), supaya kepala tidak terpotong. m: aras muka untuk gambar kecil. */
  kisah: [
    { type: 'kahwin', sesi: 'akad', oleh: 'meiling', tajuk: 'Akad nikah di rumah', babak: [
      { foto: [{ img: '1765812926694-23768a4737c4', m: .42, alt: 'Pasangan pengantin berpakaian tradisi berjalan di halaman rumah' }] },
      { foto: [{ img: '1765812927166-9b0822be7d88', m: .42, alt: 'Pengantin perempuan memandang pengantin lelaki di bawah pokok' }] },
      { foto: [{ img: '1765812927267-d33611bea2b7', alt: 'Selempang tenun merah, untaian melati dan cincin di tangan pengantin' }] },
      { foto: [{ img: '1765812927567-466c22271cb5', m: .4, y: .42, alt: 'Pasangan pengantin berdiri berpaut lengan' }, { img: '1765812927256-e813532284a3', m: .32, y: .42, alt: 'Pasangan pengantin duduk di tepi tembok taman' }] },
      { foto: [{ img: '1765812927514-8c1ca8b430bc', m: .42, alt: 'Potret pasangan pengantin di depan dinding kelabu kehijauan' }] }
    ] },
    { type: 'konvo', sesi: 'kampus', oleh: 'hana', tajuk: 'Satu petang selepas konvo', babak: [
      { foto: [{ img: '1792946060132-d1c2c194a0ca', m: .48, y: .56, alt: 'Graduan berjubah berdiri di laman yang hijau' }] },
      { foto: [{ img: '1793039107709-cdbf44c8cef5', m: .34, y: .5, alt: 'Graduan bertudung putih memegang bunga, dari sisi' }, { img: '1793039107489-428006754eae', m: .42, y: .52, alt: 'Graduan bertudung putih tersenyum ke arah kamera' }] },
      { foto: [{ img: '1793605607335-736c8dc59792', m: .52, y: .6, alt: 'Graduan duduk di tanah dengan jambangan bunga putih' }] },
      { foto: [{ img: '1793605608301-b650ae0f875c', m: .34, y: .5, alt: 'Graduan bersandar pada pokok sambil memegang bunga' }, { img: '1793605607993-655e4851766e', m: .44, y: .56, alt: 'Graduan duduk memandang bunga di tangannya' }] },
      { foto: [{ img: '1792946248612-a2ec5315011a', m: .36, y: .48, alt: 'Graduan bertopi konvo menunjukkan sijil' }, { img: '1792946064179-d3bd545200a3', m: .5, y: .56, alt: 'Graduan mengangkat topi konvo' }] }
    ] },
    { type: 'keluarga', sesi: 'taman', oleh: 'sofea', tajuk: 'Berkelah bertiga', babak: [
      { foto: [{ img: '1662852911863-499f093d89f4', m: .38, y: .52, alt: 'Anak kecil meniup seruling, dipegang ibu dan bapa di atas kain perkelahan' }] },
      { foto: [{ img: '1662855806183-da47b8ecace0', m: .6, y: .62, alt: 'Pasangan berpelukan di bawah pokok berbunga' }, { img: '1662852937013-03999a8a3432', m: .64, y: .66, alt: 'Keluarga bertiga duduk dalam cahaya petang' }] },
      { foto: [{ img: '1662852935216-c78ef2a121b6', m: .5, y: .6, alt: 'Bapa mengangkat anak tinggi ke udara' }] },
      { foto: [{ img: '1662852907138-210529b06b99', m: .58, y: .72, alt: 'Keluarga bertiga di atas kain perkelahan ketika matahari rendah' }] }
    ] },
    { type: 'acara', sesi: 'dinner', oleh: 'daniel', tajuk: 'Makan malam syarikat', babak: [
      { foto: [{ img: '1768508949921-9ef52e81bf1b', m: .56, y: .5, alt: 'Dewan makan malam dengan meja bulat dan lampu gantung' }, { img: '1768508950357-e7b6ca27123e', m: .72, y: .6, alt: 'Pinggan dan napkin hitam di atas meja bernombor' }] },
      { foto: [{ img: '1768508950243-16fd93e88d7f', m: .42, alt: 'Tiga tetamu berpakaian formal duduk di meja' }] },
      { foto: [{ img: '1768508948835-7dbab7ca6d58', m: .48, y: .6, alt: 'Tetamu memandang ke pentas dari meja makan' }, { img: '1768508950719-4d76978fdf44', m: .5, y: .6, alt: 'Tetamu berbual di meja berhias bunga' }] },
      { foto: [{ img: '1768508947825-0a63f7c46a2b', m: .62, alt: 'Seorang wanita tersenyum sambil tetamu bertepuk tangan' }] },
      { foto: [{ img: '1768508951262-42931f7ad924', m: .7, alt: 'Semua tetamu melambai ke arah kamera' }] }
    ] },
    { type: 'produk', sesi: 'menu', oleh: 'daniel', tajuk: 'Menu baharu sebuah kafe', babak: [
      { foto: [{ img: '1672456616584-bd8b4cd0c7b2', m: .55, alt: 'Air panas dituang ke dalam penapis kopi' }] },
      { foto: [{ img: '1672456390174-15761aee1199', m: .5, alt: 'Tiga ketul brownies di atas pinggan berjalur coklat' }] },
      { foto: [{ img: '1672456408040-b17813dc942e', m: .62, y: .55, alt: 'Brownies dan secawan susu dari atas' }, { img: '1672456396068-772973406a5a', m: .5, y: .5, alt: 'Brownies dari sisi, dekat dengan cawan' }] },
      { foto: [{ img: '1672456505540-a11ca15049d9', m: .56, y: .5, alt: 'Kek bertabur kacang dengan segelas jus oren' }, { img: '1672456292023-dbd19a51525a', m: .56, y: .5, alt: 'Kek cawan coklat di atas kertas putih' }] }
    ] }
  ]
};
