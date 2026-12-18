export {}

declare global {
  interface Window {
    /** Adsterra 橫幅廣告程式載入時讀取的設定（要放哪個廣告、尺寸）：由 components/AdBanner.vue 在載入前設定 */
    atOptions?: {
      key: string
      format: 'iframe'
      width: number
      height: number
      params: Record<string, unknown>
    }
  }
}
