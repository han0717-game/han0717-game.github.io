import type { Game, GameData } from '../types/game'

/**
 * 依 order 排序遊戲（數字越小排越前面）
 * 沒填 order（或數字相同）時，可以玩的（live）排前面，其餘維持 games.json 裡的順序
 */
export function sortGames(games: readonly Game[]): Game[] {
  return [...games].sort((a, b) => {
    const oa = a.order ?? Number.POSITIVE_INFINITY
    const ob = b.order ?? Number.POSITIVE_INFINITY
    if (oa !== ob) return oa - ob
    return Number(b.status === 'live') - Number(a.status === 'live')
  })
}

/**
 * games.json 裡「可以給玩家看到」的部分
 * - hidden：整筆拿掉
 * - coming-soon：網址清空、攻略內容清空（還沒上線就公開玩法，等於給別人照著做）
 *   一律給一份空的攻略（有沒有寫 guide 都一樣）：攻略頁和連結照常出現，頁面只顯示「敬請期待！」（app/pages/games/[id].vue）
 *
 * 網站上所有用到遊戲資料的地方都只拿得到這份：
 * - 大廳、攻略頁（app/）：nuxt.config.ts 的 vite 外掛在打包時把 games.json 換成這份，打包出來的 JS 裡沒有被拿掉的資料
 * - sitemap（server/routes/sitemap.xml.ts）、預先產生的頁面清單與分享預覽（nuxt.config.ts）：直接呼叫這個函式
 */
export function toPublicGameData(data: GameData): GameData {
  return {
    categories: data.categories,
    games: sortGames(data.games.filter((g) => g.status !== 'hidden'))
      // games.json 本身不動，只有給瀏覽器的這份換成空攻略：JS 裡找不到攻略內容，攻略頁和連結照常產生
      .map((g) => (g.status === 'live' ? g : { ...g, url: '', guide: { intro: [], sections: [] } })),
  }
}

/**
 * 找出網址會從封面外洩的 coming-soon 遊戲
 * 例如網址 https://han0717-game.github.io/newGame/、封面 https://han0717-game.github.io/newGame/pic.jpg：
 * 網址清空了，但封面網址一看就知道遊戲放在 /newGame/
 */
export function findCoverLeaks(data: GameData): string[] {
  // 相對路徑（/newGame/pic.jpg）也換成完整網址再比
  const SITE = 'https://han0717-game.github.io/'
  return data.games
    .filter((g) => g.status === 'coming-soon' && g.url && g.cover)
    .filter((g) => {
      const url = new URL(g.url, SITE)
      const cover = new URL(g.cover!, SITE)
      // 遊戲資料夾：去掉結尾的 index.html 和斜線，例如 https://han0717-game.github.io/newGame
      const dir = url.origin + url.pathname.replace(/\/[^/]+\.html?$/i, '').replace(/\/+$/, '')
      const coverPath = cover.origin + cover.pathname
      return coverPath === dir || coverPath.startsWith(`${dir}/`)
    })
    .map((g) => g.id)
}
