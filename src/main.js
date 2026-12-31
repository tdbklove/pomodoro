/**
 * main.js
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Composables
import { createApp } from 'vue'

// Plugins
import { registerPlugins } from '@/plugins'

// Components
import App from './App.vue'

// Styles
import 'unfonts.css'
import '@fontsource-variable/chiron-goround-tc/wght.css'
import '@/styles/main.css'

const app = createApp(App)

registerPlugins(app)

app.mount('#app')
