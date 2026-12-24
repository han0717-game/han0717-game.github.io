<script setup lang="ts">
/** 關於本站（不放廣告：見 types/page-meta.d.ts） */
const CONTACT_URL = 'https://github.com/han0717-game/han0717-game.github.io/issues'

const { games } = useGames()
const guides = games.filter((g) => g.guide)

useHead({
  title: '關於 Han Game',
  link: [{ rel: 'canonical', href: 'https://han0717-game.github.io/about/' }],
})
useSeoMeta({
  description: 'Han Game 是 Han 製作的原創網頁小遊戲合集：免下載、免註冊，打開瀏覽器就能玩。認識本站、遊戲系列與聯絡方式。',
  ogUrl: 'https://han0717-game.github.io/about/',
  ogTitle: '關於 Han Game',
})
</script>

<template>
  <main class="about">
    <article class="about__inner">
      <header class="about__head">
        <p class="about__eyebrow">About</p>
        <h1 class="about__title">關於 Han Game</h1>
      </header>

      <p>
        Han Game 是 Han 製作的原創網頁小遊戲合集。這裡的每一款遊戲都直接在瀏覽器裡執行，手機和電腦都能玩，不用下載 App、不用註冊帳號，點開連結就能開始。
      </p>
      <p>
        我們想做的是「一打開就能上手、但會讓人想再玩一次」的小遊戲：規則簡單到一句話就說得完，操作盡量只用一根手指，題材則取自台灣的日常風景，把熟悉的場景變成遊戲。
      </p>

      <h2>目前的遊戲</h2>
      <p>
        「街友本色」系列的主角是流浪在台灣街頭的阿睿，每一部曲都是他在霓虹巷弄裡的一段小冒險。第一部《煙屁股大作戰》是一款 60 秒的控溫反應遊戲：壓住就吸、放開降溫，要在燙到嘴唇前抽出最高分。
      </p>
      <p>
        生活模擬類的遊戲照著店家的點餐順序，讓你自己配一份台灣日常的食物，重量、熱量和價錢會邊選邊算出來，湊滿套餐還會自動折價。目前有《台式便當模擬器》、《手作披薩模擬器》、《古早味滷味模擬器》、《夜市炸雞排模擬器》、《台式飯糰模擬器》、《台式蛋餅模擬器》和《猛猛筆格數模擬器》，3D 畫面或動畫都會跟著你點的東西變化。同樣的預算怎麼配最飽、怎麼配熱量最低，都可以在這裡試試看。
      </p>
      <p>
        另外也有純虛構的黑色幽默互動喜劇《搭訕大師：社死實戰班》，用誇張荒謬的「零成功率」街頭對話情境，拿尷尬社交文化當作喜劇笑料。
      </p>
      <p>玩法與攻略整理了規則、計分方式和拿高分的訣竅：</p>
      <ul>
        <li v-for="g in guides" :key="g.id">
          <NuxtLink :to="`/games/${g.id}/`">{{ g.title }}<template v-if="g.subtitle">：{{ g.subtitle }}</template> 玩法與攻略</NuxtLink>
        </li>
      </ul>
      <p>新的遊戲做好後會陸續加入大廳，有新作品時首頁卡片上會標示「NEW」。</p>

      <h2>關於內容</h2>
      <p>
        本站遊戲的劇情、角色與場景都是虛構的創作，部分作品以黑色幽默呈現街頭人物或荒謬社交喜劇情節，並沒有針對、影射或鼓勵任何真實人物與行為的意思，如有雷同純屬巧合。遊戲中出現的吸菸或尷尬互動橋段只是故事設定；現實中吸菸有害健康，與人互動也請務必尊重他人意願與界線。
      </p>
      <p>
        生活模擬類遊戲裡的重量、熱量和鈉含量都是依常見份量估算的參考值，價格也是模擬的，不代表任何店家，收據上的店名都是虛構的。實際數值會因做法、用油和份量不同而有很大差異，請不要當作營養或醫療建議。
      </p>

      <h2>免費遊玩與廣告</h2>
      <p>
        所有遊戲都可以免費遊玩。為了維持網站和新遊戲的製作，本站在部分頁面刊登 Adsterra 廣告；廣告如何使用 Cookie，請見
        <NuxtLink to="/privacy">隱私權政策</NuxtLink>。
      </p>

      <h2>聯絡我們</h2>
      <p>
        遊戲有問題、想回報錯誤，或是有任何建議，歡迎到
        <a :href="CONTACT_URL" target="_blank" rel="noopener">GitHub Issues</a>
        留言，我們會盡快回覆。
      </p>

      <NuxtLink to="/" class="about__back">← 回到遊戲大廳</NuxtLink>
    </article>
  </main>
</template>

<style scoped lang="scss">
.about {
  @include container;
  padding-top: 32px;

  @include up(md) {
    padding-top: 56px;
  }

  &__inner {
    max-width: 760px;
    margin-inline: auto;
    font-size: 15px;
    line-height: 1.9;
    color: $c-text-muted;

    @include up(md) {
      font-size: 16px;
    }

    > * + * {
      margin-top: 16px;
    }

    h2 {
      margin-top: 40px;
      padding-left: 14px;
      border-left: 4px solid $c-primary;
      font-size: 20px;
      font-weight: 900;
      line-height: 1.4;
      color: $c-text;
    }

    ul {
      display: grid;
      gap: 10px;
      padding-left: 1.4em;
      list-style: disc;

      li::marker {
        color: $c-primary;
      }
    }

    a {
      color: $c-primary;
      text-decoration: underline;
      text-underline-offset: 3px;
      @include focus-ring;

      @include hover {
        color: $c-primary-hover;
      }
    }
  }

  &__head {
    padding-bottom: 24px;
    border-bottom: 1px solid $c-border;
  }

  &__eyebrow {
    font-family: $font-display;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: $c-text-dim;
  }

  &__title {
    margin-top: 4px;
    font-size: clamp(30px, 6vw, 44px);
    font-weight: 900;
    line-height: 1.2;
    color: $c-text;
  }

  &__back {
    display: inline-block;
    margin-top: 48px !important;
    text-decoration: none !important;
  }
}
</style>
