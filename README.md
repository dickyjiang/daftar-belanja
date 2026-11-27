# Daftar Belanja — prototipe baca daftar tulisan tangan

Foto daftar belanja → item terstruktur → daftar yang bisa diedit. UI Bahasa Indonesia.

## Jalankan
```
npm install
cp .env.example .env   # isi NUXT_ANTHROPIC_API_KEY
npm run dev
```
Buka di HP lewat jaringan yang sama (atau deploy). Kamera perlu HTTPS di HP, jadi untuk tes di HP pakai deploy atau tunnel.

## Deploy (Cloudflare Pages)
Hubungkan repo di dashboard Cloudflare (Workers & Pages > Create > Pages > Connect to Git):
- Framework preset: Nuxt.js (atau None)
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables (Production): `NUXT_ANTHROPIC_API_KEY` (Encrypt) dan `NUXT_ACCESS_CODE` (Encrypt)

Key tidak pernah ada di browser. Kode akses diminta sekali di HP, lalu diingat.

## Tes akurasi
Pakai 20–30 foto daftar asli. Buka "Catatan tes" di bawah hasil: persentase baris yang dipakai tanpa diubah,
jumlah diedit/dihapus/ditambah, dan waktu baca. Prompt ada di `server/api/parse-list.post.ts`.
