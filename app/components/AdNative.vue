<script setup lang="ts">
/**
 * Adsterra 原生廣告 Native Banner（設定在 app.config.ts 的 adsterra.nativeBanner）
 * - 只在可以放廣告的頁面出現（composables/useAds.ts）
 * - 廣告程式會把廣告放進 id="container-{key}" 的區塊，所以一頁只能放一個
 * - 每次出現都重新放一次廣告程式（在站內換頁時，舊頁面的廣告區塊會跟著頁面一起拿掉）
 * - 「廣告」標籤等廣告真的放進來才顯示；廣告程式載入失敗（被廣告阻擋器擋掉）時整塊拿掉
 */
const { adsterra } = useAppConfig()
const { key, src } = adsterra.nativeBanner

const allowed = useAdsAllowed()
const failed = ref(false)
const box = useTemplateRef<HTMLElement>('box')

watch(box, (el) => {
  if (!el) return
  const script = createAdScript(src, () => (failed.value = true))
  script.setAttribute('fetchpriority', 'high')
  el.appendChild(script)
})
</script>

<template>
  <aside v-if="allowed && !failed" ref="box" class="ad-native" aria-label="廣告">
    <span class="ad-native__label" aria-hidden="true">廣告</span>
    <div :id="`container-${key}`" class="ad-native__body" />
  </aside>
</template>

<style scoped lang="scss">
.ad-native {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__label {
    display: none;
    align-self: center;
    font-size: 11px;
    letter-spacing: 0.1em;
    color: $c-text-dim;
  }

  &:has(.ad-native__body > *) &__label {
    display: block;
  }
}
</style>
