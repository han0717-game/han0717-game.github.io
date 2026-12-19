<script setup lang="ts">
/**
 * 遊戲玩法與攻略頁（/games/{id}/）：內容寫在 data/games.json 的 guide 欄位
 * 這是網站上主要的原創文字內容，可以放廣告（沒有內容的頁面不放廣告）
 *
 * 還沒發佈（coming-soon）的遊戲：攻略內容在打包時就清空了（data/publicGameData.ts），頁面只寫「敬請期待！」
 * 這種頁面沒有內容：不放廣告、不讓搜尋引擎收錄（sitemap 也不列）
 */
definePageMeta({
  ads: true,
  // 要在換頁前決定，app.vue 才會拿到正確的 ads（決定要不要放廣告、載入廣告程式）
  middleware: [
    (to) => {
      if (useGames().findGame(String(to.params.id))?.status !== 'live') to.meta.ads = false
    },
  ],
})

const SITE_URL = 'https://han0717-game.github.io'

const route = useRoute()
const { findGame, categoryName } = useGames()

const game = findGame(String(route.params.id))
if (!game?.guide) {
  throw createError({ statusCode: 404, statusMessage: '找不到這款遊戲', fatal: true })
}
const guide = game.guide

const released = game.status === 'live'
const playable = released && !!game.url
const platformLabel = { mobile: '手機', desktop: '電腦' } as const
const fullTitle = [game.title, game.subtitle].filter(Boolean).join('：')
const pageUrl = `${SITE_URL}/games/${game.id}/`
const pageDesc = `${fullTitle}玩法教學與攻略：${game.description}`
// 分享預覽和結構化資料要完整網址（封面可能是 "/covers/xxx.jpg" 這種站內路徑）
const coverUrl = game.cover ? new URL(game.cover, SITE_URL).href : undefined

useHead({
  title: `${fullTitle} 玩法與攻略 | Han Game`,
  link: [{ rel: 'canonical', href: pageUrl }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'VideoGame',
        name: fullTitle,
        alternateName: game.titleEn,
        description: game.description,
        url: game.url || pageUrl,
        image: coverUrl,
        genre: game.tags,
        gamePlatform: 'Web browser',
        applicationCategory: 'Game',
        operatingSystem: 'Any',
        inLanguage: 'zh-TW',
        datePublished: game.releasedAt,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'TWD' },
      }),
    },
  ],
})
useSeoMeta({
  description: pageDesc,
  ogUrl: pageUrl,
  ogTitle: `${fullTitle} 玩法與攻略`,
  ogDescription: pageDesc,
  ogImage: coverUrl,
  robots: released ? undefined : 'noindex',
})
</script>

<template>
  <main v-if="game && guide" class="guide" :style="{ '--accent': game.accent }">
    <nav class="guide__crumbs" aria-label="麵包屑">
      <NuxtLink to="/">遊戲大廳</NuxtLink>
      <span aria-hidden="true">/</span>
      <span>{{ categoryName(game.category) }}</span>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{{ game.title }}</span>
    </nav>

    <header class="guide__head">
      <div class="guide__cover">
        <GameCover :game="game" eager />
        <GameStamp v-if="!playable" />
      </div>

      <div class="guide__intro">
        <p class="guide__eyebrow">玩法與攻略</p>
        <h1 class="guide__title">
          {{ game.title }}
          <span v-if="game.subtitle" class="guide__subtitle">{{ game.subtitle }}</span>
        </h1>
        <p v-if="game.titleEn" class="guide__en">{{ game.titleEn }}</p>

        <ul v-if="game.tags.length" class="guide__tags">
          <li v-for="tag in game.tags" :key="tag">{{ tag }}</li>
        </ul>

        <p class="guide__meta">
          <span v-for="p in game.platforms" :key="p">
            <AppIcon :name="p" :size="16" />
            {{ platformLabel[p] }}
          </span>
          <span>免下載，瀏覽器直接玩</span>
          <span v-if="game.releasedAt">上架 {{ game.releasedAt }}</span>
        </p>

        <div class="guide__actions">
          <a v-if="playable" :href="game.url" target="_blank" rel="noopener" class="btn btn--primary">
            <AppIcon name="play" :size="18" />
            開始遊戲
          </a>
          <button v-else type="button" class="btn btn--primary" disabled>
            <AppIcon name="clock" :size="18" />
            即將推出
          </button>
          <NuxtLink to="/#games" class="btn btn--ghost">其他遊戲</NuxtLink>
        </div>
      </div>
    </header>

    <div v-if="!released" class="guide__body">
      <p class="guide__soon">敬請期待！</p>
    </div>

    <article v-else class="guide__body">
      <div class="guide__lead">
        <p v-for="(text, i) in guide.intro" :key="i">{{ text }}</p>
      </div>

      <AdBanner class="guide__ad-banner" />

      <section v-for="section in guide.sections" :key="section.heading" class="guide__section">
        <h2>{{ section.heading }}</h2>

        <p v-for="(text, i) in section.paragraphs" :key="i">{{ text }}</p>

        <div v-if="section.table" class="guide__table-wrap">
          <table class="guide__table">
            <thead>
              <tr>
                <th v-for="h in section.table.head" :key="h" scope="col">{{ h }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, r) in section.table.rows" :key="r">
                <component :is="c === 0 ? 'th' : 'td'" v-for="(cell, c) in row" :key="c" :scope="c === 0 ? 'row' : undefined">
                  {{ cell }}
                </component>
              </tr>
            </tbody>
          </table>
        </div>

        <component :is="section.ordered ? 'ol' : 'ul'" v-if="section.list?.length" :class="section.ordered ? 'is-steps' : 'is-bullets'">
          <li v-for="(item, i) in section.list" :key="i">{{ item }}</li>
        </component>
      </section>

      <section v-if="guide.faq?.length" class="guide__section">
        <h2>常見問題</h2>
        <dl class="guide__faq">
          <div v-for="item in guide.faq" :key="item.q">
            <dt>{{ item.q }}</dt>
            <dd>{{ item.a }}</dd>
          </div>
        </dl>
      </section>

      <aside v-if="playable" class="guide__cta">
        <p>看完攻略，換你上場了。</p>
        <a :href="game.url" target="_blank" rel="noopener" class="btn btn--primary">
          <AppIcon name="play" :size="18" />
          開始遊戲
        </a>
      </aside>
    </article>
  </main>
</template>

<style scoped lang="scss">
.guide {
  @include container;
  padding-top: 24px;

  @include up(md) {
    padding-top: 40px;
  }

  // ---------- 麵包屑 ----------
  &__crumbs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 8px;
    margin-bottom: 24px;
    font-size: 13px;
    color: $c-text-dim;

    a {
      color: $c-text-muted;
      @include focus-ring;

      @include hover {
        color: $c-text;
      }
    }
  }

  // ---------- 標題區：手機封面在上，電腦封面在左 ----------
  &__head {
    display: grid;
    gap: 24px;
    align-items: center;
    padding-bottom: 32px;
    border-bottom: 1px solid $c-border;

    @include up(md) {
      grid-template-columns: 240px minmax(0, 1fr);
      gap: 40px;
    }
  }

  &__cover {
    position: relative;
    justify-self: center;
    width: min(56vw, 220px);
    border-radius: $radius-md;
    overflow: hidden;
    box-shadow:
      0 24px 60px -18px rgba(0, 0, 0, 0.9),
      0 0 0 1px rgba(255, 255, 255, 0.08),
      0 0 48px -12px color-mix(in srgb, var(--accent) 40%, transparent);

    @include up(md) {
      width: 100%;
    }
  }

  &__intro {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;

    @include down(md) {
      align-items: center;
      text-align: center;
    }
  }

  &__eyebrow {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: color-mix(in srgb, var(--accent) 80%, #fff);
  }

  &__title {
    font-size: clamp(30px, 6vw, 52px);
    font-weight: 900;
    line-height: 1.12;
  }

  &__subtitle {
    display: block;
    margin-top: 4px;
    font-size: 0.5em;
    font-weight: 700;
    color: color-mix(in srgb, var(--accent) 85%, #fff);
  }

  &__en {
    margin-top: -4px;
    font-family: $font-display;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: $c-text-dim;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    @include down(md) {
      justify-content: center;
    }

    li {
      padding: 4px 12px;
      border: 1px solid $c-border;
      border-radius: 999px;
      background: $c-surface-2;
      font-size: 13px;
    }
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    font-size: 13px;
    color: $c-text-dim;

    @include down(md) {
      justify-content: center;
    }

    span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 8px;

    @include down(md) {
      justify-content: center;
    }
  }

  // ---------- 內文 ----------
  &__body {
    max-width: 760px;
    margin-inline: auto;
    padding-top: 32px;
    font-size: 15px;
    line-height: 1.9;
    color: $c-text-muted;

    @include up(md) {
      padding-top: 40px;
      font-size: 16px;
    }
  }

  &__lead {
    display: grid;
    gap: 16px;
    font-size: 16px;
    color: $c-text;

    @include up(md) {
      font-size: 17px;
    }
  }

  &__section {
    display: grid;
    grid-template-columns: minmax(0, 1fr); // 表格比螢幕寬時只在表格裡左右滑，不撐開整個段落
    gap: 16px;
    margin-top: 48px;

    h2 {
      padding-left: 14px;
      border-left: 4px solid var(--accent);
      font-size: clamp(20px, 3vw, 24px);
      font-weight: 900;
      line-height: 1.4;
      color: $c-text;
    }

    ul.is-bullets {
      display: grid;
      gap: 10px;
      padding-left: 1.4em;
      list-style: disc;

      li::marker {
        color: var(--accent);
      }
    }

    // 步驟：圓形編號
    ol.is-steps {
      display: grid;
      gap: 14px;
      counter-reset: step;

      li {
        position: relative;
        padding-left: 44px;
        counter-increment: step;

        &::before {
          content: counter(step);
          position: absolute;
          top: 0.1em;
          left: 0;
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: color-mix(in srgb, var(--accent) 18%, transparent);
          font-family: $font-display;
          font-size: 15px;
          font-weight: 700;
          line-height: 1;
          color: var(--accent);
        }
      }
    }
  }

  // 表格在手機上可以左右滑，不會撐破版面
  &__table-wrap {
    overflow-x: auto;
    border: 1px solid $c-border;
    border-radius: $radius-md;
    background: $c-surface-1;
  }

  &__table {
    width: 100%;
    min-width: 520px;
    border-collapse: collapse;
    font-size: 14px;
    line-height: 1.5;
    white-space: nowrap;

    th,
    td {
      padding: 12px 14px;
      border-bottom: 1px solid $c-border;
      text-align: left;
    }

    thead th {
      background: $c-surface-2;
      font-size: 13px;
      font-weight: 700;
      color: $c-text-dim;
    }

    tbody th {
      font-weight: 700;
      color: $c-text;
    }

    tbody tr:last-child > * {
      border-bottom: 0;
    }
  }

  &__faq {
    display: grid;
    gap: 12px;
    margin: 0;

    > div {
      padding: 16px 18px;
      border: 1px solid $c-border;
      border-radius: $radius-md;
      background: $c-surface-1;
    }

    dt {
      font-weight: 700;
      color: $c-text;
    }

    dd {
      margin: 6px 0 0;
    }
  }

  // 還沒發佈：只有一行「敬請期待！」
  &__soon {
    padding: 48px 20px;
    border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    border-radius: $radius-lg;
    background:
      radial-gradient(70% 80% at 50% 0%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%),
      $c-surface-1;
    text-align: center;
    font-size: clamp(22px, 4vw, 28px);
    font-weight: 900;
    color: $c-text;
  }

  // ---------- 廣告：橫幅電腦版在開場段落後面、手機版固定在畫面底部（還沒發佈的遊戲沒有內文，不放）；
  // 原生廣告在 app.vue（電腦固定在畫面底部，手機排在頁尾上面） ----------
  // 間距只寫電腦版：手機版的橫幅固定在畫面底部，套到 margin 會離開底部
  &__ad-banner {
    @include up(md) {
      margin-top: 40px;
    }
  }

  &__cta {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    margin-top: 56px;
    padding: 32px 20px;
    border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    border-radius: $radius-lg;
    background:
      radial-gradient(70% 80% at 50% 0%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%),
      $c-surface-1;
    text-align: center;

    p {
      font-size: 18px;
      font-weight: 700;
      color: $c-text;
    }
  }
}
</style>
