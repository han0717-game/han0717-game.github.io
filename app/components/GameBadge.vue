<script setup lang="ts">
import type { GameBadge } from '~/types/game'

/** 「即將推出」不是角落標籤，是蓋在封面上的印章（GameStamp） */
defineProps<{ type: GameBadge }>()

const labels: Record<GameBadge, string> = {
  new: 'NEW',
  hot: 'HOT',
  update: '更新',
}
</script>

<template>
  <span class="badge" :class="`badge--${type}`">{{ labels[type] }}</span>
</template>

<style scoped lang="scss">
.badge {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 6px;
  font-family: $font-display;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1;
  white-space: nowrap;

  &--new {
    background: $c-new;
    color: #052016;
  }

  &--hot {
    background: $c-hot;
    color: #fff;
  }

  &--update {
    background: $c-update;
    color: #04162b;
  }
}
</style>
