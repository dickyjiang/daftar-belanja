<script setup lang="ts">
type Item = {
  id: number
  raw_text: string
  name: string
  quantity: number | null
  unit: string | null
  category: string
  confidence: 'tinggi' | 'sedang' | 'rendah'
  unclear: boolean
  struck_out: boolean
  manual?: boolean
  saran?: Product[]
  chosen?: Product | null
  openSaran?: boolean
}
type Product = { id: string; brand: string; name: string; size: string; category: string }

const CAT: Record<string, string> = {
  sayur_buah: 'Sayur & buah', daging_ikan: 'Daging & ikan', telur_susu: 'Telur & susu',
  sembako: 'Sembako', bumbu_dapur: 'Bumbu dapur', minuman: 'Minuman', snack: 'Camilan',
  beku_olahan: 'Beku & olahan', rumah_tangga: 'Rumah tangga', perawatan: 'Perawatan', lainnya: 'Lainnya'
}

const step = ref<'ambil' | 'baca' | 'hasil'>('ambil')
const preview = ref<string>('')
const error = ref('')
const items = ref<Item[]>([])
const original = ref<Item[]>([])
const seconds = ref(0)
const showStats = ref(false)
const usage = ref<{ input: number; output: number; costUsd: number; costIdr: number } | null>(null)
const totalUsd = ref(0)
const totalFoto = ref(0)
// Riwayat daftar: disimpan di HP ini saja (localStorage), tanpa foto.
type Riwayat = { id: number; at: number; items: Item[] }
const RIWAYAT_KEY = 'riwayat_daftar'
const RIWAYAT_MAKS = 20
const riwayat = ref<Riwayat[]>([])
const riwayatId = ref<number | null>(null)
const fromRiwayat = ref(false)
onMounted(() => {
  try { riwayat.value = JSON.parse(localStorage.getItem(RIWAYAT_KEY) || '[]') } catch { riwayat.value = [] }
  try { totalUsd.value = Number(localStorage.getItem('biaya_usd') || 0); totalFoto.value = Number(localStorage.getItem('biaya_foto') || 0) } catch {}
})
let payload: { image: string; mediaType: string } | null = null
let nextId = 1

// Perkecil foto di browser: lebih cepat & hemat biaya
function shrink(file: File, max = 1600): Promise<{ dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve({ dataUrl: c.toDataURL('image/jpeg', 0.85) })
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('x')) }
    img.src = url
  })
}

async function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  error.value = ''
  try {
    const { dataUrl } = await shrink(f)
    preview.value = dataUrl
    payload = { image: dataUrl.split(',')[1], mediaType: 'image/jpeg' }
    await baca()
  } catch {
    error.value = 'Foto tidak bisa dibuka. Coba foto lain.'
  } finally {
    ;(e.target as HTMLInputElement).value = ''
  }
}

function tulisRiwayat() {
  try { localStorage.setItem(RIWAYAT_KEY, JSON.stringify(riwayat.value)) } catch { /* penuh / diblokir: abaikan */ }
}
function simpanRiwayat() {
  if (riwayatId.value == null) return
  const isi = items.value
    .filter(i => i.name.trim())
    .map(({ saran, openSaran, ...rest }) => JSON.parse(JSON.stringify(rest)) as Item)
  const lain = riwayat.value.filter(r => r.id !== riwayatId.value)
  const lama = riwayat.value.find(r => r.id === riwayatId.value)
  riwayat.value = isi.length
    ? [{ id: riwayatId.value, at: lama?.at ?? Date.now(), items: isi }, ...lain].slice(0, RIWAYAT_MAKS)
    : lain
  tulisRiwayat()
}
let simpanTimer: ReturnType<typeof setTimeout> | undefined
watch(items, () => {
  if (step.value !== 'hasil') return
  clearTimeout(simpanTimer)
  simpanTimer = setTimeout(simpanRiwayat, 400)
}, { deep: true })

function bukaRiwayat(r: Riwayat) {
  items.value = r.items.map(i => ({ ...JSON.parse(JSON.stringify(i)), id: nextId++ }))
  original.value = JSON.parse(JSON.stringify(items.value))
  preview.value = ''; payload = null; error.value = ''; usage.value = null; showStats.value = false
  fromRiwayat.value = true
  riwayatId.value = r.id
  step.value = 'hasil'
  muatSaran(items.value.filter(i => !i.chosen))
}
function hapusRiwayat(id: number) {
  riwayat.value = riwayat.value.filter(r => r.id !== id)
  tulisRiwayat()
}
const tglRiwayat = (t: number) =>
  new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const ringkasRiwayat = (r: Riwayat) => {
  const n = r.items.filter(i => !i.struck_out).map(i => i.name.trim())
  return n.slice(0, 3).join(', ') + (n.length > 3 ? ` +${n.length - 3}` : '')
}

async function baca(retry = false) {
  if (!payload) return
  step.value = 'baca'
  error.value = ''
  const t0 = performance.now()
  try {
    let code = ''
    try { code = localStorage.getItem('kode_akses') || '' } catch {}
    const res = await $fetch<{ items: Omit<Item, 'id'>[]; usage?: any }>('/api/parse-list', {
      method: 'POST', body: payload, headers: { 'x-access-code': code }
    })
    seconds.value = Math.round((performance.now() - t0) / 100) / 10
    usage.value = res.usage || null
    if (res.usage) {
      totalUsd.value += res.usage.costUsd; totalFoto.value += 1
      try { localStorage.setItem('biaya_usd', String(totalUsd.value)); localStorage.setItem('biaya_foto', String(totalFoto.value)) } catch {}
    }
    items.value = res.items.map(i => ({ ...i, id: nextId++ }))
    original.value = JSON.parse(JSON.stringify(items.value))
    muatSaran(items.value)
    fromRiwayat.value = false
    riwayatId.value = Date.now()
    step.value = 'hasil'
    if (!items.value.length) error.value = 'Tidak ada tulisan daftar yang terbaca di foto ini.'
    simpanRiwayat()
  } catch (e: any) {
    if (e?.statusCode === 401 && !retry) {
      const k = window.prompt('Masukkan kode akses:')
      if (k) { try { localStorage.setItem('kode_akses', k.trim()) } catch {} ; return baca(true) }
    }
    if (e?.statusCode === 401) { try { localStorage.removeItem('kode_akses') } catch {} }
    step.value = 'ambil'
    error.value = e?.data?.statusMessage || 'Gagal membaca foto. Coba lagi.'
  }
}

async function muatSaran(list: Item[]) {
  const names = [...new Set(list.map(i => i.name.trim()).filter(Boolean))]
  if (!names.length) return
  try {
    const r = await $fetch<{ suggestions: Record<string, Product[]> }>('/api/suggest', { method: 'POST', body: { names } })
    for (const i of list) i.saran = r.suggestions[i.name.trim()] || []
  } catch { /* saran bersifat tambahan; abaikan bila gagal */ }
}
const labelProduk = (p: Product) => [p.brand, p.name, p.size].filter(Boolean).join(' ')
const cariUrl = (p: Product, toko: 'shopee' | 'tokopedia') => {
  const q = encodeURIComponent(labelProduk(p))
  return toko === 'shopee' ? `https://shopee.co.id/search?keyword=${q}` : `https://www.tokopedia.com/search?q=${q}`
}
function pakai(i: Item, p: Product) { i.chosen = p; i.openSaran = false }
function ganti(i: Item) { i.chosen = null; i.openSaran = true }

function tambah() {
  items.value.push({
    id: nextId++, raw_text: '', name: '', quantity: null, unit: null, category: 'lainnya',
    confidence: 'tinggi', unclear: false, struck_out: false, manual: true
  })
  nextTick(() => {
    const els = document.querySelectorAll<HTMLInputElement>('input[data-name]')
    els[els.length - 1]?.focus()
  })
}
const hapus = (id: number) => { items.value = items.value.filter(i => i.id !== id) }
const aktif = computed(() => items.value.filter(i => !i.struck_out))
const dicoret = computed(() => items.value.filter(i => i.struck_out))
const perluCek = computed(() => aktif.value.filter(i => i.unclear || i.confidence === 'rendah').length)

// Catatan tes: seberapa banyak hasil bacaan yang harus dibetulkan pengguna
const stats = computed(() => {
  const o = original.value
  const cur = new Map(items.value.map(i => [i.id, i]))
  let sama = 0, diedit = 0, dihapus = 0
  for (const a of o) {
    const b = cur.get(a.id)
    if (!b) { dihapus++; continue }
    const same = a.name.trim() === b.name.trim() && a.quantity === b.quantity && (a.unit || '') === (b.unit || '') && a.struck_out === b.struck_out
    same ? sama++ : diedit++
  }
  const ditambah = items.value.filter(i => i.manual).length
  const pct = o.length ? Math.round((sama / o.length) * 100) : 0
  return { total: o.length, sama, diedit, dihapus, ditambah, pct }
})

function teks() {
  return aktif.value
    .filter(i => i.name.trim())
    .map(i => `- ${i.chosen ? labelProduk(i.chosen) : i.name.trim()}${i.quantity != null ? ` ${i.quantity}${i.unit ? ' ' + i.unit : ''}` : ''}`)
    .join('\n')
}
const disalin = ref(false)
async function salin() {
  await navigator.clipboard.writeText(teks())
  disalin.value = true
  setTimeout(() => (disalin.value = false), 1800)
}
function ulang() {
  simpanRiwayat(); riwayatId.value = null; fromRiwayat.value = false
  step.value = 'ambil'; items.value = []; original.value = []; preview.value = ''; payload = null; error.value = ''; showStats.value = false
}
</script>

<template>
  <main class="app">
    <header class="top">
      <span class="logo">Daftar Belanja</span>
      <button v-if="step === 'hasil'" class="link" @click="ulang">{{ fromRiwayat ? 'Kembali' : 'Foto baru' }}</button>
    </header>

    <!-- 1. Ambil foto -->
    <section v-if="step === 'ambil'" class="start">
      <h1>Foto daftar belanjamu,<br />biar kami yang mengetik.</h1>
      <p class="sub">Tulisan tangan, campur Indonesia dan Inggris, singkatan pun boleh.</p>

      <label class="shot primary">
        <input type="file" accept="image/*" capture="environment" @change="onFile" />
        Ambil foto daftar
      </label>
      <label class="shot ghost">
        <input type="file" accept="image/*" @change="onFile" />
        Pilih dari galeri
      </label>

      <p v-if="error" class="err">{{ error }}</p>
      <p class="tip">Tips: taruh kertas rata, cahaya cukup, satu daftar per foto.</p>

      <div v-if="riwayat.length" class="riwayat">
        <div class="lbl">Daftar sebelumnya</div>
        <div v-for="r in riwayat" :key="r.id" class="r-row">
          <button class="r-open" @click="bukaRiwayat(r)">
            <span class="r-top"><b>{{ r.items.filter(i => !i.struck_out).length }} barang</b><span class="muted"> · {{ tglRiwayat(r.at) }}</span></span>
            <span class="r-sub">{{ ringkasRiwayat(r) }}</span>
          </button>
          <button class="r-del" aria-label="Hapus dari riwayat" @click="hapusRiwayat(r.id)">×</button>
        </div>
        <p class="muted r-note">Tersimpan di HP ini saja, tanpa foto.</p>
      </div>
    </section>

    <!-- 2. Membaca -->
    <section v-else-if="step === 'baca'" class="reading">
      <div class="paper"><img :src="preview" alt="Foto daftar" /><div class="scan" /></div>
      <p class="sub">Membaca tulisanmu…</p>
    </section>

    <!-- 3. Hasil -->
    <section v-else class="result">
      <p v-if="error" class="err">{{ error }}</p>

      <div class="summary">
        <strong>{{ aktif.length }} barang terbaca</strong>
        <span v-if="!fromRiwayat" class="muted"> dalam {{ seconds }} detik</span>
        <span v-else class="muted"> · dari riwayat</span>
        <p v-if="perluCek" class="warn">{{ perluCek }} baris perlu kamu cek.</p>
      </div>

      <ul class="list">
        <li v-for="i in aktif" :key="i.id" :class="{ flag: i.unclear || i.confidence === 'rendah', mid: !i.unclear && i.confidence === 'sedang' }">
          <div class="row">
            <input data-name class="name" v-model="i.name" @change="i.chosen = null; muatSaran([i])" :placeholder="i.unclear ? 'Tidak terbaca, ketik di sini' : 'Nama barang'" />
            <input class="qty" v-model.number="i.quantity" inputmode="decimal" placeholder="Jml" />
            <input class="unit" v-model="i.unit" placeholder="Satuan" />
            <button class="x" aria-label="Hapus" @click="hapus(i.id)">×</button>
          </div>
          <div class="meta">
            <span class="cat">{{ CAT[i.category] }}</span>
            <span v-if="i.raw_text && !i.manual" class="raw">tertulis: “{{ i.raw_text }}”</span>
            <span v-if="i.unclear" class="tag red">Tidak terbaca</span>
            <span v-else-if="i.confidence === 'rendah'" class="tag red">Kurang yakin</span>
            <span v-else-if="i.confidence === 'sedang'" class="tag amber">Cek lagi</span>
          </div>

          <div v-if="i.chosen" class="chosen">
            <span class="ok">✓</span>
            <span class="pname">{{ labelProduk(i.chosen) }}</span>
            <a :href="cariUrl(i.chosen, 'shopee')" target="_blank" rel="noopener">Shopee</a>
            <a :href="cariUrl(i.chosen, 'tokopedia')" target="_blank" rel="noopener">Tokopedia</a>
            <button class="link" @click="ganti(i)">Ganti</button>
          </div>
          <div v-else-if="i.saran?.length" class="saran">
            <div class="s-head">
              <span class="lbl">Saran produk</span>
              <button v-if="i.saran.length > 1" class="link" @click="i.openSaran = !i.openSaran">{{ i.openSaran ? 'Tutup' : `Lihat ${i.saran.length - 1} lainnya` }}</button>
            </div>
            <div v-for="(p, n) in (i.openSaran ? i.saran : i.saran.slice(0, 1))" :key="p.id" class="s-card">
              <div class="thumb" aria-hidden="true">
                <img v-if="p.image" :src="p.image" :alt="''" loading="lazy" @error="($event.target as HTMLImageElement).style.display = 'none'" />
                <span>{{ (p.brand || p.name).charAt(0) }}</span>
              </div>
              <div class="s-text">
                <div class="pname">{{ labelProduk(p) }}</div>
                <div class="psub">{{ n === 0 && !i.openSaran ? 'Paling cocok dengan tulisanmu' : 'Alternatif' }}</div>
              </div>
              <button class="use" @click="pakai(i, p)">Pakai</button>
            </div>
          </div>
        </li>
      </ul>

      <button class="add" @click="tambah">+ Tambah barang</button>

      <div v-if="dicoret.length" class="struck">
        <p class="muted">Dicoret di kertas</p>
        <div v-for="i in dicoret" :key="i.id" class="struckrow">
          <s>{{ i.name || i.raw_text }}</s>
          <button class="link" @click="i.struck_out = false">Pakai lagi</button>
        </div>
      </div>

      <div class="actions">
        <button class="shot primary" @click="salin">{{ disalin ? 'Tersalin ✓' : 'Salin daftar' }}</button>
      </div>

      <button v-if="!fromRiwayat" class="link stat-toggle" @click="showStats = !showStats">Catatan tes {{ showStats ? '▲' : '▼' }}</button>
      <div v-if="showStats" class="stats">
        <div><b>{{ stats.pct }}%</b><span>baris dipakai tanpa diubah</span></div>
        <div><b>{{ stats.total }}</b><span>baris dibaca</span></div>
        <div><b>{{ stats.diedit }}</b><span>diedit</span></div>
        <div><b>{{ stats.dihapus }}</b><span>dihapus</span></div>
        <div><b>{{ stats.ditambah }}</b><span>ditambah manual</span></div>
        <div><b>{{ seconds }}s</b><span>waktu baca</span></div>
      </div>
      <div v-if="usage" class="stats cost">
        <div><b>{{ usage.input.toLocaleString('id-ID') }}</b><span>token masuk</span></div>
        <div><b>{{ usage.output.toLocaleString('id-ID') }}</b><span>token keluar</span></div>
        <div><b>${{ usage.costUsd.toFixed(4) }}</b><span>biaya foto ini</span></div>
        <div><b>Rp{{ Math.round(usage.costIdr).toLocaleString('id-ID') }}</b><span>perkiraan rupiah</span></div>
        <div><b>${{ totalUsd.toFixed(3) }}</b><span>total {{ totalFoto }} foto (HP ini)</span></div>
        <div><b>${{ totalFoto ? (totalUsd / totalFoto).toFixed(4) : '0' }}</b><span>rata-rata per foto</span></div>
      </div>

      <details v-if="preview" class="photo">
        <summary>Lihat foto asli</summary>
        <img :src="preview" alt="Foto daftar" />
      </details>
    </section>
  </main>
</template>

<style>
:root { --bg:#faf6ee; --ink:#1d2a22; --green:#1f3a2b; --line:#e3dccb; --muted:#7a7566; --red:#b3402f; --amber:#a9731a; }
* { box-sizing: border-box; }
body { margin:0; background:var(--bg); color:var(--ink); font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; -webkit-text-size-adjust:100%; }
.app { max-width: 480px; margin: 0 auto; padding: 0 18px 48px; min-height: 100dvh; }
.top { display:flex; justify-content:space-between; align-items:center; padding: max(14px, env(safe-area-inset-top)) 0 10px; }
.logo { font-weight:700; letter-spacing:.2px; color:var(--green); }
h1 { font-size: 26px; line-height:1.2; margin: 28px 0 10px; color:var(--green); }
.sub { color:var(--muted); margin:0 0 24px; }
.muted { color:var(--muted); font-size:14px; }
.tip { color:var(--muted); font-size:13px; margin-top:22px; }
.err { color:var(--red); background:#f7e4df; padding:10px 12px; border-radius:10px; font-size:14px; }
.link { background:none; border:0; color:var(--green); font-size:14px; text-decoration:underline; padding:6px 0; cursor:pointer; }

.shot { display:block; text-align:center; padding:16px; border-radius:14px; font-weight:600; font-size:16px; margin-bottom:10px; cursor:pointer; border:0; width:100%; }
.shot input { display:none; }
.shot.primary { background:var(--green); color:#fff; }
.shot.ghost { background:transparent; border:1.5px solid var(--green); color:var(--green); }

.paper { position:relative; border-radius:14px; overflow:hidden; border:1px solid var(--line); margin-top:10px; }
.paper img { display:block; width:100%; max-height:55dvh; object-fit:cover; filter:saturate(.9); }
.scan { position:absolute; left:0; right:0; height:3px; background:var(--green); box-shadow:0 0 14px 4px rgba(31,58,43,.45); animation: sweep 1.8s ease-in-out infinite; }
@keyframes sweep { 0%{top:0} 50%{top:calc(100% - 3px)} 100%{top:0} }
.reading .sub { text-align:center; margin-top:18px; }

.summary { margin: 8px 0 14px; }
.warn { margin:6px 0 0; color:var(--amber); font-size:14px; font-weight:600; }
.list { list-style:none; padding:0; margin:0; }
.list li { background:#fff; border:1px solid var(--line); border-left:4px solid #8fb39c; border-radius:12px; padding:10px 10px 8px 12px; margin-bottom:8px; }
.list li.mid { border-left-color:var(--amber); }
.list li.flag { border-left-color:var(--red); background:#fffaf8; }
.row { display:flex; gap:6px; align-items:center; }
.row input { border:0; border-bottom:1px solid transparent; background:transparent; font-size:16px; padding:6px 2px; color:var(--ink); min-width:0; }
.row input:focus { outline:none; border-bottom-color:var(--green); }
.name { flex:1; font-weight:600; }
.qty { width:44px; text-align:right; }
.unit { width:62px; }
.x { border:0; background:none; font-size:22px; color:var(--muted); width:28px; cursor:pointer; }
.meta { display:flex; flex-wrap:wrap; gap:8px; align-items:center; font-size:12px; color:var(--muted); margin-top:2px; }
.cat { background:#f1ece0; padding:2px 8px; border-radius:99px; }
.raw { font-style:italic; }
.tag { padding:2px 8px; border-radius:99px; font-weight:600; }
.tag.red { background:#f7e4df; color:var(--red); }
.tag.amber { background:#f8ecd3; color:var(--amber); }
.saran, .chosen { margin-top:8px; padding-top:8px; border-top:1px dashed var(--line); }
.s-head { display:flex; justify-content:space-between; align-items:center; }
.lbl { font-size:11px; letter-spacing:.4px; text-transform:uppercase; color:var(--muted); font-weight:700; }
.s-card { display:flex; justify-content:space-between; align-items:center; gap:10px; background:#f4f8f5; border:1px solid #d5e4da; border-radius:10px; padding:8px 10px; margin-top:6px; }
.riwayat { margin-top:28px; }
.riwayat .lbl { font-size:12px; font-weight:700; letter-spacing:.6px; text-transform:uppercase; color:var(--muted); margin-bottom:6px; }
.r-row { display:flex; align-items:stretch; gap:6px; margin-top:6px; }
.r-open { flex:1; min-width:0; text-align:left; background:#fff; border:1px solid var(--line); border-radius:10px; padding:10px 12px; cursor:pointer; display:flex; flex-direction:column; gap:2px; font:inherit; color:inherit; }
.r-top { font-size:14px; }
.r-sub { font-size:13px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.r-del { flex:none; width:40px; background:none; border:1px solid var(--line); border-radius:10px; font-size:20px; color:var(--muted); cursor:pointer; }
.r-note { margin:8px 0 0; font-size:12px; }
.s-text { flex:1; min-width:0; }
.thumb { position:relative; flex:none; width:48px; height:48px; border-radius:8px; background:#e8efe9; border:1px solid #d5e4da; display:grid; place-items:center; overflow:hidden; color:var(--green); font-weight:700; font-size:18px; }
.thumb img { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; background:#fff; }
.pname { font-weight:600; font-size:14px; }
.psub { font-size:12px; color:var(--muted); }
.use { background:var(--green); color:#fff; border:0; border-radius:99px; padding:7px 14px; font-weight:600; cursor:pointer; }
.chosen { display:flex; flex-wrap:wrap; gap:10px; align-items:center; font-size:13px; }
.chosen .ok { color:var(--green); font-weight:700; }
.chosen a { color:var(--green); }
.add { width:100%; border:1.5px dashed var(--line); background:transparent; border-radius:12px; padding:12px; color:var(--green); font-weight:600; margin:4px 0 14px; cursor:pointer; }
.struck { margin-bottom:14px; }
.struckrow { display:flex; justify-content:space-between; color:var(--muted); font-size:14px; }
.actions { position:sticky; bottom:0; padding:12px 0 6px; background:linear-gradient(transparent, var(--bg) 30%); }
.stat-toggle { margin-top:6px; }
.stats { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin:8px 0 14px; }
.stats div { background:#fff; border:1px solid var(--line); border-radius:10px; padding:10px; display:flex; flex-direction:column; }
.stats b { font-size:20px; color:var(--green); }
.stats span { font-size:11px; color:var(--muted); }
.photo { margin-top:10px; }
.photo summary { color:var(--muted); font-size:14px; cursor:pointer; }
.photo img { width:100%; border-radius:12px; margin-top:8px; }
</style>
