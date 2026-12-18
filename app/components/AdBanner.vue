<script setup lang="ts">
/**
 * Adsterra 468x60 橫幅廣告（設定在 app.config.ts 的 adsterra.banner）
 * - 電腦：放在頁面裡，位置由頁面決定
 * - 手機：固定在畫面底部，只有一條橫幅高，不擋內容；右上角有 × 可以收起來，換頁後再出現
 *   - 頁面底下會留一塊跟廣告一樣高的空白（高度記在 --ad-banner-h，app.vue 用），捲到底時頁尾不會被蓋住
 *   - 頁面給這個元件的間距、寬度要寫在電腦版（@include up(md)）裡，不然會套到手機版固定在底部的廣告上
 * - 只在可以放廣告的頁面出現（composables/useAds.ts）
 * - 廣告程式讀 window.atOptions 決定放哪個廣告，並把廣告放在程式所在的位置，所以每次出現都重新放一次程式
 *   （一頁只放一個，兩個同時載入會搶同一個 atOptions）
 * - 螢幕比 468px 窄（手機）時，整個廣告等比例縮小，不會撐破版面
 * - 廣告程式載入失敗（被廣告阻擋器擋掉）時整塊拿掉，不留空白
 */
const { adsterra } = useAppConfig()
const { key, src, width, height } = adsterra.banner

const allowed = useAdsAllowed()
const failed = ref(false)
const closed = ref(false)
const scale = ref(1)
const box = useTemplateRef<HTMLElement>('box')
const slot = useTemplateRef<HTMLDivElement>('slot')

let scaleObserver: ResizeObserver | undefined
let sizeObserver: ResizeObserver | undefined

watch(slot, (el) => {
  scaleObserver?.disconnect()
  if (!el?.parentElement) return

  scaleObserver = new ResizeObserver(([entry]) => {
    if (entry) scale.value = Math.min(1, entry.contentRect.width / width)
  })
  scaleObserver.observe(el.parentElement)

  window.atOptions = { key, format: 'iframe', width, height, params: {} }
  el.appendChild(createAdScript(src, () => (failed.value = true)))
})

// 把廣告目前的高度記在 <html> 的 --ad-banner-h；收起來、拿掉時是 0
function reserveSpace(px: number) {
  document.documentElement.style.setProperty('--ad-banner-h', `${px}px`)
}

watch(box, (el) => {
  sizeObserver?.disconnect()
  if (!el) return reserveSpace(0)

  sizeObserver = new ResizeObserver(() => reserveSpace(el.offsetHeight))
  sizeObserver.observe(el)
})

onBeforeUnmount(() => {
  scaleObserver?.disconnect()
  sizeObserver?.disconnect()
  reserveSpace(0)
})
</script>

<template>
  <aside v-if="allowed && !failed && !closed" ref="box" class="ad-banner" aria-label="廣告">
    <div class="ad-banner__bar">
      <span class="ad-banner__label" aria-hidden="true">廣告</span>
      <button type="button" class="ad-banner__close" aria-label="關閉廣告" @click="closed = true">
        <AppIcon name="close" :size="14" />
      </button>
    </div>
    <div class="ad-banner__frame" :style="{ height: `${height * scale}px` }">
      <div
        ref="slot"
        class="ad-banner__slot"
        :style="{ width: `${width}px`, height: `${height}px`, transform: scale < 1 ? `scale(${scale})` : undefined }"
      />
    </div>
  </aside>
</template>

<style scoped lang="scss">
.ad-banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;

  // 手機：固定在畫面底部、左右滿版
  @include down(md) {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 900; // 跟原生廣告一樣：在頂欄、頁面內容上面；遊戲介紹視窗、載入畫面、鎖定畫面（1000）都會蓋過它
    padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
    border-top: 1px solid $c-border-strong;
    background: $c-surface-1;
    box-shadow: 0 -12px 30px -12px rgba(0, 0, 0, 0.85);
  }

  // 「廣告」字樣（電腦版在廣告上面置中）；手機版加上 ×，做成貼在廣告右上方的小標籤，不多佔一行高度
  &__bar {
    display: flex;
    align-items: center;
    gap: 2px;

    @include down(md) {
      position: absolute;
      right: 8px;
      bottom: 100%;
      padding: 0 0 0 10px;
      border: 1px solid $c-border-strong;
      border-bottom: 0;
      border-radius: $radius-sm $radius-sm 0 0;
      background: $c-surface-1;
    }
  }

  &__label {
    font-size: 11px;
    letter-spacing: 0.1em;
    color: $c-text-dim;
  }

  // × 只在手機版出現（電腦版廣告在頁面裡，不需要收起來）
  &__close {
    display: none;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: $c-text-muted;
    transition:
      color 0.2s,
      background-color 0.2s;
    @include focus-ring;

    @include down(md) {
      display: grid;
    }

    @include hover {
      color: $c-text;
      background: $c-surface-3;
    }
  }

  // 比廣告窄時，廣告從中間往兩邊超出，再縮小回框內；縮小前超出的部分先藏起來
  &__frame {
    display: flex;
    justify-content: center;
    width: 100%;
    overflow: hidden;
  }

  &__slot {
    flex: none;
    transform-origin: top center;
  }
}
</style>
