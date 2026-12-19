# Han Game 遊戲大廳

Nuxt 4 + Vue 3 + TypeScript + SCSS，靜態產生（SSG）後部署到 GitHub Pages：<https://han0717-game.github.io/>

## 開發

```bash
npm install
npm run dev        # http://localhost:3000
npm run generate   # 產生靜態網站到 .output/public
npm run typecheck  # TypeScript 型別檢查
```

## 新增 / 修改遊戲

只要改 [`app/data/games.json`](app/data/games.json)，欄位說明見 [`app/types/game.ts`](app/types/game.ts)。

| 欄位 | 說明 |
| --- | --- |
| `id` | 流水號（`"1"`、`"2"`…，新遊戲接著往下編，不能重複）。不要用遊戲名稱，id 會出現在網址上（`/?{id}`、`/games/{id}/`），用名稱的話容易被猜到遊戲放在哪個資料夾 |
| `order` | 列表排序（`1`、`2`…，數字越小排越前面；可省略，沒填的排在後面並以 `live` 優先、維持 JSON 順序）。調整順序改這個就好，不用搬動 JSON 也不用改 `id` |
| `title` / `subtitle` / `titleEn` | 主標題 / 副標題 / 英文名稱 |
| `description` | 簡介 |
| `url` | 遊戲網址（`coming-soon`、`hidden` 可以先填好，網站上不會出現） |
| `cover` | 封面圖，建議直式 4:5（1080x1350）；留空會用 `accent` 自動產生封面。`coming-soon` 的封面要放 `public/covers/`（見下方） |
| `category` | 分類，對應 `categories[].id` |
| `tags` | 小標籤 |
| `platforms` | `mobile`、`desktop` |
| `status` | `live`（可玩）、`coming-soon`（即將推出：封面蓋印章，可以看介紹但不能玩）、`hidden`（隱藏：網站上完全不顯示） |
| `badge` | `new`、`hot`、`update`（可省略） |
| `pinned` | 置頂：`true` 會放在最上方主打區（只顯示一款，取第一個置頂的；`coming-soon` 也可以，主打區會蓋印章、不能玩；都沒設定就用第一款 `live` 的） |
| `accent` | 遊戲代表色，例如 `#f6c27a` |
| `releasedAt` | 上架日期 `YYYY-MM-DD`（可省略） |
| `guide` | 玩法與攻略頁 `/games/{id}/` 的內容：`intro`（開場段落）、`sections`（標題 + 文字 / 條列 / 表格）、`faq`。有填才會產生攻略頁（`coming-soon` 一律有攻略頁、只顯示「敬請期待！」；可以先寫好，改成 `live` 才會出現內容） |

### 隱藏 / 即將推出

- 打包時（[`app/data/publicGameData.ts`](app/data/publicGameData.ts)）`hidden` 的遊戲整筆拿掉、`coming-soon` 的 `url` 清空、`guide` 內容清空（攻略頁只顯示「敬請期待！」，避免還沒上線玩法就被抄；這頁不放廣告、不給搜尋引擎收錄），所以網頁原始碼、JS、sitemap 裡都找不到。
- `coming-soon` 的封面**不能放在遊戲自己的資料夾**（例如 `/newGame/pic.jpg`，看封面網址就知道遊戲在 `/newGame/`）。要放在這個 repo 的 `public/covers/`，檔名用 id（例如 `public/covers/8.jpg`），`cover` 填 `"/covers/8.jpg"`；放錯的話 build 會直接失敗、不會部署。
- 這只管得到網站本身：**這個 repo 如果是公開的，`games.json` 在 GitHub 上誰都看得到**，遊戲本身的 repo 公開的話也一樣。不想被看到的網址，上線前先不要填。

**每款新遊戲都要寫 `guide`**：攻略頁是網站上主要的原創文字內容，搜尋引擎收錄、廣告能放的也是這些頁面。只有一張卡片、一句介紹的遊戲，對 Google 來說是「缺乏價值的內容」。

## 廣告（Adsterra）規則

- 廣告用 [Adsterra](https://adsterra.com/)，三種廣告的 key、程式網址在 [`app/app.config.ts`](app/app.config.ts) 的 `adsterra`（都是後台「GET CODE」給的值）：
  - **Social Bar**：浮在畫面角落，由 `app.vue` 載入，只載入一次（訪客第一次進到可以放廣告的頁面時），之後在站內換頁不會拿掉。
  - **468x60 橫幅**：`<AdBanner />`，一頁只能放一個（目前：大廳在主打遊戲下面、攻略頁在開場段落後面）。手機螢幕比 468px 窄時會整個等比例縮小。**手機版固定在畫面底部**（只有一條橫幅高，右上角有 × 可以收起來），頁面底下會留一樣高的空白，捲到底時頁尾不會被蓋住；頁面給它的間距要寫在電腦版（`@include up(md)`）裡。
  - **Native Banner**：`<AdNative />`，電腦固定在畫面底部（滿版寬、高 `15dvh`）；手機不浮動（好幾則大圖，浮動會蓋住大半個畫面），排在頁面內容和頁尾之間。有 × 可以收起來，換頁後再出現。放在 `app.vue`，全站只能有一個（廣告程式找的是固定的 `container-{key}` 區塊）。廣告裡要顯示幾則、怎麼排，在 Adsterra 後台設定。
- **不要把 Adsterra 的廣告程式放進 iframe**：Adsterra 發布商條款 4.7 禁止（要先取得書面同意），框住廣告的點擊目的地頁面也屬於條款 6 的灌量行為，會被停權、扣款。
- 廣告預設**不放**，頁面要寫 `definePageMeta({ ads: true })`，Social Bar 才會載入、`AdBanner` / `AdNative` 才會出現（目前：大廳首頁、遊戲攻略頁）。沒有原創內容的頁面（隱私權政策、關於、錯誤頁）不要開。
- 廣告程式被擋（載入失敗）時，`AdBanner` / `AdNative` 整塊拿掉，不留空白。
- 遊戲本體（`/trueHobo/1/` 等）整個畫在 canvas 上，沒有文字內容，**不要放廣告**。
- 「請關閉廣告阻擋器」鎖定畫面由 `app/app.config.ts` 的 `adsterra.adBlockWall` 控制，目前**開啟**：
  - 偵測方式：Social Bar 的網址連不上，或看起來像廣告的小區塊被藏起來，任一種就鎖（[`AdBlockWall.vue`](app/components/AdBlockWall.vue)）。**Adsterra 換了 Social Bar 網址時一定要更新 `app.config.ts`**，舊網址失效（連不上）會讓所有人都被鎖住。
  - 搜尋引擎爬蟲不偵測，不然搜尋結果只會收錄到鎖定畫面。
  - 鎖住時網站內容整個拿掉，在 F12 刪掉鎖定畫面也看不到內容；停用 JavaScript 時用 `<noscript>` 把內容藏起來（`app.vue`）。隱私權政策頁永遠不鎖。
  - 只是讓一般人繞不過去，擋不了會寫程式的人（例如用擋廣告規則擋掉本站的 JS、改瀏覽器裡的程式），遊戲本體的網址（`/trueHobo/1/` 等）直接開也不受影響。
- `/sitemap.xml` 在 `npm run generate` 時依 `games.json` 自動產生；新增其他頁面時，記得加進 `server/routes/sitemap.xml.ts` 的 `PAGES`。
- `public/google8f7089ee30b132b0.html` 是 Google Search Console 的網站擁有權驗證檔，**不能刪**，刪了就會失去驗證。

## 遊戲介紹視窗

網址 `https://han0717-game.github.io/?{id}` 會打開該遊戲的介紹視窗，例如 `https://han0717-game.github.io/?1`。
點大廳裡的遊戲卡片也會打開同一個視窗，網址會跟著變，可以直接複製分享；視窗裡的「開始遊戲」另開新分頁。

## 分享預覽（LINE、FB 貼網址時的卡片）

- 標題、簡介、圖片設定在 [`nuxt.config.ts`](nuxt.config.ts) 最上面的「分享預覽」：簡介會自動帶入主打遊戲，換主打遊戲不用改。
- 分享圖是 `public/og-image.jpg`（1200x630），**圖上有寫主打遊戲，換主打遊戲時要重做這張圖**。
- LINE、FB 會快取預覽，改了之後舊的連結可能還是顯示舊卡片：FB 到 [Sharing Debugger](https://developers.facebook.com/tools/debug/) 按「重新抓取」，LINE 用 [Page Poker](https://poker.line.naver.jp/) 清除快取。

## 部署

push 到 `main` 會自動執行 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 部署。

第一次使用前：GitHub repo → **Settings → Pages → Build and deployment → Source** 選 **GitHub Actions**。
