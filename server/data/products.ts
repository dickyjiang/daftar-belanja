// Katalog awal (seed). Nanti ganti sumbernya ke database (Supabase) lewat findProducts().
// CATATAN: data ini ditulis dari pengetahuan umum, BELUM diverifikasi. Cek nama dan ukuran
// terhadap kemasan asli sebelum dipakai pengguna. Harga sengaja tidak disimpan di sini.
// Foto sementara (prototipe) dihotlink dari cdn.bormadago.com; ukuran kemasan di foto bisa sedikit beda
// (mis. Greenfields 950 ml, Sania 1,8 L). Ganti dengan foto sendiri sebelum rilis.

export type Product = {
  id: string
  brand: string          // '' untuk barang generik
  name: string
  size: string           // '' bila bervariasi / belum pasti
  category: string
  keywords: string[]     // sebutan lain yang dipakai orang saat menulis daftar
  image?: string         // URL/path foto kemasan, mis. '/produk/ultra-fc-1l.webp'; kosong = tampil inisial
  verified: boolean
}

export const PRODUCTS: Product[] = [
  // Susu
  { id: 'greenfields-uht-fc-1l', brand: 'Greenfields', name: 'Susu UHT Full Cream', size: '1 L', category: 'telur_susu', keywords: ['susu cair', 'milk', 'fresh milk'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/47539-thumbnail.webp', verified: false },
  { id: 'greenfields-uht-lf-1l', brand: 'Greenfields', name: 'Susu UHT Low Fat', size: '1 L', category: 'telur_susu', keywords: ['susu cair', 'milk', 'rendah lemak'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/47540-thumbnail.webp', verified: false },
  { id: 'ultra-fc-1l', brand: 'Ultra Milk', name: 'Susu UHT Full Cream', size: '1 L', category: 'telur_susu', keywords: ['susu cair', 'milk'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/38050-thumbnail.webp', verified: false },
  { id: 'ultra-lf-1l', brand: 'Ultra Milk', name: 'Susu UHT Low Fat', size: '1 L', category: 'telur_susu', keywords: ['susu cair', 'milk', 'rendah lemak'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/45621-thumbnail.webp', verified: false },
  { id: 'diamond-fc-1l', brand: 'Diamond', name: 'Susu UHT Full Cream', size: '1 L', category: 'telur_susu', keywords: ['susu cair', 'milk'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/59598-thumbnail.webp', verified: false },
  // Telur
  { id: 'telur-ayam', brand: '', name: 'Telur Ayam', size: '', category: 'telur_susu', keywords: ['telor', 'egg', 'telur ayam negeri'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/19028-thumbnail.webp', verified: false },
  // Minuman
  { id: 'aqua-600', brand: 'Aqua', name: 'Air Mineral', size: '600 ml', category: 'minuman', keywords: ['air putih', 'air mineral', 'mineral water'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/61987-thumbnail.webp', verified: false },
  { id: 'aqua-1500', brand: 'Aqua', name: 'Air Mineral', size: '1,5 L', category: 'minuman', keywords: ['air putih', 'air mineral', 'mineral water'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/5114-thumbnail.webp', verified: false },
  { id: 'leminerale-600', brand: 'Le Minerale', name: 'Air Mineral', size: '600 ml', category: 'minuman', keywords: ['air putih', 'air mineral', 'mineral water'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/5108-thumbnail.webp', verified: false },
  { id: 'tehbotol-450', brand: 'Teh Botol Sosro', name: 'Teh Botol', size: '450 ml', category: 'minuman', keywords: ['teh', 'tea', 'teh botol'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/5012-thumbnail.webp', verified: false },
  // Sembako
  { id: 'gulaku-1kg', brand: 'Gulaku', name: 'Gula Pasir', size: '1 kg', category: 'sembako', keywords: ['gula', 'sugar'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/22657-thumbnail.webp', verified: false },
  { id: 'bimoli-2l', brand: 'Bimoli', name: 'Minyak Goreng', size: '2 L', category: 'sembako', keywords: ['minyak', 'migor', 'cooking oil'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/16153-thumbnail.webp', verified: false },
  { id: 'sania-2l', brand: 'Sania', name: 'Minyak Goreng', size: '2 L', category: 'sembako', keywords: ['minyak', 'migor', 'cooking oil'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/28004-thumbnail.webp', verified: false },
  { id: 'segitigabiru-1kg', brand: 'Segitiga Biru', name: 'Tepung Terigu', size: '1 kg', category: 'sembako', keywords: ['tepung', 'terigu', 'flour'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/22654-thumbnail.webp', verified: false },
  { id: 'indomie-goreng', brand: 'Indomie', name: 'Mi Instan Goreng', size: '', category: 'sembako', keywords: ['mie', 'mi goreng', 'mie goreng', 'indomie', 'mie instan'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/27147-thumbnail.webp', verified: false },
  // Bumbu
  { id: 'bango-kecap-manis', brand: 'Bango', name: 'Kecap Manis', size: '', category: 'bumbu_dapur', keywords: ['kecap', 'soy sauce'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/40552-thumbnail.webp', verified: false },
  { id: 'abc-kecap-manis', brand: 'ABC', name: 'Kecap Manis', size: '', category: 'bumbu_dapur', keywords: ['kecap', 'soy sauce'], image: 'https://cdn.bormadago.com/media/images/derived/2026/11/9074-thumbnail.webp', verified: false },
  // Sereal
  { id: 'kelloggs-corn-flakes', brand: "Kellogg's", name: 'Corn Flakes', size: '', category: 'sembako', keywords: ['sereal', 'cereal', 'cornflakes'], verified: false }
]
