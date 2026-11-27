export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  nitro: { preset: 'cloudflare-pages' },
  runtimeConfig: {
    anthropicApiKey: '', // isi lewat env NUXT_ANTHROPIC_API_KEY
    anthropicModel: 'claude-sonnet-5-5',
    // Harga per 1 juta token (USD). Cek platform.claude.com/docs/en/about-claude/pricing
    priceInPerMTok: 2,
    priceOutPerMTok: 10,
    usdToIdr: 16500, // kurs perkiraan, ubah sesuai kurs hari ini
    accessCode: '' // isi lewat env NUXT_ACCESS_CODE; kosong = tanpa kode
  },
  app: {
    head: {
      title: 'Daftar Belanja',
      htmlAttrs: { lang: 'id' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#1f3a2b' }
      ],
      link: [{ rel: 'manifest', href: '/manifest.webmanifest' }]
    }
  }
})
