<template>
  <v-container class="stage" :class="{ resting: time.isBreakTime }">
    <!-- 休息時從番茄後面擴散開來的綠色 -->
    <div class="flood"></div>

    <tomato-timer
      ref="tomato"
      class="stage-tomato"
      :counting="status === STATUS.COUNTING"
      :disabled="!canStart"
      :is-break="time.isBreakTime"
      :label="toggleText"
      :paused="status === STATUS.PAUSE"
      :progress="time.progress"
      @toggle="onToggleClick"
    />

    <div class="info">
      <h1>{{ headline }}</h1>

      <div class="digits" role="timer" :aria-label="timeLeftText">
        <digit-number
          v-for="(text, idx) in timeLeftText"
          :key="idx"
          color="var(--accent)"
          :data="text"
        ></digit-number>
      </div>

      <div class="actions">
        <v-btn v-if="!canStart" color="primary" rounded="pill" size="x-large" to="/list">
          新增事項
        </v-btn>
        <v-btn
          v-else
          :color="accentColor"
          :prepend-icon="status === STATUS.COUNTING ? 'mdi-pause' : 'mdi-play'"
          rounded="pill"
          size="x-large"
          @click="onToggleClick"
        >
          {{ toggleText }}
        </v-btn>
        <!--
          跳過按鈕顯示條件
          1. 目前有事項，因為有事項才能跳過
        -->
        <v-btn
          v-if="list.currentItem.length > 0"
          prepend-icon="mdi-skip-next"
          rounded="pill"
          size="x-large"
          variant="text"
          @click="finish"
        >
          {{ time.isBreakTime ? '結束休息' : '完成這項' }}
        </v-btn>
      </div>

      <finished-plate :items="list.finishedItems" />
    </div>
  </v-container>
</template>

<script setup>
import { computed, ref, useTemplateRef } from 'vue'
import DigitNumber from '@/components/DigitNumber.vue'
import FinishedPlate from '@/components/FinishedPlate.vue'
import TomatoTimer from '@/components/TomatoTimer.vue'
import { useListStore } from '@/stores/list'
import { useSettingsStore } from '@/stores/settings'
import { useTimeStore } from '@/stores/time'
import { useWebNotification } from '@vueuse/core'

const list = useListStore()
const settings = useSettingsStore()
const time = useTimeStore()

// 倒數狀態碼
const STATUS = {
  STOP: 0,
  COUNTING: 1,
  PAUSE: 2,
}

// 目前倒數狀態
const status = ref(STATUS.STOP)
// 計時器
let timer

// 倒數時間文字
const timeLeftText = computed(() => {
  const m = Math.floor(time.timeLeft / 60)
    .toString()
    .padStart(2, '0')
  const s = (time.timeLeft % 60).toString().padStart(2, '0')
  return m + ':' + s
})

const tomato = useTemplateRef('tomato')

// 有目前事項或未完成事項才能開始
const canStart = computed(() => list.currentItem.length > 0 || list.items.length > 0)

const accentColor = computed(() => (time.isBreakTime ? 'secondary' : 'primary'))

const toggleText = computed(() => {
  if (!canStart.value) return '沒有事項，無法開始'
  if (status.value === STATUS.COUNTING) return '暫停'
  if (time.progress > 0) return '繼續'
  return time.isBreakTime ? '開始休息' : '開始專注'
})

const headline = computed(() => {
  if (list.currentItem) return list.currentItem
  if (list.items.length > 0) return time.isBreakTime ? '休息一下' : list.items[0].text
  return '加一件事，開始切番茄'
})

const { show } = useWebNotification({
  title: '事項完成',
  icon: new URL('@/assets/icon.png', import.meta.url).href
})

// 點番茄或開始／暫停按鈕時
const onToggleClick = () => {
  if (status.value === STATUS.COUNTING) {
    pauseTimer()
  } else {
    startTimer()
  }
}

// 開始倒數
const startTimer = () => {
  // 有兩種狀況
  // 1. 停止開始
  // 2. 暫停繼續
  // 停止開始的時候，要去把未完成的第一項變成目前事項
  // 如果是休息時間，就用休息當目前的事項
  if (status.value === STATUS.STOP && list.currentItem === '') {
    if (time.isBreakTime) {
      list.startBreak()
    } else {
      list.startNextItem()
    }
  }

  status.value = STATUS.COUNTING

  // 計算結束時間
  // Date.now() 取得 1970/1/1 00:00 到目前的毫秒數
  // 結束時間 = 目前毫秒數 + 倒數剩餘秒數 = 目前毫秒數 + 剩餘秒數 * 1000
  const endTime = Date.now() + time.timeLeft * 1000

  timer = setInterval(() => {
    time.updateTimeLeft(endTime)
    if (time.timeLeft <= 0) {
      finish()
    }
  }, 250)
}

const finish = () => {
  clearInterval(timer)
  status.value = STATUS.STOP

  const audio = new Audio()
  audio.src = settings.selectedAlarm.file
  audio.play()

  show({ body: list.currentItem })

  // 休息不用放入已完成
  if (!time.isBreakTime) {
    tomato.value?.burst()
    list.finishCurrentItem()
  }
  list.clearCurrentItem()

  // 休息完一定要繼續事項
  // 工作完還有未完成才需要休息
  if (time.isBreakTime || list.items.length > 0) {
    time.toggleBreak()
  }

  time.resetTimeLeft()

  // 如果還有未完成事項，繼續倒數
  if (list.items.length > 0) {
    startTimer()
  }
}

const pauseTimer = () => {
  clearInterval(timer)
  status.value = STATUS.PAUSE
}
</script>

<route lang="yaml">
meta:
  title: 首頁
</route>

<style scoped>
.stage {
  --tomato-size: min(27vw, 46svh, 380px);
  --accent: rgb(var(--v-theme-primary));
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 360px);
  align-items: center;
  justify-content: center;
  gap: clamp(100px, 12vw, 160px);
  /* 取消容器的寬度限制，右側欄寬才會固定，不會被內容撐開 */
  max-width: none;
  min-height: 100%;
  padding-block: 48px;
}

.stage.resting {
  --accent: rgb(var(--v-theme-secondary));
  color: rgb(var(--v-theme-on-rest));
}

.stage-tomato,
.info {
  position: relative;
  z-index: 1;
}

.flood {
  position: fixed;
  left: 30%;
  top: 50%;
  width: 250vmax;
  aspect-ratio: 1;
  margin: -125vmax;
  border-radius: 50%;
  background: rgb(var(--v-theme-rest));
  transform: scale(0);
  transition: transform 1.1s cubic-bezier(0.6, 0, 0.3, 1);
  pointer-events: none;
}

.resting .flood {
  transform: scale(1);
}

.info {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 28px;
}

h1 {
  margin: 0;
  font-size: clamp(1.75rem, 3.4vw, 2.75rem);
  font-weight: 800;
  line-height: 1.25;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.digits {
  display: flex;
  gap: 5%;
  max-width: 380px;
  padding: 6px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 900px) {
  .stage {
    --tomato-size: min(47.5vw, 25svh);
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    align-content: center;
    gap: calc(var(--tomato-size) * 0.38 + 14px);
    padding-block: calc(var(--tomato-size) * 0.25 + 16px) 20px;
  }

  .flood {
    left: 50%;
    top: 35%;
  }

  .info {
    justify-items: center;
    gap: 16px;
    width: 100%;
    text-align: center;
  }

  .digits {
    width: min(60vw, 26svh, 260px);
  }

  .actions {
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .flood {
    transition: none;
  }
}
</style>
