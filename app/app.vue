<script setup lang="ts">
const { games } = useGames()
const liveCount = games.filter((g) => g.status === 'live').length

/**
 * 廣告被擋時，網站內容整個拿掉（不只是蓋住），只剩 AdBlockWall
 * 在 F12 開發者工具把 AdBlockWall 刪掉，後面也是空的，看不到內容
 */
const siteLocked = useSiteLocked()
const { adsterra } = useAppConfig()

// ---------- 關掉 JavaScript 時 ----------
// 在 F12 開發者工具停用 JavaScript 的話，AdBlockWall 不會檢查，預先產生的網頁內容會直接顯示：
// 這時用 <noscript> 把網站內容藏起來，只顯示「請開啟 JavaScript」（隱私權政策頁除外）
// <noscript> 只在 JavaScript 關掉時有作用：一般訪客、會執行 JavaScript 的 Google 爬蟲都不受影響
const route = useRoute()
const NOSCRIPT_STYLE =
  '<style>.app{display:none!important}.noscript-note{margin:0;padding:96px 24px;text-align:center;font-size:16px;line-height:1.8;color:#a0a6b2}.noscript-note a{color:#f5b544}</style>'
const NOSCRIPT_NOTE =
  '<p class="noscript-note">請開啟瀏覽器的 JavaScript 才能瀏覽本站。<br><a href="/privacy/">隱私權政策</a></p>'
useHead(() =>
  adsterra.adBlockWall && !isUnlockedPath(route.path)
    ? {
        noscript: [
          { innerHTML: NOSCRIPT_STYLE },
          { innerHTML: NOSCRIPT_NOTE, tagPosition: 'bodyOpen' },
        ],
      }
    : {},
)

// ---------- 廣告（Adsterra） ----------
// 沒有原創內容的畫面（隱私權政策、錯誤頁、「請關閉廣告阻擋器」這類提示畫面…）不放廣告
// 所以預設不放，只有頁面寫了 definePageMeta({ ads: true }) 才放（目前是大廳首頁和遊戲攻略頁）
// 橫幅（AdBanner）是放在頁面裡的元件（手機版固定在畫面底部）；原生廣告（AdNative）電腦固定在畫面底部、手機排在頁尾上面，放在下面的 <template>；
// Social Bar 浮在畫面角落、由廣告程式自己決定位置，在這裡載入
const adsAllowed = useAdsAllowed()

// Social Bar 只在進到可以放廣告的頁面時才載入：直接打開隱私權政策等頁面完全不會載入
// 載入過就一直留著，換頁不拿掉（之後在站內換到隱私權政策等頁面，Social Bar 還是會在）
// 等網站在瀏覽器裡接手畫面（hydration）之後才載入，不拖慢第一次顯示
// 放在 app.vue 而不是 nuxt.config.ts：404 等錯誤頁不經過 app.vue，也不會載入
let socialBarLoaded = false
function loadSocialBar() {
  if (import.meta.server || socialBarLoaded || !adsAllowed.value) return
  socialBarLoaded = true
  document.body.appendChild(createAdScript(adsterra.socialBar.src))
}
onNuxtReady(loadSocialBar)
watch(adsAllowed, loadSocialBar)
</script>

<template>
  <div v-if="!siteLocked" class="app">
    <AppHeader :live-count="liveCount" :total-count="games.length" />
    <NuxtPage />
    <!-- 原生廣告：電腦固定在畫面底部，手機排在內容和頁尾之間；全站共用一個（只在可以放廣告的頁面出現） -->
    <AdNative />
    <AppFooter />
  </div>
  <AdBlockWall />
</template>

<style lang="scss">
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;

  > main {
    flex: 1;
  }

  // 手機：橫幅廣告固定在畫面底部，頁面底下留一塊跟廣告一樣高的空白（高度由 AdBanner 設定），捲到底時頁尾不會被蓋住
  @include down(md) {
    padding-bottom: var(--ad-banner-h, 0px);
  }
}
</style>
