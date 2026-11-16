export default defineAppConfig({
  adsense: {
    /** AdSense 發布商 ID（跟 nuxt.config.ts 裡的廣告程式、public/ads.txt 是同一個帳號） */
    client: 'ca-pub-9815906908978353',

    /** 螢幕底部固定廣告（components/AdBar.vue） */
    bottomBar: {
      /** 廣告單元編號；留空字串 = 不顯示底部廣告。目前先沿用「街友本色 I」的底部橫幅單元 */
      slot: '6817299480',
      /** 螢幕寬度放得下 728px 時用這個尺寸 */
      desktop: { width: 728, height: 90 },
      /** 放不下時（手機）改用這個尺寸 */
      mobile: { width: 320, height: 50 },
    },

    /**
     * 偵測到廣告阻擋器時，整個網站換成「請關閉廣告阻擋器」畫面（components/AdBlockWall.vue）
     * 先關閉：Google 的爬蟲常常不載入廣告程式（Search Console 網址檢查常見 adsbygoogle.js 載入失敗），
     * 這時會被誤判成「有開廣告阻擋器」，Google 審查、搜尋引擎看到的就是這個提示畫面而不是網站內容，
     * 而 AdSense 不允許在「用於警示等行為目的」的畫面放廣告
     * AdSense 審查通過後，建議改用 AdSense 後台「隱私權與訊息」裡 Google 官方的「廣告封鎖收益恢復」訊息
     */
    adBlockWall: false,
  },
})
