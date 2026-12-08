<script setup lang="ts">
const { games } = useGames()
const liveCount = games.filter((g) => g.status === 'live').length

/** 廣告被擋時，整個網站內容鎖起來（點不到、Tab 不到、螢幕閱讀器也讀不到），只剩 AdBlockWall */
const siteLocked = useSiteLocked()

// ---------- 廣告（Infolinks） ----------
// 沒有原創內容的畫面（隱私權政策、錯誤頁、「請關閉廣告阻擋器」這類提示畫面…）不放廣告
// 所以預設不放，只有頁面寫了 definePageMeta({ ads: true }) 才放（目前是大廳首頁和遊戲攻略頁）
const route = useRoute()
const adsAllowed = computed(() => route.meta.ads === true && !siteLocked.value)

// 廣告程式只在進到可以放廣告的頁面時才載入：直接打開隱私權政策等頁面完全不會載入
// 載入過就一直留著，換頁不拿掉
// 要等網站在瀏覽器裡接手畫面（hydration）之後才載入：Infolinks 會把頁面文字裡的關鍵字改成廣告連結，
// 太早改的話，網站接手時對不上原本的畫面，文字會重複或錯亂
// 放在 app.vue 而不是 nuxt.config.ts：404 等錯誤頁不經過 app.vue，也不會載入
const { infolinks } = useAppConfig()
let infolinksLoaded = false
function loadInfolinks() {
  if (import.meta.server || infolinksLoaded || !adsAllowed.value) return
  infolinksLoaded = true
  window.infolinks_pid = infolinks.pid
  window.infolinks_wsid = infolinks.wsid
  const script = document.createElement('script')
  script.src = infolinks.scriptUrl
  script.async = true
  document.body.appendChild(script)
}
onNuxtReady(loadInfolinks)
watch(adsAllowed, loadInfolinks)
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
