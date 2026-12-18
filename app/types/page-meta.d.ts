export {}

declare module '#app' {
  interface PageMeta {
    /**
     * 這頁可以放廣告（app.vue 載入 Adsterra Social Bar，頁面裡的 AdBanner、AdNative 才會出現）。預設不放，要在頁面裡寫 definePageMeta({ ads: true }) 才會開
     * 沒有原創內容的頁面（隱私權政策、關於、錯誤頁、提示畫面…）不放廣告
     */
    ads?: boolean
  }
}
