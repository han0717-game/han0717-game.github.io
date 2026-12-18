<script setup lang="ts">
/**
 * Adsterra 原生廣告 Native Banner（設定在 app.config.ts 的 adsterra.nativeBanner）
 * - 電腦：浮在畫面左下角，捲動時跟著畫面
 * - 手機：不浮動，排在頁面內容和頁尾之間（廣告有好幾則大圖，浮動會蓋住大半個畫面；手機固定在畫面底部的是 AdBanner）
 * - 放在 app.vue，全站共用一個
 * - 只在可以放廣告的頁面出現（composables/useAds.ts）
 * - 廣告程式會把廣告放進 id="container-{key}" 的區塊，所以全站只能放一個
 * - 廣告真的放進來之前整塊看不到（不會出現只有 × 的空框）；廣告程式載入失敗（被廣告阻擋器擋掉）時整塊拿掉
 * - 訪客按 × 收起來，換頁或重新整理後再出現（重新出現時會重新載入一次廣告）
 * - 廣告裡要顯示幾則、怎麼排，在 Adsterra 後台的 Native Banner 設定；這裡只管外框的位置和寬度
 */
const { adsterra } = useAppConfig()
const { key, src } = adsterra.nativeBanner

const allowed = useAdsAllowed()
const failed = ref(false)
const closed = ref(false)
const box = useTemplateRef<HTMLElement>('box')

const route = useRoute()
watch(
  () => route.path,
  () => (closed.value = false),
)

watch(box, (el) => {
  if (!el) return
  const script = createAdScript(src, () => (failed.value = true))
  script.setAttribute('fetchpriority', 'high')
  el.appendChild(script)
})
</script>

<template>
  <aside v-if="allowed && !failed && !closed" ref="box" class="ad-native" aria-label="廣告">
    <div class="ad-native__bar">
      <span class="ad-native__label" aria-hidden="true">廣告</span>
      <button type="button" class="ad-native__close" aria-label="關閉廣告" @click="closed = true">
        <AppIcon name="close" :size="14" />
      </button>
    </div>
    <div :id="`container-${key}`" class="ad-native__body" />
  </aside>
</template>

<style scoped lang="scss">
.ad-native {
  position: fixed;
  left: 16px;
  bottom: calc(16px + env(safe-area-inset-bottom));
  z-index: 900; // 在頂欄、頁面內容上面；遊戲介紹視窗、載入畫面、鎖定畫面（1000）都會蓋過它
  width: 300px;
  padding: 6px 8px 8px;
  border: 1px solid $c-border-strong;
  border-radius: $radius-md;
  background: $c-surface-1;
  box-shadow: 0 20px 50px -12px rgba(0, 0, 0, 0.85);
  // 廣告還沒放進來前看不到也點不到（用 visibility 不用 display:none：廣告程式才量得到寬度、排得出版面）
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.3s;

  &:has(.ad-native__body > *) {
    visibility: visible;
    opacity: 1;
  }

  // 手機：不浮動，跟著頁面排在內容和頁尾之間（app.vue 裡放在 AppFooter 前面），左右留跟內容一樣的邊距
  @include down(md) {
    position: static;
    width: auto;
    margin: 48px $gutter 0;
    box-shadow: none;

    // 廣告還沒放進來（或沒有廣告可放）時收成 0 高度，不在頁面上留一塊空白；寬度照樣有，廣告程式排得出版面
    &:not(:has(.ad-native__body > *)) {
      height: 0;
      margin-top: 0;
      padding-block: 0;
      border-width: 0;
      overflow: hidden;
    }
  }

  &__bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 4px;
  }

  &__label {
    font-size: 11px;
    letter-spacing: 0.1em;
    color: $c-text-dim;
  }

  &__close {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    margin-right: -4px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: $c-text-muted;
    transition:
      color 0.2s,
      background-color 0.2s;
    @include focus-ring;

    @include hover {
      color: $c-text;
      background: $c-surface-3;
    }
  }
}
</style>
