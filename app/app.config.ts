export default defineAppConfig({
  /** Adsterra 廣告：key、網址都是 Adsterra 後台「GET CODE」給的程式碼裡的值 */
  adsterra: {
    /** Social Bar：浮在畫面角落的通知式廣告，由 app.vue 載入 */
    socialBar: {
      src: 'https://bauval.org/14/961c45b2f48900e1a4d00630c08b2d2a',
    },
    /** Native Banner：components/AdNative.vue（廣告會放進 id="container-{key}" 的區塊） */
    nativeBanner: {
      key: '4b37c6443cef10d4d2cacd727717d342',
      src: 'https://bauval.org/21/4b37c6443cef10d4d2cacd727717d342',
    },
    /** 468x60 橫幅：components/AdBanner.vue（key 是程式碼裡 atOptions 的 key） */
    banner: {
      key: '4b204b7ea64343ec8ec1b3b6cd79e514',
      src: 'https://bauval.org/22/4b204b7ea64343ec8ec1b3b6cd79e514',
      width: 468,
      height: 60,
    },

    /**
     * 偵測到廣告阻擋器時，整個網站換成「請關閉廣告阻擋器」畫面（components/AdBlockWall.vue）
     * Google 等搜尋引擎的爬蟲常常不載入廣告程式，會被誤判成「有開廣告阻擋器」，所以爬蟲一律不偵測，
     * 不然搜尋引擎看到的就是這個提示畫面而不是網站內容，攻略頁就收錄不到
     */
    adBlockWall: true,
  },
})
