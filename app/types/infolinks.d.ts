export {}

declare global {
  interface Window {
    /** Infolinks 廣告程式（infolinks_main.js）載入時讀取的發布商 ID、網站 ID：由 app.vue 在載入前設定 */
    infolinks_pid?: number
    infolinks_wsid?: number
  }
}
