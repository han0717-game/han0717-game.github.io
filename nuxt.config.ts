// https://nuxt.com/docs/api/configuration/nuxt-config
import rawGamesData from './app/data/games.json'
import { findCoverLeaks, toPublicGameData } from './app/data/publicGameData'
import type { GameData } from './app/types/game'

const SITE_URL = 'https://han0717-game.github.io/'
const SITE_NAME = 'Han Game'

// ---------- 遊戲資料：隱藏的拿掉、即將推出的清空網址（見 app/data/publicGameData.ts） ----------
const gamesData = toPublicGameData(rawGamesData as GameData)

// id 是手動編的流水號，重複的話卡片、介紹視窗、攻略頁會對到錯的遊戲：直接停止
const ids = rawGamesData.games.map((g) => g.id)
const duplicateIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))]
if (duplicateIds.length) {
  throw new Error(`games.json：id ${duplicateIds.join('、')} 重複了，每款遊戲的流水號要不一樣`)
}

// 即將推出的封面放在遊戲自己的資料夾，看封面網址就知道遊戲網址：直接停止，不讓它部署出去
const coverLeaks = findCoverLeaks(rawGamesData as GameData)
if (coverLeaks.length) {
  throw new Error(
    `games.json：${coverLeaks.join('、')} 是 coming-soon，但封面放在遊戲自己的資料夾，看封面網址就知道遊戲網址。` +
      '請把封面放到 public/covers/，cover 改成 "/covers/檔名.jpg"',
  )
}

// ---------- 分享預覽（貼網址到 LINE、FB、Messenger 時出現的卡片） ----------
// 主打遊戲：跟大廳主打區同一款（第一個置頂的，即將推出的也可以；都沒置頂就用第一款可以玩的），換主打時簡介會自動跟著換
const featured = gamesData.games.find((g) => g.pinned) ?? gamesData.games.find((g) => g.status === 'live')
const featuredTitle = featured ? [featured.title, featured.subtitle].filter(Boolean).join('：') : ''
const featuredLabel = featured?.status === 'live' ? '主打作品' : '即將推出'

const SHARE_TITLE = 'Han Game 遊戲大廳｜免下載的原創網頁小遊戲'
const SITE_DESC =
  '手機、電腦打開瀏覽器就能玩，不用下載、不用註冊。' +
  (featured ? `${featuredLabel}《${featuredTitle}》${featured.description}` : '')
// 分享圖 1200x630（public/og-image.jpg）：圖上有寫主打遊戲，換主打遊戲時要重做這張圖
const SHARE_IMAGE = `${SITE_URL}og-image.jpg`

// ---------- 直接開 /?{id} 時，一開頁面就先蓋上載入畫面 ----------
// 遊戲介紹視窗要等 JS 下載、執行完才打得開，手機上大廳會先出現一兩秒才突然跳出視窗
// 這段放在 <head>、HTML 一讀到就執行（不用等 JS）：網址參數對得到遊戲 id 就在 <html> 加上 is-modal-pending，
// 畫面一出現就是暗色背景 + 載入動畫（assets/scss/main.scss），視窗打開時再拿掉（components/GameModal.vue）
// id 清單跟大廳用的是同一份資料，判斷結果跟 pages/index.vue 的 selectedGame 一樣
const MODAL_PENDING_SCRIPT = `(function(){var ids=${JSON.stringify(gamesData.games.map((g) => g.id))};
if(location.pathname!=='/')return;
var keys=Array.from(new URLSearchParams(location.search).keys());
if(keys.some(function(k){return ids.indexOf(k)>-1}))document.documentElement.classList.add('is-modal-pending')})()`

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },

  // GitHub Pages 是靜態主機：用 `npm run generate` 預先產生所有頁面（SSG）
  ssr: true,

  css: ['~/assets/scss/main.scss'],

  vite: {
    plugins: [
      {
        // 網頁（app/）匯入 games.json 時，換成 toPublicGameData 處理過的版本
        // games.json 會整份打包進瀏覽器下載的 JS，不換的話隱藏遊戲和即將推出的網址在原始碼裡都看得到
        // enforce: 'pre'：在 Vite 把 JSON 轉成 JS 之前處理
        name: 'public-game-data',
        enforce: 'pre',
        transform(code, id) {
          if (!id.split('?')[0]!.endsWith('/app/data/games.json')) return
          return { code: JSON.stringify(toPublicGameData(JSON.parse(code) as GameData)), map: null }
        },
      },
    ],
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
      script: [{ innerHTML: MODAL_PENDING_SCRIPT }],
      // Infolinks 廣告程式不放這裡（這裡的設定連 404 錯誤頁也會帶到，錯誤頁沒有內容不該放廣告），改由 app.vue 載入
    },
  },

  // 預先產生的頁面：首頁連得到的頁面會自動找到，這裡再明確列出 sitemap 與每款遊戲的攻略頁（沒放在主打區的遊戲首頁不會直接連到）
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/sitemap.xml', ...gamesData.games.filter((g) => g.guide).map((g) => `/games/${g.id}/`)],
    },
  },

  typescript: {
    strict: true,
  },
})
