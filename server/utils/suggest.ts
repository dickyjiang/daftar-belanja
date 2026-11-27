import { PRODUCTS, type Product } from '../data/products'

const STOP = new Set(['yang', 'dan', 'atau', 'untuk', 'pcs', 'bks', 'btl', 'dus', 'kg', 'gr', 'g', 'ml', 'l', 'lt', 'ltr', 'liter', 'ons', 'butir', 'buah', 'ikat'])

function norm(s: string) {
  return s.toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9À-ɏ\s]/g, ' ').replace(/\s+/g, ' ').trim()
}
function tokens(s: string) {
  return norm(s).split(' ').filter(t => t && !STOP.has(t) && !/^\d+([.,]\d+)?$/.test(t))
}

// Satu tempat untuk mengganti sumber data: nanti cukup ubah fungsi ini agar query ke database.
export function findProducts(query: string, limit = 4): Product[] {
  const q = tokens(query)
  if (!q.length) return []
  const scored: { p: Product; score: number }[] = []
  for (const p of PRODUCTS) {
    const hay = tokens([p.brand, p.name, ...p.keywords].join(' '))
    const phrase = norm([p.brand, p.name, ...p.keywords].join(' | '))
    // semua kata dari tulisan pengguna harus ada (boleh awalan: "tepung" cocok "tepungnya")
    const ok = q.every(t => hay.some(h => h === t || (t.length >= 4 && h.startsWith(t))))
    if (!ok) continue
    let score = 1
    if (norm(query).length > 3 && phrase.includes(norm(query))) score += 2   // frasa utuh cocok
    if (p.brand && norm(query).includes(norm(p.brand))) score += 2           // pengguna menyebut merek
    scored.push({ p, score })
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map(x => x.p)
}
