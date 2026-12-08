export default defineAppConfig({
  infolinks: {
    /** Infolinks 發布商 ID（Infolinks 後台 publishers.infolinks.com 給的程式碼裡的 infolinks_pid） */
    pid: 3449608,
    /** 網站 ID（程式碼裡的 infolinks_wsid） */
    wsid: 0,
    /** 廣告程式。後台給的程式碼是 http://，本站是 https，用 http 會被瀏覽器擋掉，所以改成 https:// */
    scriptUrl: 'https://resources.infolinks.com/js/infolinks_main.js',

    /**
     * 偵測到廣告阻擋器時，整個網站換成「請關閉廣告阻擋器」畫面（components/AdBlockWall.vue）
     * 先關閉：Google 等搜尋引擎的爬蟲常常不載入廣告程式，這時會被誤判成「有開廣告阻擋器」，
     * 搜尋引擎看到的就是這個提示畫面而不是網站內容，攻略頁就收錄不到
     */
    adBlockWall: false,
  },
})
