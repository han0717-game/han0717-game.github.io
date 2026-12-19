/** 遊戲分類（對應 games.json 的 categories） */
export interface GameCategory {
  /** 分類代號，games[].category 填這個 */
  id: string
  /** 顯示名稱 */
  name: string
}

/**
 * live：可以玩
 * coming-soon：即將推出（卡片上蓋「即將推出」印章，可以看介紹但不能玩；網址不會出現在網站上）
 * hidden：隱藏（網站上完全不顯示，打包出來的檔案裡也找不到這款遊戲）
 * 非 live 的遊戲在打包時就會被處理掉，見 data/publicGameData.ts
 */
export type GameStatus = 'live' | 'coming-soon' | 'hidden'

/** 卡片角落的標籤 */
export type GameBadge = 'new' | 'hot' | 'update'

/** 支援的裝置 */
export type GamePlatform = 'mobile' | 'desktop'

export interface Game {
  /**
   * 流水號（"1"、"2"…，新遊戲接著往下編，不能重複）
   * 不要用遊戲名稱：id 會出現在網址上（/?{id}、/games/{id}/），用名稱容易被猜到遊戲放在哪個資料夾
   */
  id: string
  /**
   * 顯示排序（1、2…，數字越小排越前面）
   * 沒填（或數字相同）時，可以玩的（live）排前面，其餘維持 games.json 裡的順序
   */
  order?: number
  /** 主標題 */
  title: string
  /** 副標題 */
  subtitle?: string
  /** 英文名稱 */
  titleEn?: string
  /** 簡介（一兩句話） */
  description: string
  /** 遊戲網址；coming-soon / hidden 可以先填好，網站上不會出現，改成 live 才會出現 */
  url: string
  /**
   * 封面圖（建議直式 4:5，例如 1080x1350）；留空會用 accent 色自動產生封面
   * coming-soon 的封面不能放在遊戲自己的資料夾（看封面網址就知道遊戲網址），要放 public/covers/{id}.jpg 再填 "/covers/{id}.jpg"
   */
  cover?: string
  /** 分類代號（對應 categories[].id） */
  category: string
  /** 小標籤 */
  tags: string[]
  /** 支援裝置 */
  platforms: GamePlatform[]
  status: GameStatus
  badge?: GameBadge
  /**
   * 置頂：放在大廳最上方的主打區（只會顯示一款：取第一個置頂的）
   * coming-soon 也可以置頂（主打區蓋印章、不能玩）；hidden 置頂沒有作用
   * 都沒有設定時，自動用列表裡第一款可以玩的遊戲
   */
  pinned?: boolean
  /** 遊戲代表色（卡片光暈、沒有封面時的底色），例如 "#f6c27a" */
  accent: string
  /** 上架日期 YYYY-MM-DD */
  releasedAt?: string
  /**
   * 玩法與攻略頁（/games/{id}/）的內容。有填才會產生攻略頁，大廳也會出現「玩法攻略」連結
   * coming-soon 一律有攻略頁、只顯示「敬請期待！」；可以先寫好，改成 live 才會出現內容
   * 只有有原創內容的頁面才放廣告，每款遊戲都盡量寫一份
   */
  guide?: GameGuide
}

/** 攻略頁裡的一個段落：標題底下可以放文字、條列、表格（都可省略，依序顯示） */
export interface GameGuideSection {
  /** 段落標題 */
  heading: string
  /** 文字，每個元素是一段 */
  paragraphs?: string[]
  /** 條列項目 */
  list?: string[]
  /** list 是步驟（顯示 1. 2. 3.）還是一般條列 */
  ordered?: boolean
  /** 表格：head 是欄位名稱，rows 每列的格數要跟 head 一樣 */
  table?: { head: string[]; rows: string[][] }
}

/** 攻略頁的內容 */
export interface GameGuide {
  /** 頁面上方的開場介紹，每個元素是一段 */
  intro: string[]
  sections: GameGuideSection[]
  /** 常見問題 */
  faq?: { q: string; a: string }[]
}

/** games.json 的整體格式 */
export interface GameData {
  categories: GameCategory[]
  games: Game[]
}
