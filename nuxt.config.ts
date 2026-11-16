// https://nuxt.com/docs/api/configuration/nuxt-config
import gamesData from './app/data/games.json'

const SITE_URL = 'https://han0717-game.github.io/'
const SITE_NAME = 'Han Game'

// ---------- 分享預覽（貼網址到 LINE、FB、Messenger 時出現的卡片） ----------
// 主打遊戲：跟大廳主打區同一款（第一個置頂且可以玩的；都沒置頂就用第一款可以玩的），換主打時簡介會自動跟著換
const featured =
  gamesData.games.find((g) => g.pinned && g.status === 'live') ?? gamesData.games.find((g) => g.status === 'live')
const featuredTitle = featured ? [featured.title, featured.subtitle].filter(Boolean).join('：') : ''

const SHARE_TITLE = 'Han Game 遊戲大廳｜免下載的原創網頁小遊戲'
const SITE_DESC =
  '手機、電腦打開瀏覽器就能玩，不用下載、不用註冊，一局只要一分鐘。' +
  (featured ? `最新上線《${featuredTitle}》${featured.description}` : '')
// 分享圖 1200x630（public/og-image.jpg）：圖上有寫主打遊戲，換主打遊戲時要重做這張圖
const SHARE_IMAGE = `${SITE_URL}og-image.jpg`

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },

  // GitHub Pages 是靜態主機：用 `npm run generate` 預先產生所有頁面（SSG）
  ssr: true,

  css: ['~/assets/scss/main.scss'],

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // 每個 <style lang="scss"> 自動帶入變數與 mixin，不用自己 @use
          additionalData: '@use "~/assets/scss/abstracts" as *;\n',
        },
      },
    },
  },

  app: {
    // han0717-game.github.io 是使用者網站，根目錄就是 /
    baseURL: '/',
    head: {
      htmlAttrs: { lang: 'zh-TW' },
      title: SITE_NAME,
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: SITE_DESC },
        { name: 'theme-color', content: '#08090c' },
        { name: 'color-scheme', content: 'dark' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: SITE_NAME },
        { property: 'og:url', content: SITE_URL },
        { property: 'og:title', content: SHARE_TITLE },
        { property: 'og:description', content: SITE_DESC },
        // 攻略頁會換成該遊戲的封面（pages/games/[id].vue）
        { property: 'og:image', content: SHARE_IMAGE },
        { name: 'twitter:card', content: 'summary_large_image' },
        { property: 'og:locale', content: 'zh_TW' },
        // AdSense 網站驗證（沿用原本 index.html 的設定，Google 只認 head 裡的）
        { name: 'google-adsense-account', content: 'ca-pub-9815906908978353' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=Oswald:wght@500;700&display=swap',
        },
      ],
      // AdSense 廣告程式不放這裡（這裡的設定連 404 錯誤頁也會帶到，錯誤頁放廣告違反 AdSense 政策），改由 app.vue 載入
    },
  },

  // 預先產生的頁面：首頁連得到的頁面會自動找到，這裡再明確列出 sitemap 與每款遊戲的攻略頁（沒放在主打區的遊戲首頁不會直接連到）
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/sitemap.xml', ...gamesData.games.filter((g) => 'guide' in g).map((g) => `/games/${g.id}/`)],
    },
  },

  typescript: {
    strict: true,
  },
})
