<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="customOnly" :label="t('替换为完全自定义菜单（contextMenu）', 'Replace with custom menu only (contextMenu)')" />
    </div>

    <GCodeEditor
      v-model="code"
      language="js"
      :context-menu="customOnly ? customMenu : undefined"
      :context-menu-extra="customOnly ? undefined : extraMenu"
      min-height="220px"
      max-height="320px"
    />

    <p class="demo-ce__hint">
      {{ t(
        'contextMenuExtra 在默认菜单后追加自定义项（本例：选中转大写、插入时间戳、5 级嵌套菜单）；contextMenu 提供时整体替换默认菜单。每项 action(context, api) 可拿到选区上下文并调用 api（getValue/setValue/insertText/replaceSelection/copy/openQr/focus）；icon 内置 undo/redo/cut/copy/paste/selectAll/code/qr/palette/bookmark；子菜单最多 5 级，超出视口自动翻转/平移防溢出。',
        'contextMenuExtra appends items after the default menu (here: uppercase selection, insert timestamp, a 5-level nested menu); providing contextMenu replaces the default menu entirely. Each action(context, api) receives the selection context and can call api methods (getValue/setValue/insertText/replaceSelection/copy/openQr/focus); icon accepts the built-in keys undo/redo/cut/copy/paste/selectAll/code/qr/palette/bookmark; submenus nest up to 5 levels and flip/shift automatically to avoid viewport overflow.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'
import type { CodeEditorMenuItem } from '../../../../src/components/ui/types/form'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const code = ref(`// 右键：默认菜单后追加了自定义项
export function greet(name) {
  const message = 'hello ' + name
  return message.toUpperCase()
}`)
const customOnly = ref(false)

const extraMenu = computed<CodeEditorMenuItem[]>(() => [
  {
    id: 'uppercase',
    label: t('选中转大写', 'Uppercase selection'),
    icon: 'code',
    action: (ctx, api) => {
      if (!ctx.hasSelection) return
      const upper = ctx.selection.toUpperCase()
      const next = ctx.value.slice(0, ctx.selectionStart) + upper + ctx.value.slice(ctx.selectionEnd)
      api.setValue(next, ctx.selectionStart + upper.length, ctx.selectionStart + upper.length)
    }
  },
  {
    id: 'timestamp',
    label: t('插入时间戳', 'Insert timestamp'),
    icon: 'code',
    action: (_ctx, api) => api.insertText(new Date().toISOString())
  },
  {
    id: 'levels',
    label: t('五级菜单演示', 'Five-level menu demo'),
    icon: 'bookmark',
    children: [
      {
        label: t('第 2 级', 'Level 2'),
        children: [
          {
            label: t('第 3 级', 'Level 3'),
            children: [
              {
                label: t('第 4 级', 'Level 4'),
                children: [
                  {
                    label: t('第 5 级：插入标记', 'Level 5: insert mark'),
                    action: (_ctx, api) => api.insertText(' /* L5 */')
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
])

const customMenu = computed<CodeEditorMenuItem[]>(() => [
  {
    id: 'header',
    label: t('插入注释头', 'Insert comment header'),
    icon: 'code',
    action: (_ctx, api) => api.insertText('// dingdong-ui code editor\n')
  },
  {
    id: 'copy-all',
    label: t('复制全部代码', 'Copy all code'),
    icon: 'copy',
    action: (_ctx, api) => { void api.copy(api.getValue()) }
  }
])
</script>

<style scoped>
.demo-ce {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-ce__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
