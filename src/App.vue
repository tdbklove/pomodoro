<template>
  <v-app :class="`bg-${sceneColor}`">
    <v-app-bar :class="{ resting: time.isBreakTime }" :color="time.isBreakTime ? 'rest-bar' : 'bar'" flat>
      <v-container class="d-flex align-center">
        <v-app-bar-title>
          <router-link class="brand" to="/">
            <img alt="番茄鐘首頁" :src="imgIcon" />
            <span>番茄鐘</span>
          </router-link>
        </v-app-bar-title>

        <v-btn v-for="link in links" :key="link.to" class="nav-btn" rounded="pill" :prepend-icon="link.icon" :to="link.to">
          {{ link.text }}
        </v-btn>
      </v-container>
    </v-app-bar>

    <v-main>
      <!-- Component 代表目前應該顯示的頁面元件 -->
      <router-view v-slot="{ Component }">
        <!--
          keep-alive 被包住的內容不會被銷毀
          include 指定要保留的元件名稱
        -->
        <!-- component 動態元件，用 is 定義顯示什麼元件 -->
        <keep-alive include="index">
          <component :is="Component" />
        </keep-alive>
      </router-view>
    </v-main>

    <v-footer app :color="sceneColor" class="justify-center">
      <small>
        番茄圖示改作自 Mozilla 的
        <a href="https://github.com/mozilla/fxemoji" rel="noopener" target="_blank">FxEmojis</a>，採用
        <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener" target="_blank">CC BY 4.0</a>
        授權
      </small>
    </v-footer>
  </v-app>
</template>

<script setup>
import { computed, nextTick, watch } from 'vue'
import { useTheme } from 'vuetify'
import imgIcon from '@/assets/icon.png'
import { useSettingsStore } from '@/stores/settings'
import { useTimeStore } from '@/stores/time'

const time = useTimeStore()
const settings = useSettingsStore()
const theme = useTheme()

// 套用設定頁選擇的外觀，immediate 讓一打開網站就是選好的顏色
watch(() => settings.theme, (name) => theme.change(name), { immediate: true })

// 切換深淺色時先關掉漸變，不然多層元件的漸變會疊在一起，文字要過一秒才看得清楚
watch(theme.name, async () => {
  const root = document.documentElement
  root.classList.add('theme-switching')
  await nextTick()
  // 讀取高度會讓瀏覽器立刻套用新顏色，之後才恢復漸變
  void root.offsetHeight
  root.classList.remove('theme-switching')
})

// 休息時間整個網站換成綠色
const sceneColor = computed(() => (time.isBreakTime ? 'rest' : 'background'))

const links = [
  { icon: 'mdi-home', to: '/', text: '首頁' },
  { icon: 'mdi-format-list-checkbox', to: '/list', text: '事項' },
  { icon: 'mdi-cog', to: '/settings', text: '設定' },
]
</script>

<style scoped>
/* 讓 icon 放大時不會被標題區塊裁掉 */
.v-app-bar-title :deep(.v-toolbar-title__placeholder),
.v-app-bar-title {
  overflow: visible;
}

.brand {
  display: flex;
  width: fit-content;
  align-items: center;
  gap: 8px;
  border-radius: 99px;
  color: inherit;
  text-decoration: none;
}

.brand:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 2px;
}

.brand img {
  width: 36px;
  height: 36px;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.brand:hover img {
  transform: rotate(-15deg) scale(1.1);
}

/* 目前所在的頁面用重點色標示，工作時紅色、休息時綠色 */
.nav-btn.v-btn--active {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.resting .nav-btn.v-btn--active {
  background: rgb(var(--v-theme-secondary));
  color: rgb(var(--v-theme-on-secondary));
}

.nav-btn.v-btn--active :deep(.v-btn__overlay) {
  opacity: 0;
}

@media (max-width: 480px) {
  .nav-btn {
    padding-inline: 10px;
  }
}

/* 很窄的螢幕只留 icon */
@media (max-width: 359px) {
  .brand span {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .brand img {
    transition: none;
  }
}
</style>
