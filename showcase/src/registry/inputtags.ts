import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GInputTags',
  category: '表单',
  route: 'inputtags',
  intro: '标签输入：分隔符、建议、数量限制、自定义模板与表单状态；含 Float Label / Ifta Label / Forms 等价适配。',
  importCode: `import { GInputTags } from 'dingdong-ui'`,
  examples: [
    {
      title: '基础',
      group: '基础',
      description: '对齐官方 Basic：输入回车生成标签。',
      component: () => import('../demos/inputtags/InputTagsBasic.vue'),
      code: () => import('../demos/inputtags/InputTagsBasic.vue?raw')
    },
    {
      title: '分隔符',
      group: '基础',
      description: '对齐官方 Delimiter：separator 分隔符拆分标签。',
      component: () => import('../demos/inputtags/InputTagsDelimiter.vue'),
      code: () => import('../demos/inputtags/InputTagsDelimiter.vue?raw')
    },
    {
      title: '数量限制',
      group: '基础',
      description: '对齐官方 Max：max 限制标签数量。',
      component: () => import('../demos/inputtags/InputTagsMax.vue'),
      code: () => import('../demos/inputtags/InputTagsMax.vue?raw')
    },
    {
      title: '自定义模板',
      group: '基础',
      description: '对齐官方 Template：item 插槽自定义标签内容。',
      component: () => import('../demos/inputtags/InputTagsTemplate.vue'),
      code: () => import('../demos/inputtags/InputTagsTemplate.vue?raw')
    },
    {
      title: '输入建议',
      group: '基础',
      description: '对齐官方 Typeahead：输入时建议下拉。',
      component: () => import('../demos/inputtags/InputTagsTypeahead.vue'),
      code: () => import('../demos/inputtags/InputTagsTypeahead.vue?raw')
    },
    {
      title: '允许重复',
      group: '行为',
      description: '对齐官方 Allow Duplicate：allowDuplicate 允许重复标签。',
      component: () => import('../demos/inputtags/InputTagsAllowDuplicate.vue'),
      code: () => import('../demos/inputtags/InputTagsAllowDuplicate.vue?raw')
    },
    {
      title: '分组展示',
      group: '行为',
      description: '已有示例：分组标签展示。',
      component: () => import('../demos/inputtags/InputTagsGrouped.vue'),
      code: () => import('../demos/inputtags/InputTagsGrouped.vue?raw')
    },
    {
      title: '事件',
      group: '行为',
      description: '对齐官方 Events：添加 / 移除标签事件日志。',
      component: () => import('../demos/inputtags/InputTagsEvents.vue'),
      code: () => import('../demos/inputtags/InputTagsEvents.vue?raw')
    },
    {
      title: '填充样式',
      group: '状态',
      description: '对齐官方 Filled：filled 填充样式。',
      component: () => import('../demos/inputtags/InputTagsFilled.vue'),
      code: () => import('../demos/inputtags/InputTagsFilled.vue?raw')
    },
    {
      title: '禁用',
      group: '状态',
      description: '对齐官方 Disabled：disabled 只读展示。',
      component: () => import('../demos/inputtags/InputTagsDisabled.vue'),
      code: () => import('../demos/inputtags/InputTagsDisabled.vue?raw')
    },
    {
      title: '无效态',
      group: '状态',
      description: '对齐官方 Invalid：invalid 校验样式。',
      component: () => import('../demos/inputtags/InputTagsInvalid.vue'),
      code: () => import('../demos/inputtags/InputTagsInvalid.vue?raw')
    },
    {
      title: '浮动标签',
      group: '表单适配',
      description: '等价适配官方 Float Label：GFormItem 浮动标签布局（不新增库组件）。',
      component: () => import('../demos/inputtags/InputTagsFloatLabel.vue'),
      code: () => import('../demos/inputtags/InputTagsFloatLabel.vue?raw')
    },
    {
      title: 'Ifta 标签',
      group: '表单适配',
      description: '等价适配官方 Ifta Label：inputt 内联标签布局（不新增库组件）。',
      component: () => import('../demos/inputtags/InputTagsIftaLabel.vue'),
      code: () => import('../demos/inputtags/InputTagsIftaLabel.vue?raw')
    },
    {
      title: '表单集成',
      group: '表单适配',
      description: '等价适配官方 Forms：GForm + GValidation 校验流程。',
      component: () => import('../demos/inputtags/InputTagsForms.vue'),
      code: () => import('../demos/inputtags/InputTagsForms.vue?raw')
    }
  ]
}

export default entry
