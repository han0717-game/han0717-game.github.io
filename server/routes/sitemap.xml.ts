import rawData from '../../app/data/games.json'
import { toPublicGameData } from '../../app/data/publicGameData'
import type { GameData } from '../../app/types/game'

/**
 * /sitemap.xml：給 Google 等搜尋引擎（和 AdSense 審查）的網址清單
 * `npm run generate` 時預先產生成靜態檔（nuxt.config.ts 的 nitro.prerender），依 games.json 自動列出攻略頁與遊戲
 * 新增頁面時記得加進下面的 PAGES
 */
const SITE_URL = 'https://han0717-game.github.io'
const PAGES = ['/', '/about/', '/privacy/']

const escapeXml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

export default defineEventHandler((event) => {
  // 隱藏的遊戲不列、即將推出的不列遊戲網址（server 不經過 nuxt.config.ts 的 vite 外掛，要自己處理）
  const { games } = toPublicGameData(rawData as GameData)
  const live = games.filter((g) => g.status === 'live')

  const urls = [
    ...PAGES.map((p) => SITE_URL + p),
    // 即將推出的攻略頁只有「敬請期待！」，沒有內容不列
    ...live.filter((g) => g.guide).map((g) => `${SITE_URL}/games/${g.id}/`),
    // 遊戲本體（同網域的 /trueHobo/1/ 等）
    ...live.filter((g) => g.url.startsWith(SITE_URL)).map((g) => g.url),
  ]

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${escapeXml(u)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')
})
