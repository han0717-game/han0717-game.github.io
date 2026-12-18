<script setup lang="ts">
/**
 * Adsterra 468x60 橫幅廣告（設定在 app.config.ts 的 adsterra.banner）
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
const scale = ref(1)
const slot = useTemplateRef<HTMLDivElement>('slot')

let observer: ResizeObserver | undefined

watch(slot, (el) => {
  observer?.disconnect()
  if (!el?.parentElement) return

  observer = new ResizeObserver(([entry]) => {
    if (entry) scale.value = Math.min(1, entry.contentRect.width / width)
  })
  observer.observe(el.parentElement)

  window.atOptions = { key, format: 'iframe', width, height, params: {} }
  el.appendChild(createAdScript(src, () => (failed.value = true)))
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <aside v-if="allowed && !failed" class="ad-banner" aria-label="廣告">
    <span class="ad-banner__label" aria-hidden="true">廣告</span>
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

  &__label {
    font-size: 11px;
    letter-spacing: 0.1em;
    color: $c-text-dim;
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
