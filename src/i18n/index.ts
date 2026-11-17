import { createI18n } from 'vue-i18n'

import zhCommon from './messages/zh-CN/common.json'
import zhUI from './messages/zh-CN/ui.json'
import enCommon from './messages/en-US/common.json'
import enUI from './messages/en-US/ui.json'

export const messages = {
  'zh-CN': { ...zhCommon, ...zhUI },
  'en-US': { ...enCommon, ...enUI }
}

export const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'en-US',
  messages
})
