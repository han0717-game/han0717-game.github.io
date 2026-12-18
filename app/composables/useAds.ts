/**
 * 這個畫面可以放廣告：頁面寫了 definePageMeta({ ads: true })（見 types/page-meta.d.ts），而且網站沒有因為廣告被擋而鎖住
 */
export const useAdsAllowed = () => {
  const route = useRoute()
  const locked = useSiteLocked()
  return computed(() => route.meta.ads === true && !locked.value)
}

/**
 * 建立一個載入 Adsterra 廣告程式的 <script>（只能在瀏覽器裡用）
 * 後台給的程式碼都有 data-cfasync="false"，照著加；onError：廣告程式載入失敗（通常是被廣告阻擋器擋掉）
 */
export function createAdScript(src: string, onError?: () => void) {
  const script = document.createElement('script')
  script.src = src
  script.async = true
  script.setAttribute('data-cfasync', 'false')
  if (onError) script.addEventListener('error', onError)
  return script
}
