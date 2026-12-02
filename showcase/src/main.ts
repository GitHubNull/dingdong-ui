import { createApp } from 'vue'
import App from './App.vue'
import { i18n } from '../../src/i18n'
import '../../styles.css'

createApp(App).use(i18n).mount('#app')
