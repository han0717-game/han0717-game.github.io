<script setup lang="ts">
/**
 * 廣告被擋時，整個網站換成「請關閉廣告阻擋器」畫面（不能關閉，只能重新整理）
 * - 頁面一開就用兩種方法檢查，任一種判定被擋就鎖住：
 *   1. 試著連一次 Adsterra 廣告程式（Social Bar）的網址，連不上＝被擋（離線不算；網路慢只是還沒載完，連得上，不會誤鎖）
 *   2. 放一個看起來像廣告的小區塊，被藏起來＝有開廣告阻擋器（Adsterra 會換網址躲過擋廣告名單，只靠 1 會漏掉）
 * - 搜尋引擎爬蟲、網頁檢測工具不檢查（說明見 app.config.ts 的 adsterra.adBlockWall）
 * - 鎖住時網站內容整個拿掉（app.vue），不只是蓋住：在 F12 開發者工具把這個畫面刪掉，後面也是空的
 *   在 F12 停用 JavaScript 的話不會檢查，這時由 app.vue 的 <noscript> 把網站內容藏起來
 * - 直接開 /?{id} 進來時：遊戲介紹視窗照常馬上打開，不等檢查結果；判定被擋才關掉視窗、拿掉載入畫面，換成這個畫面
 *   按「重新整理」網址不變，關掉廣告阻擋器後重新整理，視窗一樣會直接打開
 * - class 名稱刻意不用 ad / adblock 等字眼，避免被廣告阻擋器的過濾規則直接把這個畫面藏起來
 * - 文字直接改下面 <template> 裡的內容
 */
const { adsterra } = useAppConfig()

const blocked = useAdBlocked()
/** 被擋而且不在隱私權政策頁才鎖（composables/useAdBlocked.ts） */
const locked = useSiteLocked()
const host = ref('')
const reloadBtn = ref<HTMLButtonElement | null>(null)

/** 搜尋引擎爬蟲（Googlebot、bingbot…）、Google 網址審查工具、PageSpeed（Lighthouse）、無頭瀏覽器 */
const CRAWLER_UA = /bot|crawl|spider|slurp|inspectiontool|lighthouse|headless/i

/** 廣告阻擋器常用的「藏廣告」規則會藏掉的 class（任一個中就會被藏） */
const BAIT_CLASS = 'adsbox ad-banner ad-placeholder pub_300x250 pub_728x90 text-ad textAd text_ads banner-ads sponsored-ad'

/** 1. 廣告程式的網址連不上 */
async function isAdServerBlocked(): Promise<boolean> {
  try {
    await fetch(adsterra.socialBar.src, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' })
    return false
  } catch {
    // 沒網路也會連不上，那不算被擋
    return navigator.onLine
  }
}

/** 2. 看起來像廣告的小區塊被藏起來（或被拿掉） */
async function isBaitHidden(): Promise<boolean> {
  const bait = document.createElement('div')
  bait.className = BAIT_CLASS
  bait.setAttribute('aria-hidden', 'true')
  bait.style.cssText = 'position:absolute;top:-9999px;left:-9999px;width:1px;height:1px;'
  bait.innerHTML = '&nbsp;'
  document.body.appendChild(bait)
  // 廣告阻擋器發現新區塊、套上隱藏規則要一點時間
  await new Promise((resolve) => setTimeout(resolve, 300))
  const style = getComputedStyle(bait)
  const hidden =
    !bait.isConnected || bait.offsetHeight === 0 || style.display === 'none' || style.visibility === 'hidden'
  bait.remove()
  return hidden
}

function reload() {
  window.location.reload()
}

// 鎖住時頁面不能捲動、焦點放在重新整理按鈕；從隱私權政策頁切回首頁時也會重新鎖上
watch(locked, async (on) => {
  document.documentElement.classList.toggle('is-gated', on)
  if (!on) return
  // 直接開 /?{id} 進來、視窗還沒打開前的載入畫面（暗色背景 + 轉圈圈，見 nuxt.config.ts 的 MODAL_PENDING_SCRIPT）會蓋在這個畫面上，拿掉
  document.documentElement.classList.remove('is-modal-pending')
  await nextTick()
  reloadBtn.value?.focus()
})

onMounted(async () => {
  // app.config.ts 的 adsterra.adBlockWall 關閉時完全不偵測（說明見該設定）
  if (!adsterra.adBlockWall || CRAWLER_UA.test(navigator.userAgent)) return
  host.value = window.location.hostname
  const results = await Promise.all([isAdServerBlocked(), isBaitHidden()])
  if (results.some(Boolean)) blocked.value = true
})
</script>

<template>
  <div
    v-if="locked"
    class="gate"
    role="alertdialog"
    aria-modal="true"
    aria-labelledby="gate-title"
    aria-describedby="gate-desc"
  >
    <div class="gate__card">
      <span class="gate__icon" aria-hidden="true">
        <AppIcon name="shield" :size="34" />
      </span>

      <h2 id="gate-title" class="gate__title">請關閉廣告阻擋器</h2>

      <!-- 中文句子不能在中間換行，否則會多出一個空格 -->
      <!-- prettier-ignore -->
      <p id="gate-desc" class="gate__desc">這裡的每款遊戲都免費開放，<b>廣告是創作者唯一的收入來源</b>。請關閉廣告阻擋器，或把 <b class="gate__host">{{ host }}</b> 加入允許清單，重新整理後就能繼續瀏覽。</p>

      <div class="gate__steps">
        <p class="gate__steps-title">怎麼關閉？</p>
        <ol>
          <li>點瀏覽器右上角的廣告阻擋器圖示</li>
          <li>選擇「在此網站停用」或「暫停」</li>
          <li>按下方按鈕重新整理</li>
        </ol>
        <p class="gate__note">使用 Brave 瀏覽器：點網址列右邊的獅子圖示，把防護關掉。</p>
      </div>

      <button ref="reloadBtn" type="button" class="btn btn--primary gate__reload" @click="reload">
        <AppIcon name="refresh" :size="18" />
        我已關閉，重新整理
      </button>

      <p class="gate__thanks">謝謝你的支持，讓我們能繼續做出更多好玩的遊戲！</p>
      <NuxtLink to="/privacy" class="gate__privacy">隱私權政策</NuxtLink>
    </div>
  </div>
</template>

<style scoped lang="scss">
.gate {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 24px $gutter calc(24px + env(safe-area-inset-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
  // 不透明背景：完全看不到背後的網站
  background:
    radial-gradient(60% 45% at 50% 0%, rgba($c-primary, 0.14), transparent 70%),
    $c-bg;
  animation: gate-in 0.35s ease-out;

  &__card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    width: 100%;
    max-width: 480px;
    padding: 32px 24px;
    border: 1px solid rgba($c-primary, 0.3);
    border-radius: $radius-lg;
    background: $c-surface-1;
    box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.9);
    text-align: center;

    @include up(md) {
      padding: 40px 36px;
    }
  }

  &__icon {
    display: grid;
    place-items: center;
    width: 68px;
    height: 68px;
    border-radius: 20px;
    background: rgba($c-primary, 0.14);
    color: $c-primary;
  }

  &__title {
    font-size: clamp(24px, 6vw, 30px);
    font-weight: 900;
    line-height: 1.25;
  }

  &__desc {
    font-size: 15px;
    line-height: 1.85;
    color: $c-text-muted;

    b {
      font-weight: 700;
      color: $c-text;
    }
  }

  &__host {
    word-break: break-all;
    color: $c-primary !important;
  }

  &__steps {
    width: 100%;
    padding: 16px 18px;
    border: 1px solid $c-border;
    border-radius: $radius-md;
    background: $c-surface-2;
    text-align: left;

    ol {
      display: grid;
      gap: 6px;
      margin-top: 8px;
      padding-left: 1.4em;
      list-style: decimal;
      font-size: 14px;
      color: $c-text;

      li::marker {
        color: $c-primary;
        font-weight: 700;
      }
    }
  }

  &__steps-title {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: $c-text-muted;
  }

  &__note {
    margin-top: 10px;
    font-size: 12px;
    color: $c-text-dim;
  }

  &__reload {
    width: 100%;
    margin-top: 4px;
  }

  &__thanks {
    font-size: 13px;
    color: $c-text-dim;
  }

  &__privacy {
    margin-top: -8px;
    font-size: 12px;
    color: $c-text-dim;
    text-decoration: underline;
    text-underline-offset: 3px;
    @include focus-ring;

    @include hover {
      color: $c-text-muted;
    }
  }
}

@keyframes gate-in {
  from {
    opacity: 0;
  }
}
</style>
