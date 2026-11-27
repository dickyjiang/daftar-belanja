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
```
NITRO_PRESET=cloudflare-pages npm run build
```
Set `NUXT_ANTHROPIC_API_KEY` sebagai secret di dashboard Cloudflare. Key tidak pernah ada di browser.

## Tes akurasi
Pakai 20–30 foto daftar asli. Buka "Catatan tes" di bawah hasil: persentase baris yang dipakai tanpa diubah,
jumlah diedit/dihapus/ditambah, dan waktu baca. Prompt ada di `server/api/parse-list.post.ts`.
