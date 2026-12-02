import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GAvatar',
  category: '展示',
  route: 'avatar',
  intro: '头像：图片或文字的用户头像。',
  importCode: `import { GAvatar } from 'dingdong-ui'`,
  examples: [
    {
      title: '渲染优先级与尺寸',
      description:
        '`src` 图片优先、加载失败回退文字；`text` 取词首字母，`icon` 走图标映射，缺省显示用户图标；`size` 支持 small / medium / large 或像素数字，`shape` 切换圆形与方形，`backgroundColor` / `color` 自定义配色。',
      component: () => import('../demos/legacy/GAvatar.vue'),
      code: () => import('../demos/legacy/GAvatar.vue?raw')
    }
  ]
}

export default entry
