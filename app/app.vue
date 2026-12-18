<script setup lang="ts">
const { games } = useGames()
const liveCount = games.filter((g) => g.status === 'live').length

/** 廣告被擋時，整個網站內容鎖起來（點不到、Tab 不到、螢幕閱讀器也讀不到），只剩 AdBlockWall */
const siteLocked = useSiteLocked()

// ---------- 廣告（Adsterra） ----------
// 沒有原創內容的畫面（隱私權政策、錯誤頁、「請關閉廣告阻擋器」這類提示畫面…）不放廣告
// 所以預設不放，只有頁面寫了 definePageMeta({ ads: true }) 才放（目前是大廳首頁和遊戲攻略頁）
// 橫幅（AdBanner）、原生廣告（AdNative）是放在頁面裡的元件；Social Bar 浮在畫面角落、不佔版面，在這裡載入
const adsAllowed = useAdsAllowed()

// Social Bar 只在進到可以放廣告的頁面時才載入：直接打開隱私權政策等頁面完全不會載入
// 載入過就一直留著，換頁不拿掉（之後在站內換到隱私權政策等頁面，Social Bar 還是會在）
// 等網站在瀏覽器裡接手畫面（hydration）之後才載入，不拖慢第一次顯示
// 放在 app.vue 而不是 nuxt.config.ts：404 等錯誤頁不經過 app.vue，也不會載入
const { adsterra } = useAppConfig()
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
  <div class="app" :inert="siteLocked" :aria-hidden="siteLocked || undefined">
    <AppHeader :live-count="liveCount" :total-count="games.length" />
    <NuxtPage />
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
}
</style>
