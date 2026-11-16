<script setup lang="ts">
const { games } = useGames()
const liveCount = games.filter((g) => g.status === 'live').length

/** 廣告被擋時，整個網站內容鎖起來（點不到、Tab 不到、螢幕閱讀器也讀不到），只剩 AdBlockWall */
const siteLocked = useSiteLocked()

// ---------- Google 廣告 ----------
// AdSense 規定：沒有原創內容的畫面（隱私權政策、錯誤頁、「請關閉廣告阻擋器」這類提示畫面…）不能放廣告
// 所以預設不放，只有頁面寫了 definePageMeta({ ads: true }) 才放（目前是大廳首頁和遊戲攻略頁）
const route = useRoute()
const adsAllowed = computed(() => route.meta.ads === true && !siteLocked.value)

// 廣告程式也只在進到可以放廣告的頁面時才載入：直接打開隱私權政策等頁面完全不會載入
// 載入過就一直留著，不跟著換頁拿掉（拿掉再加回去，瀏覽器會重新執行一次，AdSense 會出錯）
// 放在 app.vue 而不是 nuxt.config.ts：404 等錯誤頁不經過 app.vue，也不會載入
const { adsense } = useAppConfig()
const adScriptLoaded = ref(route.meta.ads === true)
watch(
  () => route.meta.ads,
  (ads) => {
    if (ads === true) adScriptLoaded.value = true
  },
)
useHead({
  script: computed(() =>
    adScriptLoaded.value
      ? [
          {
            // 不要加 key：Nuxt 會因此多加 data-hid 屬性，AdSense 會報「head tag doesn't support data-hid attribute」
            src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsense.client}`,
            async: true,
            crossorigin: 'anonymous' as const,
          },
        ]
      : [],
  ),
})
</script>

<template>
  <div class="app" :inert="siteLocked" :aria-hidden="siteLocked || undefined">
    <AppHeader :live-count="liveCount" :total-count="games.length" />
    <NuxtPage />
    <AppFooter />
    <AdBar v-if="adsAllowed" />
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
