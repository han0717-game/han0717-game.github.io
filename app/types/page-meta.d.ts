export {}

declare module '#app' {
  interface PageMeta {
    /**
     * 這頁可以放 Google 廣告（app.vue 的 AdBar）。預設不放，要在頁面裡寫 definePageMeta({ ads: true }) 才會開
     * AdSense 規定：沒有原創內容的頁面（隱私權政策、關於、錯誤頁、提示畫面…）不能放廣告
     */
    ads?: boolean
  }
}
