<script setup lang="ts">
/**
 * 「即將推出」印章：蓋在封面正中間，出現時有一下「蓋下去」的動畫
 * 放在 position: relative 的封面容器裡（GameCard、GameModal、攻略頁）
 */
</script>

<template>
  <div class="stamp">
    <span class="stamp__ink">即將推出</span>
  </div>
</template>

<style scoped lang="scss">
// 印泥斑駁感：用雜訊當遮罩，讓印章有些地方比較淡、有些地方沒沾到
$ink-noise: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 0 0 0 2.1'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
$tilt: -12deg;

.stamp {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  // 印章大小跟著封面寬度走（卡片、視窗、攻略頁的封面大小都不一樣）
  container-type: inline-size;
  pointer-events: none;
}

.stamp__ink {
  position: relative;
  padding: 0.32em 0.5em 0.32em 0.64em; // 左邊多留 letter-spacing 的寬度，字才會置中
  border: 0.1em solid $c-hot;
  border-radius: 0.18em;
  background: rgba($c-bg, 0.4);
  color: $c-hot;
  font-size: clamp(15px, 13cqi, 40px);
  font-weight: 900;
  letter-spacing: 0.14em;
  line-height: 1;
  white-space: nowrap;
  transform: rotate($tilt);
  -webkit-mask-image: $ink-noise;
  mask-image: $ink-noise;
  -webkit-mask-size: 160px;
  mask-size: 160px;
  // 卡片依序進場（--i 是卡片的順序），印章等卡片出現後再蓋下去
  animation: stamp-in 0.5s cubic-bezier(0.3, 1.4, 0.5, 1) both;
  animation-delay: calc(var(--i, 0) * 50ms + 0.3s);

  // 內圈細框
  &::before {
    content: '';
    position: absolute;
    inset: 0.1em;
    border: 0.03em solid $c-hot;
    border-radius: 0.1em;
  }
}

@keyframes stamp-in {
  0% {
    opacity: 0;
    transform: rotate($tilt) scale(1.8);
  }
  60% {
    opacity: 1;
    transform: rotate($tilt) scale(0.92);
  }
  100% {
    transform: rotate($tilt) scale(1);
  }
}
</style>
