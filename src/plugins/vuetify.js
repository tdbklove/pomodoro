/**
 * plugins/vuetify.js
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Composables
import { createVuetify } from 'vuetify'
// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { zhHans, zhHant } from 'vuetify/locale'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    defaultTheme: 'system',
    // 顏色取自番茄圖片：果皮紅、葉子綠
    // bar 是導覽列的顏色，rest-bar 是休息時的導覽列
    // plank 是事項和鈴聲的小木板
    // rest 是休息時間的背景色
    themes: {
      light: {
        colors: {
          background: '#ffd7b1',
          'on-background': '#4a120f',
          surface: '#ffeedd',
          'on-surface': '#4a120f',
          primary: '#d92d25',
          'on-primary': '#ffffff',
          secondary: '#1f7a2a',
          'on-secondary': '#ffffff',
          rest: '#bfe0a0',
          'on-rest': '#123a18',
          bar: '#fff1e2',
          'on-bar': '#4a120f',
          plank: '#f0bd82',
          'on-plank': '#4a120f',
          'plank-edge': '#cc8446',
          'rest-bar': '#e4f3d3',
          'on-rest-bar': '#123a18',
        },
      },
      dark: {
        colors: {
          background: '#35110f',
          'on-background': '#ffe3cc',
          surface: '#4b1b17',
          'on-surface': '#ffe3cc',
          primary: '#ff6a60',
          'on-primary': '#35110f',
          secondary: '#7fd07f',
          'on-secondary': '#0f2e14',
          rest: '#143d1c',
          'on-rest': '#e2f5d3',
          bar: '#4b1b17',
          'on-bar': '#ffe3cc',
          plank: '#7a4a2a',
          'on-plank': '#ffe9d6',
          'plank-edge': '#4f2c16',
          'rest-bar': '#1d5229',
          'on-rest-bar': '#e2f5d3',
        },
      },
    },
  },
  locale: {
    locale: 'zhHant',
    messages: { zhHant },
  },
})
