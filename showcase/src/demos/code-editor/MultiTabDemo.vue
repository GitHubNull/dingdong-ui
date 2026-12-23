<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <span class="demo-ce__label">{{ t('标签数', 'Tabs') }}：{{ tabs.length }} / 5</span>
      <button type="button" class="demo-ce__btn" @click="addTabFromOutside">{{ t('外部新增标签（expose addTab）', 'Add tab from outside (expose addTab)') }}</button>
      <button type="button" class="demo-ce__btn" data-testid="demo-switch-tab" @click="editorRef?.switchTab('t1')">{{ t('切回第一个标签（switchTab）', 'Back to first tab (switchTab)') }}</button>
      <button type="button" class="demo-ce__btn" data-testid="demo-close-tab" @click="editorRef?.closeTab(activeTabId)">{{ t('关闭当前标签（closeTab）', 'Close current tab (closeTab)') }}</button>
      <button type="button" class="demo-ce__btn" @click="openCrossTabSearch">{{ t('跨标签搜索（Ctrl+F 后勾选「所有标签」）', 'Cross-tab search (Ctrl+F, then enable "All tabs")') }}</button>
    </div>

    <GCodeEditor
      ref="editorRef"
      v-model="model"
      v-model:tabs="tabs"
      v-model:active-tab-id="activeTabId"
      multi-tab
      language="js"
      min-height="240px"
      max-height="340px"
      @error="onError"
    />

    <p v-if="errorMsg" class="demo-ce__error" data-testid="demo-tab-error">error 事件：{{ errorMsg }}</p>

    <p class="demo-ce__hint">
      {{ t(
        'multiTab 开启标签栏（传入非空 tabs 也会自动开启），标签数硬封顶 5（maxTabs 默认 5，超出的新增被拒绝并 emit error）；支持新增、切换、关闭（至少保留 1 个）与双击标签名重命名，标签内容与 modelValue 双向同步。Ctrl+F 打开查找后勾选「所有标签」可跨全部标签过滤，结果列表逐条点击即自动切换到对应标签、展开折叠并定位选中该处，也支持跨标签单处替换与全部替换。expose 的 addTab(init?) / switchTab(id) / closeTab(id) 可在标签栏外编程管理标签（见上方按钮），closeTab 传当前活动 id 即关闭当前标签。',
        'multiTab shows the tab bar (a non-empty tabs prop also enables it); the tab count is hard-capped at 5 (maxTabs default 5 — extra adds are rejected with an error emit). Tabs support add, switch, close (at least one remains) and double-click rename, with content two-way synced to modelValue. Open find with Ctrl+F and enable "All tabs" to search across every tab: clicking any result jumps to that tab, expands folds and selects the match; per-match replace and replace-all across tabs are also supported. The addTab(init?) / switchTab(id) / closeTab(id) exposes manage tabs programmatically (see the buttons above) — pass the active id to closeTab to close the current tab.'
      ) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GCodeEditor } from '../../../../src/components/ui/form/index.ts'
import type { CodeEditorTab } from '../../../../src/components/ui/types/form'

const editorRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
const tabs = ref<CodeEditorTab[]>([
  { id: 't1', label: 'alpha.js', content: 'const token = "shared-token"\nconsole.log(token)', language: 'js' },
  { id: 't2', label: 'beta.js', content: '// beta file\nexport const token = "shared-token"', language: 'js' },
  { id: 't3', label: 'gamma.js', content: '// gamma file\nconst token = "local-only"', language: 'js' }
])
const activeTabId = ref('t1')
const model = ref(tabs.value[0].content)
const errorMsg = ref('')
let seq = 4

function addTabFromOutside(): void {
  editorRef.value?.addTab({ label: `外部${seq}.js`, content: `// 外部新增第 ${seq} 个文件\nconst token = "shared-token"` })
  seq += 1
}
function openCrossTabSearch(): void {
  editorRef.value?.openSearch()
}
function onError(message: string): void {
  errorMsg.value = message
}
const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}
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
  gap: 8px;
}
.demo-ce__label {
  font-size: 12px;
  color: rgb(var(--c-gray-600, 75 85 99));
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
.demo-ce__error {
  margin: 0;
  font-size: 12px;
  color: rgb(var(--c-red-600, 220 38 38));
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
