<template>
  <v-container class="page">
    <h1 id="alarm-title">時間到的鈴聲</h1>

    <ul aria-labelledby="alarm-title" class="sounds" role="radiogroup">
      <li
        v-for="alarm in ALARMS"
        :key="alarm.id"
        class="plank sound"
        :class="{
          selected: alarm.id === settings.selectedAlarmId,
          playing: alarm.id === playingId,
        }"
      >
        <label>
          <input v-model="settings.selectedAlarmId" name="alarm" type="radio" :value="alarm.id" />
          <span class="picture">
            <img alt="" :src="imgRound" />
          </span>
          <span class="name">{{ alarm.name }}</span>
        </label>

        <v-btn
          :aria-label="`${alarm.id === playingId ? '停止' : '試聽'} ${alarm.name}`"
          :prepend-icon="alarm.id === playingId ? 'mdi-stop' : 'mdi-play'"
          rounded="pill"
          variant="text"
          @click="onPlayClick(alarm)"
        >
          {{ alarm.id === playingId ? '停止' : '試聽' }}
        </v-btn>

        <v-icon class="check" icon="mdi-check-bold" />
      </li>
    </ul>

    <h1 id="theme-title">外觀</h1>

    <ul aria-labelledby="theme-title" class="themes" role="radiogroup">
      <li
        v-for="option in THEMES"
        :key="option.value"
        class="plank theme"
        :class="{ selected: option.value === settings.theme }"
      >
        <label>
          <input v-model="settings.theme" name="theme" type="radio" :value="option.value" />
          <v-icon class="theme-icon" :icon="option.icon" />
          <span>{{ option.text }}</span>
        </label>
      </li>
    </ul>
  </v-container>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import imgRound from '@/assets/tomato/round.webp'
import { ALARMS } from '@/constants/alarms'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore()

const THEMES = [
  { value: 'system', icon: 'mdi-theme-light-dark', text: '跟隨系統' },
  { value: 'light', icon: 'mdi-white-balance-sunny', text: '淺色' },
  { value: 'dark', icon: 'mdi-weather-night', text: '深色' },
]

// 正在試聽的鈴聲 id
const playingId = ref(null)
const audio = new Audio()

const stop = () => {
  audio.pause()
  playingId.value = null
}

audio.addEventListener('ended', stop)

const onPlayClick = async (alarm) => {
  if (playingId.value === alarm.id) {
    stop()
    return
  }
  audio.src = alarm.file
  playingId.value = alarm.id
  try {
    await audio.play()
  } catch {
    // 換播另一個鈴聲時，前一個會被中斷，不能把新的也停掉
    if (playingId.value === alarm.id) stop()
  }
}

// 離開設定頁時停止試聽
onBeforeUnmount(stop)
</script>

<route lang="yaml">
meta:
  title: 設定
</route>

<style scoped>
.sounds {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 240px));
  gap: 24px;
  padding: 0;
  list-style: none;
}

.themes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 160px));
  gap: 20px;
  padding: 0;
  list-style: none;
}

.sounds + h1 {
  margin-top: 56px;
}

.theme {
  padding: 16px 8px 14px;
  font-weight: 700;
  text-align: center;
}

.theme label {
  gap: 6px;
}

.theme-icon {
  font-size: 32px;
}

.theme.selected .theme-icon {
  animation: hop 0.5s ease-out;
}

.sound {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 24px 12px 16px;
}

.sound,
.theme {
  position: relative;
  transition:
    transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
    outline-color 0.2s;
  outline: 5px solid transparent;
}

.sound:hover,
.theme:hover {
  transform: translateY(-4px);
}

.sound.selected,
.theme.selected {
  outline-color: rgb(var(--v-theme-primary));
}

.sound:has(input:focus-visible),
.theme:has(input:focus-visible) {
  outline-color: currentColor;
}

label {
  display: grid;
  justify-items: center;
  gap: 12px;
  cursor: pointer;
}

/* 整塊木板都可以點 */
label::after {
  content: '';
  position: absolute;
  inset: 0;
}

input {
  position: absolute;
  opacity: 0;
}

.v-btn {
  z-index: 1;
}

.picture {
  position: relative;
  display: block;
  width: 110px;
  height: 110px;
}

/* 試聽時往外擴散的聲波 */
.picture::before,
.picture::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 4px solid rgb(var(--v-theme-primary));
  border-radius: 50%;
  opacity: 0;
}

.picture img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform-origin: 50% 90%;
}

.selected .picture img {
  animation: hop 0.5s ease-out;
}

.playing .picture img {
  animation: ring 0.3s ease-in-out infinite;
}

.playing .picture::before {
  animation: wave 1.2s ease-out infinite;
}

.playing .picture::after {
  animation: wave 1.2s 0.6s ease-out infinite;
}

.name {
  font-size: 1.25rem;
  font-weight: 800;
}

.check {
  position: absolute;
  top: -14px;
  right: -14px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font-size: 22px;
  transform: scale(0);
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.selected .check {
  transform: scale(1);
}

@keyframes hop {
  30% {
    transform: translateY(-14px) scale(0.95, 1.08);
  }
  65% {
    transform: scale(1.1, 0.88);
  }
}

@keyframes ring {
  0%,
  100% {
    transform: rotate(-9deg);
  }
  50% {
    transform: rotate(9deg);
  }
}

@keyframes wave {
  0% {
    opacity: 0.7;
    transform: scale(0.9);
  }
  100% {
    opacity: 0;
    transform: scale(1.5);
  }
}

@media (max-width: 480px) {
  .sounds {
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }

  .themes {
    gap: 14px;
  }

  .picture {
    width: 88px;
    height: 88px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sound,
  .theme,
  .check {
    transition: none;
  }

  .theme-icon,
  .picture img,
  .picture::before,
  .picture::after {
    animation: none !important;
  }
}
</style>
