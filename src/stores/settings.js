// Utilities
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ALARMS } from '@/constants/alarms'

export const useSettingsStore = defineStore('settings', () => {
  // 使用者選擇的鈴聲 id
  const selectedAlarmId = ref(1)

  // 外觀：system 跟隨系統、light 淺色、dark 深色
  const theme = ref('system')

  // 動態取得使用者選擇的鈴聲
  const selectedAlarm = computed(() => {
    return ALARMS.find((alarm) => {
      return alarm.id === selectedAlarmId.value
    })
  })
  return {
    selectedAlarmId,
    selectedAlarm,
    theme,
  }
}, {
  persist: {
    key: 'pomodoro-settings',
  }
})
