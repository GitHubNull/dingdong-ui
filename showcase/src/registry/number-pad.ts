import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GNumberPad',
  category: '基础',
  route: 'number-pad',
  intro: '数字键盘：0-9 数字输入面板，支持阿拉伯 / 中文简体 / 中文大写 / 古罗马数字字形显示。',
  importCode: `import { GNumberPad } from 'dingdong-ui'`,
  examples: [
    {
      title: '基本输入',
      description:
        'v-model 恒为阿拉伯数字串；`maxlength` 限长；退格与清空键内置；组件聚焦后可用实体键盘 0-9 / Backspace / Delete 操作。',
      component: () => import('../demos/basic/NumberPadBasic.vue'),
      code: () => import('../demos/basic/NumberPadBasic.vue?raw')
    },
    {
      title: '多字形显示',
      description:
        '`numerals` 切换键帽与显示屏字形：arabic / chinese / chinese-formal / roman；罗马字形下 0 显示为 N；无论哪种显示，v-model 始终是阿拉伯数字。',
      component: () => import('../demos/basic/NumberPadNumerals.vue'),
      code: () => import('../demos/basic/NumberPadNumerals.vue?raw')
    }
  ]
}

export default entry
