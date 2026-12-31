<template>
  <div v-show="items.length > 0" class="plate">
    <TransitionGroup :class="{ gathering }" name="drop" tag="ul">
      <!-- 每集滿 6 項是一顆番茄，太多顆時改用數字表示 -->
      <li v-for="tomato in tomatoes" :key="tomato.key" class="tomato">
        <img :alt="`${tomato.count} 顆番茄`" :src="imgTomato" />
        <b v-if="tomato.count > 1">×{{ tomato.count }}</b>
      </li>

      <!-- 還沒集滿的，一項是一瓣 -->
      <li
        v-for="(item, idx) in wedges"
        :key="`wedge-${item.id}`"
        class="wedge"
        :style="{ '--idx': idx }"
        :title="item.text"
      >
        <img :alt="item.text" :src="imgWedge" />
      </li>
    </TransitionGroup>

    <p>已完成 {{ items.length }} 項</p>
  </div>
</template>

<script setup>
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import imgTomato from '@/assets/icon.png'
import imgWedge from '@/assets/tomato/wedge.webp'

const props = defineProps({
  items: { type: Array, required: true },
})

// 幾瓣合成一顆
const WEDGES_PER_TOMATO = 6
// 番茄最多並排幾顆
const MAX_TOMATOES = 3
// 最後一瓣掉下來後，等多久開始聚攏
const WAIT_TIME = 1100
// 聚攏動畫的時間，和 CSS 的 gather 相同
const GATHER_TIME = 600

const motion = usePreferredReducedMotion()

// 剛集滿、還沒合成的期間，先維持 6 瓣的樣子
const merging = ref(false)
const gathering = ref(false)
let timer

const tomatoCount = computed(() => {
  const count = Math.floor(props.items.length / WEDGES_PER_TOMATO)
  return merging.value ? count - 1 : count
})

const tomatoes = computed(() => {
  const count = tomatoCount.value
  if (count > MAX_TOMATOES) return [{ key: `tomato-x${count}`, count }]
  return Array.from({ length: count }, (_, idx) => ({ key: `tomato-${idx}`, count: 1 }))
})

const wedges = computed(() => props.items.slice(tomatoCount.value * WEDGES_PER_TOMATO))

function stopMerging () {
  clearTimeout(timer)
  merging.value = false
  gathering.value = false
}

watch(
  () => props.items.length,
  (length, oldLength) => {
    stopMerging()
    // 只有完成事項剛好集滿時才播放，刪除事項時不播放
    if (length < oldLength || length % WEDGES_PER_TOMATO !== 0) return
    if (motion.value === 'reduce') return

    merging.value = true
    timer = setTimeout(() => {
      gathering.value = true
      timer = setTimeout(stopMerging, GATHER_TIME)
    }, WAIT_TIME)
  },
)

onBeforeUnmount(stopMerging)
</script>

<style scoped>
.plate {
  --step: 32px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

ul {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 0;
  list-style: none;
}

li {
  flex: none;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.wedge {
  width: 48px;
  margin-right: calc(var(--step) - 48px);
}

.wedge:last-child {
  margin-right: 0;
}

.tomato {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-right: 8px;
}

.tomato img {
  width: 44px;
}

.tomato b {
  font-size: 1.25rem;
  font-weight: 800;
}

li:hover {
  z-index: 1;
  transform: translateY(-6px) rotate(-10deg);
}

img {
  display: block;
  width: 100%;
}

p {
  margin: 0;
  font-weight: 600;
  white-space: nowrap;
}

/* 一瓣掉下來、一顆彈出來 */
.wedge.drop-enter-active {
  transition: transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.wedge.drop-enter-from {
  transform: translateY(-120px) rotate(-90deg) scale(0.4);
}

.tomato.drop-enter-active {
  transition: transform 0.6s cubic-bezier(0.34, 1.8, 0.5, 1);
}

.tomato.drop-enter-from {
  transform: scale(0.3) rotate(-40deg);
}

.drop-leave-active {
  display: none;
}

/* 6 瓣往中間聚攏，邊轉邊縮小 */
.gathering .wedge {
  animation: gather 0.6s cubic-bezier(0.6, 0, 0.8, 0.4) both;
}

@keyframes gather {
  30% {
    transform: translateY(-8px) rotate(calc(var(--idx) * 12deg - 30deg));
  }

  100% {
    transform: translateX(calc((2.5 - var(--idx)) * var(--step)))
      rotate(calc(var(--idx) * 60deg)) scale(0.45);
  }
}

@media (max-width: 900px) {
  .plate {
    align-items: center;
  }
}

@media (max-width: 389px) {
  .plate {
    --step: 22px;
  }

  .tomato {
    margin-right: 6px;
  }

  .tomato img {
    width: 36px;
  }
}

@media (prefers-reduced-motion: reduce) {
  li,
  .wedge.drop-enter-active,
  .tomato.drop-enter-active {
    transition: none;
  }
}
</style>
