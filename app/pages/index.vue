<script setup lang="ts">
import { ALL_CATEGORY } from '~/composables/useGames'

/** 大廳有遊戲介紹和「關於這裡」的文字，可以放廣告（見 types/page-meta.d.ts） */
definePageMeta({ ads: true })

const {
  games,
  pinned,
  findGame,
  categories,
  categoryName,
  categoryCounts,
  activeCategory,
  keyword,
  filteredGames,
} = useGames()

useHead({
  title: 'Han Game 遊戲大廳',
  link: [{ rel: 'canonical', href: 'https://han0717-game.github.io/' }],
})

/** 有寫攻略的遊戲（「關於這裡」區塊列出連結，搜尋引擎才找得到攻略頁） */
const guides = games.filter((g) => g.guide)

// ---------- 遊戲介紹視窗：網址 /?{id} 就打開該遊戲 ----------
const route = useRoute()
const router = useRouter()

/** 網址參數裡第一個對得到的遊戲 id（/?1、/?1&fbclid=… 都可以） */
const selectedGame = computed(() => {
  for (const key of Object.keys(route.query)) {
    const game = findGame(key)
    if (game) return game
  }
  return null
})

/** 廣告被擋、網站被鎖住時，不打開遊戲介紹視窗（視窗會蓋在鎖定畫面上面） */
const adBlocked = useAdBlocked()

function closeModal() {
  // 從大廳點卡片打開的 → 回上一頁（手機按返回鍵也是關視窗）；直接開 /?{id} 進來的 → 換成首頁網址
  if (window.history.state?.back) router.back()
  else router.replace({ query: {} })
}

function resetFilter() {
  activeCategory.value = ALL_CATEGORY
  keyword.value = ''
}
</script>

<template>
  <main>
    <h1 class="visually-hidden">Han Game 遊戲大廳</h1>

    <HeroFeatured v-if="pinned" :game="pinned" :category-name="categoryName(pinned.category)" />

    <AdBanner class="lobby-ad lobby-ad--banner" />

    <section id="games" class="games" :class="{ 'no-hero': !pinned }" aria-labelledby="games-title">
      <header class="games__head">
        <h2 id="games-title" class="games__title">
          遊戲列表
          <span class="games__title-en">All Games</span>
        </h2>
        <p class="games__count" aria-live="polite">
          <template v-if="filteredGames.length === games.length">共 {{ games.length }} 款</template>
          <template v-else>找到 {{ filteredGames.length }} / {{ games.length }} 款</template>
        </p>
      </header>

      <GameFilter
        v-model:category="activeCategory"
        v-model:keyword="keyword"
        :categories="categories"
        :counts="categoryCounts"
        class="games__filter"
      />

      <ul v-if="filteredGames.length" :key="activeCategory" class="games__grid">
        <li v-for="(game, i) in filteredGames" :key="game.id" :style="{ '--i': i }">
          <GameCard :game="game" :category-name="categoryName(game.category)" />
        </li>
      </ul>

      <div v-else class="games__empty">
        <AppIcon name="search" :size="32" />
        <p>
          找不到
          <template v-if="keyword.trim()">符合「{{ keyword.trim() }}」的</template>
          遊戲
        </p>
        <button type="button" class="games__reset" @click="resetFilter">清除篩選</button>
      </div>
    </section>

    <section class="intro" aria-labelledby="intro-title">
      <div class="intro__text">
        <h2 id="intro-title" class="intro__title">關於這裡</h2>
        <p>
          Han Game 收錄 Han 製作的原創網頁小遊戲。每款遊戲都直接在瀏覽器裡執行，手機和電腦都能玩，不用下載、不用註冊，打開就能玩。
        </p>
        <p>
          遊戲題材取自台灣的日常風景：「街友本色」系列用一點黑色幽默，把街頭巷弄變成一分鐘的小挑戰；便當、披薩、滷味、雞排、飯糰、蛋餅這幾款生活模擬遊戲，則讓你像在店裡點餐一樣自己配一份，邊選邊算熱量和價錢。第一次玩不知道怎麼拿高分？可以先看玩法與攻略，裡面整理了規則、計分方式和進階訣竅。
        </p>
        <NuxtLink to="/about/" class="intro__more">更多關於 Han Game →</NuxtLink>
      </div>

      <div v-if="guides.length" class="intro__guides">
        <h3 class="intro__guides-title">玩法與攻略</h3>
        <ul>
          <li v-for="g in guides" :key="g.id">
            <NuxtLink :to="`/games/${g.id}/`" class="intro__guide" :style="{ '--accent': g.accent }">
              <span class="intro__guide-name">
                {{ g.title }}
                <small v-if="g.subtitle">{{ g.subtitle }}</small>
              </span>
              <span class="intro__guide-cta">看攻略 →</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- 靜態網站預先產生的 HTML 沒有網址參數，所以視窗只在瀏覽器端顯示（ClientOnly），避免 hydration 不一致 -->
    <ClientOnly>
      <GameModal
        v-if="selectedGame && !adBlocked"
        :key="selectedGame.id"
        :game="selectedGame"
        :category-name="categoryName(selectedGame.category)"
        @close="closeModal"
      />
    </ClientOnly>
  </main>
</template>

<style scoped lang="scss">
.games {
  @include container;

  &.no-hero {
    padding-top: 48px;
  }

  &__head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 20px;
  }

  &__title {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: clamp(24px, 4vw, 32px);
    font-weight: 900;
    line-height: 1.2;

    // 標題前的琥珀色短條
    &::before {
      content: '';
      align-self: center;
      width: 6px;
      height: 0.9em;
      border-radius: 3px;
      background: $c-primary;
    }
  }

  &__title-en {
    font-family: $font-display;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: $c-text-dim;
  }

  &__count {
    flex-shrink: 0;
    font-size: 14px;
    color: $c-text-muted;
  }

  &__filter {
    margin-bottom: 24px;
  }

  // 手機 2 欄 → 平板 3 欄 → 桌機 4 欄
  &__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;

    @include up(md) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
    }

    @include up(lg) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 24px;
    }

    > li {
      animation: card-in 0.5s $ease-out both;
      animation-delay: calc(var(--i) * 50ms);
    }
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 64px 16px;
    border: 1px dashed $c-border-strong;
    border-radius: $radius-md;
    text-align: center;
    color: $c-text-muted;

    :deep(.app-icon) {
      color: $c-text-dim;
    }
  }

  &__reset {
    height: 40px;
    padding: 0 20px;
    border: 1px solid $c-border-strong;
    border-radius: 999px;
    background: $c-surface-2;
    font-size: 14px;
    @include focus-ring;

    @include hover {
      border-color: $c-primary;
      color: $c-primary;
    }
  }
}

// ---------- 廣告：橫幅電腦版在主打遊戲下面（上方間距由主打區塊的下邊距提供），手機版固定在畫面底部（AdBanner 自己處理）；
// 原生廣告在 app.vue（電腦固定在畫面底部，手機排在頁尾上面） ----------
// 間距、寬度只寫電腦版：手機版的橫幅固定在畫面底部，套到 margin 會離開底部
.lobby-ad {
  @include up(md) {
    @include container;

    &--banner {
      margin-bottom: 48px;
    }
  }
}

// ---------- 關於這裡 + 攻略連結 ----------
.intro {
  @include container;
  display: grid;
  gap: 24px;
  margin-top: 72px;

  @include up(md) {
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    gap: 48px;
    align-items: start;
  }

  &__text {
    display: grid;
    gap: 12px;
    font-size: 15px;
    line-height: 1.85;
    color: $c-text-muted;
  }

  &__title {
    font-size: clamp(20px, 3vw, 24px);
    font-weight: 900;
    line-height: 1.3;
    color: $c-text;
  }

  &__more {
    justify-self: start;
    font-size: 14px;
    color: $c-primary;
    @include focus-ring;

    @include hover {
      color: $c-primary-hover;
    }
  }

  &__guides {
    padding: 20px;
    border: 1px solid $c-border;
    border-radius: $radius-md;
    background: $c-surface-1;

    ul {
      display: grid;
      gap: 8px;
      margin-top: 12px;
    }
  }

  &__guides-title {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: $c-text-dim;
  }

  &__guide {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border: 1px solid $c-border;
    border-radius: $radius-sm;
    background: $c-surface-2;
    transition: border-color 0.2s;
    @include focus-ring;

    @include hover {
      border-color: color-mix(in srgb, var(--accent) 60%, transparent);
    }
  }

  &__guide-name {
    min-width: 0;
    font-weight: 700;
    color: $c-text;

    small {
      margin-left: 6px;
      font-size: 13px;
      font-weight: 500;
      color: color-mix(in srgb, var(--accent) 85%, #fff);
    }
  }

  &__guide-cta {
    flex-shrink: 0;
    font-size: 13px;
    color: $c-text-muted;
  }
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
}
</style>
