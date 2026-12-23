<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="autoHide" :label="t('searchAutoHide（未固定失焦自动收起）', 'searchAutoHide (collapse on blur unless pinned)')" />
      <GCheckbox v-model="horizontalNav" :label="t('searchNavigation=horizontal（←/→ 导航）', 'searchNavigation=horizontal (←/→ navigation)')" />
      <button type="button" class="demo-ce__btn" @click="editorRef?.openSearch()">{{ t('打开查找（expose openSearch）', 'Open find (expose openSearch)') }}</button>
    </div>

    <GCodeEditor
      ref="editorRef"
      v-model="code"
      language="js"
      :search-auto-hide="autoHide"
      :search-navigation="horizontalNav ? 'horizontal' : 'vertical'"
      min-height="220px"
      max-height="320px"
    />

    <p class="demo-ce__hint">
      {{ t(
        'Ctrl/Cmd+F 打开查找、Ctrl/Cmd+H 打开替换；面板默认三行（查找、选项、替换），可收起为单行，图钉固定后不再自动隐藏。支持大小写敏感、全词、正则（非法正则有状态提示），正则替换支持 $1、$&、$$、$<name>；「选区内」开启时捕获当前选区仅在范围内替换，无选区会提示并禁用替换。',
        'Ctrl/Cmd+F opens find, Ctrl/Cmd+H opens replace; the panel shows 3 rows (find, options, replace), collapses to one row, and the pin stops auto-hiding. Case-sensitive, whole-word and regex modes are supported (invalid regex shows a status hint); regex replacement supports $1, $&, $$, $<name>. With "in selection" on, the current selection is captured and replace stays inside it — with no selection it warns and disables replacing.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const editorRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
const autoHide = ref(false)
const horizontalNav = ref(false)
const code = ref(`const apiToken = 'demo-token'
const refreshToken = 'demo-token'
const headerToken = 'x-demo-token'

function send(url, token) {
  // 把 demo-token 换成 $1 捕获试试：查找 demo-(\\w+)，替换 <$1>
  return request(url, { Authorization: 'Bearer ' + token })
}

const tail = 'demo-token'`)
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
.demo-ce__btn {
  padding: 4px 10px;
  font-size: 12px;
  border: 1px solid rgb(var(--c-gray-300, 209 213 219));
  border-radius: 6px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-gray-700, 55 65 81));
  cursor: pointer;
}
.demo-ce__btn:hover {
  background: rgb(var(--c-gray-50, 249 250 251));
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
