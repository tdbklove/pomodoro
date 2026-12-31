<template>
  <button
    :aria-disabled="disabled"
    :aria-label="label"
    class="tomato"
    :class="{ counting, paused, squish, refuse }"
    type="button"
    @click="onClick"
  >
    <img alt="" class="board" :src="imgBoard" />
    <span v-if="bursting || !isBreak" class="shadow"></span>

    <span class="body" @animationend.self="onBodyAnimationEnd">
      <Transition name="scene">
        <!-- 工作完成：爆汁 -->
        <span v-if="bursting" key="burst" class="scene burst">
          <img alt="" :src="imgBurst" />
          <span v-for="drop in DROPS" :key="drop.id" class="drop" :style="drop.style"></span>
        </span>

        <!-- 休息：番茄片一口一口被吃掉 -->
        <svg v-else-if="isBreak" key="break" class="scene rest" viewBox="0 0 900 900">
          <mask id="bite-mask">
            <rect fill="white" height="900" width="900" />

            <circle
              v-for="(bite, idx) in BITES"
              :key="idx"
              class="bite"
              :class="{ eaten: idx < eatenBites }"
              :cx="bite[0]"
              :cy="bite[1]"
              r="105"
            />
          </mask>

          <image ref="slices" class="slices" height="900" :href="imgSlices" mask="url(#bite-mask)" width="900" />
        </svg>

        <!-- 工作：刀子隨時間切過番茄，左邊是切開的，右邊是還沒切的 -->
        <span v-else key="focus" class="scene focus" :style="{ '--cut': cut }">
          <tomato-cut />

          <span class="knife" :class="{ show: counting || progress > 0 }">
            <kitchen-knife />
          </span>
        </span>
      </Transition>
    </span>

    <!-- 點擊時噴出的番茄籽 -->
    <span v-for="seed in seeds" :key="seed.id" class="seed" :style="seed.style"></span>
  </button>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import imgBoard from '@/assets/tomato/board.webp'
import imgBurst from '@/assets/tomato/burst.webp'
import imgSlices from '@/assets/tomato/slices.webp'
import KitchenKnife from '@/components/KitchenKnife.vue'
import TomatoCut from '@/components/TomatoCut.vue'

const props = defineProps({
  // 目前進度，0 ~ 1
  progress: { type: Number, default: 0 },
  counting: Boolean,
  paused: Boolean,
  isBreak: Boolean,
  disabled: Boolean,
  label: { type: String, default: '' },
})

const emit = defineEmits(['toggle'])

// 咬痕位置，由外往內吃，每一口咬掉的份量差不多
const BITES = [
  [882, 378], [846, 594], [792, 252], [180, 72], [36, 216], [18, 396],
  [234, 810], [414, 846], [702, 720], [576, 756], [108, 648], [360, 54],
  [198, 180], [108, 396], [180, 594], [360, 738], [774, 522], [720, 306],
  [576, 144], [432, 162], [252, 252], [234, 396], [612, 630], [666, 468],
  [594, 306], [450, 648], [324, 576], [396, 288], [540, 432], [414, 468],
]

// 工作時刀子分成幾段往前切
const CUT_STEPS = 100
// 一開始就先切進番茄的位置 (%)，不然要等好幾分鐘才看得出有在切
const CUT_START = 10

// 爆汁時噴出的果汁，平均分散在上半圈
const DROPS = Array.from({ length: 14 }, (_, idx) => {
  const angle = Math.PI + (Math.PI * (idx + 0.5)) / 14
  const distance = idx % 2 === 0 ? 78 : 58
  return {
    id: idx,
    style: {
      '--x': `${Math.cos(angle) * distance}cqw`,
      '--y': `${Math.sin(angle) * distance}cqw`,
      '--size': `${3 + (idx % 3) * 1.6}cqw`,
      '--turn': `${angle + Math.PI / 2}rad`,
    },
  }
})

const BURST_TIME = 2600
const SEED_TIME = 900
// 爆汁結束後，等番茄片出現再咬第一口
const FIRST_BITE_DELAY = 700

const cutStep = computed(() => Math.floor(props.progress * CUT_STEPS))
const cut = computed(() => {
  if (props.progress === 0) return '0%'
  return `${CUT_START + (cutStep.value / CUT_STEPS) * (100 - CUT_START)}%`
})

// 開始休息就先咬第一口，之後平均分配
const canBite = ref(true)
const eatenBites = computed(() => {
  if (props.progress === 0 || !canBite.value) return 0
  return Math.min(BITES.length, Math.floor(props.progress * BITES.length) + 1)
})

const squish = ref(false)
const refuse = ref(false)
const bursting = ref(false)
const seeds = ref([])
let seedId = 0
let burstTimer
let biteTimer

const slices = useTemplateRef('slices')

// 每咬一口，番茄片震一下並掉出碎屑
watch(eatenBites, (count, oldCount) => {
  if (!props.counting || !props.isBreak || count <= oldCount) return
  const [x, y] = BITES[count - 1]
  addSeeds(`${x / 9}%`, `${y / 9}%`, 5, 40)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  slices.value?.animate(
    { transform: ['scale(1)', 'scale(1.07, 0.9)', 'scale(0.96, 1.05)', 'scale(1)'] },
    { duration: 450, easing: 'ease-out' },
  )
})

// 刀子每往前切一段，就從切口噴出一點番茄籽
watch(cutStep, (step, oldStep) => {
  if (!props.counting || props.isBreak || step <= oldStep) return
  addSeeds(cut.value, '45%', 4, 50)
})

async function onClick (event) {
  squish.value = false
  refuse.value = false
  // 等 class 移除後再加回去，連點時動畫才會重播
  await nextTick()
  if (props.disabled) {
    refuse.value = true
    return
  }
  squish.value = true
  spitSeeds(event)
  emit('toggle')
}

function onBodyAnimationEnd () {
  squish.value = false
  refuse.value = false
}

// 從點擊的位置噴出番茄籽，用鍵盤觸發時從正中間噴
function spitSeeds (event) {
  const rect = event.target.closest('.tomato')?.getBoundingClientRect()
  const byPointer = rect && event.detail > 0
  const left = byPointer ? `${event.clientX - rect.left}px` : '50%'
  const top = byPointer ? `${event.clientY - rect.top}px` : '50%'

  addSeeds(left, top, 9, 70)
}

// 在指定位置噴出 count 顆番茄籽，spread 越大噴得越遠
function addSeeds (left, top, count, spread) {
  const newSeeds = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2
    const distance = spread * (1 + Math.random() * 1.3)
    return {
      id: seedId++,
      style: {
        left,
        top,
        '--x': `${Math.cos(angle) * distance}px`,
        '--y': `${Math.sin(angle) * distance - 40}px`,
        '--turn': `${Math.random() * 720 - 360}deg`,
      },
    }
  })
  const ids = new Set(newSeeds.map((seed) => seed.id))
  seeds.value.push(...newSeeds)
  setTimeout(() => {
    seeds.value = seeds.value.filter((seed) => !ids.has(seed.id))
  }, SEED_TIME)
}

function burst () {
  clearTimeout(burstTimer)
  clearTimeout(biteTimer)
  bursting.value = true
  canBite.value = false
  burstTimer = setTimeout(() => {
    bursting.value = false
    biteTimer = setTimeout(() => {
      canBite.value = true
    }, FIRST_BITE_DELAY)
  }, BURST_TIME)
}

onBeforeUnmount(() => {
  clearTimeout(burstTimer)
  clearTimeout(biteTimer)
})

defineExpose({ burst })
</script>

<style scoped>
.tomato {
  position: relative;
  display: block;
  width: var(--tomato-size, 320px);
  aspect-ratio: 1;
  container-type: inline-size;
  border-radius: 50%;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.tomato:focus-visible {
  outline: 4px solid currentColor;
  outline-offset: 12cqw;
}

.tomato[aria-disabled='true'] {
  cursor: not-allowed;
}

/* 砧板 */
/* 砧板內圈的圓心對到果身中心（不含葉子），大小要讓葉子也落在內圈裡 */
.board {
  position: absolute;
  top: -24.9%;
  left: -33.8%;
  width: 168%;
  max-width: none;
}

/* 番茄落在砧板上的影子 */
.shadow {
  position: absolute;
  left: 18%;
  bottom: -3%;
  width: 72%;
  height: 16%;
  border-radius: 50%;
  background: rgb(122 58 20 / 0.38);
}

.body,
.scene,
.scene > img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.body {
  transform-origin: 50% 90%;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.paused .body {
  transform: rotate(-7deg);
}

.tomato:not(.counting):hover .body {
  transform: rotate(4deg) scale(1.03);
}

.squish .body {
  animation: squish 0.6s ease-out;
}

.refuse .body {
  animation: refuse 0.5s ease-in-out;
}

/* 工作 */
.knife {
  position: absolute;
  top: -10%;
  left: var(--cut);
  width: 19.4%;
  opacity: 0;
  transform: translate(-42.3%, -14%) rotate(12deg);
  transition:
    left 1s linear,
    opacity 0.3s,
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.knife svg {
  display: block;
  width: 100%;
  overflow: visible;
}

.knife.show {
  opacity: 1;
}

.counting .knife {
  transform: translate(-42.3%, 0);
}

.counting .knife svg {
  animation: chop 1s ease-in-out infinite;
}

/* 休息 */
.rest {
  /* 番茄片沒有葉子，往下移到內圈正中間 */
  top: 3.7%;
  overflow: visible;
}

.counting .rest {
  animation: sway 4s ease-in-out infinite;
}

.slices {
  transform-box: fill-box;
  transform-origin: 50% 60%;
}

.bite {
  fill: black;
  transform: scale(0);
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.bite.eaten {
  transform: scale(1);
}

/* 爆汁 */
.burst img {
  /* 放大並下移，讓爆開的番茄和原本的番茄一樣大、在同一個位置 */
  inset: -2% auto auto -8%;
  width: 116%;
  height: 116%;
  transform-origin: 50% 100%;
  animation: pop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.drop {
  position: absolute;
  left: 50%;
  top: 50%;
  width: var(--size);
  height: calc(var(--size) * 1.5);
  border-radius: 50% 50% 50% 50% / 70% 70% 30% 30%;
  background: #fb2c2c;
  opacity: 0;
  animation: splash 1.1s 0.12s cubic-bezier(0.15, 0.7, 0.4, 1) both;
}

.seed {
  position: absolute;
  width: 11px;
  height: 16px;
  margin: -8px 0 0 -5px;
  border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
  background: #ffdc85;
  box-shadow: inset -2px -2px 0 #f0b95a;
  pointer-events: none;
  animation: spit 0.9s cubic-bezier(0.2, 0.7, 0.4, 1) both;
}

/* 畫面切換 */
.scene-enter-active {
  transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.scene-leave-active {
  transition:
    transform 0.18s ease-in,
    opacity 0.18s;
}

.scene-enter-from {
  transform: scale(0.6);
}

.scene-leave-to {
  transform: scale(0.85);
  opacity: 0;
}

@keyframes squish {
  0% {
    transform: scale(1);
  }
  25% {
    transform: scale(1.14, 0.82);
  }
  50% {
    transform: scale(0.92, 1.1);
  }
  75% {
    transform: scale(1.04, 0.97);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes refuse {
  20%,
  60% {
    transform: rotate(-9deg);
  }
  40%,
  80% {
    transform: rotate(9deg);
  }
}

@keyframes chop {
  0%,
  100% {
    transform: translateY(-5%);
  }
  50% {
    transform: translateY(8%);
  }
}

@keyframes sway {
  0%,
  100% {
    transform: rotate(-3deg);
  }
  50% {
    transform: rotate(3deg);
  }
}

@keyframes pop {
  0% {
    transform: scale(0.7, 0.5);
  }
  45% {
    transform: scale(1.16, 1.1);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes splash {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(var(--turn)) scale(0.4);
  }
  60% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y) + 12cqw)) rotate(var(--turn))
      scale(1);
  }
}

@keyframes spit {
  0% {
    transform: scale(0.3);
  }
  60% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--x), calc(var(--y) + 60px)) rotate(var(--turn));
  }
}

@media (prefers-reduced-motion: reduce) {
  .tomato *,
  .tomato .knife svg {
    animation: none !important;
    transition: none !important;
  }

  .seed,
  .drop {
    display: none;
  }
}
</style>
