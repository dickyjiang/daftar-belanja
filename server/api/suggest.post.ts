import { findProducts } from '../utils/suggest'

// Terima daftar nama barang, kembalikan saran produk untuk masing-masing.
export default defineEventHandler(async (event) => {
  const body = await readBody<{ names?: string[] }>(event)
  const names = Array.isArray(body?.names) ? body.names.slice(0, 60) : []
  const out: Record<string, ReturnType<typeof findProducts>> = {}
  for (const n of names) {
    if (typeof n === 'string' && n.trim()) out[n] = findProducts(n.slice(0, 80))
  }
  return { suggestions: out }
})
