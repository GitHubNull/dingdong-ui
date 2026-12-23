<template>
  <div class="demo-gce-enhance">
    <div class="demo-gce-enhance__nav">
      <button
        v-for="tab in sections"
        :key="tab.key"
        type="button"
        class="demo-gce-enhance__nav-btn"
        :class="{ 'demo-gce-enhance__nav-btn--active': activeSection === tab.key }"
        @click="activeSection = tab.key"
      >
        {{ tab.label }}
      </button>
    </div>

    <section v-if="activeSection === 'fold'" class="demo-gce-enhance__panel">
      <div class="demo-gce-enhance__bar">
        <label class="demo-gce-enhance__label">
          语言
          <select v-model="foldLang" class="demo-gce-enhance__select">
            <option value="json">JSON</option>
            <option value="xml">XML</option>
            <option value="go">Go</option>
            <option value="js">JS</option>
          </select>
        </label>
        <label class="demo-gce-enhance__label">
          <input v-model="foldable" type="checkbox" /> 启用折叠（foldable）
        </label>
        <button type="button" class="demo-gce-enhance__btn" data-testid="demo-fold-collapse-all" @click="foldRef?.collapseAllFolds()">全部折叠</button>
        <button type="button" class="demo-gce-enhance__btn" data-testid="demo-fold-expand-all" @click="foldRef?.expandAllFolds()">全部展开</button>
      </div>
      <GCodeEditor
        ref="foldRef"
        :key="foldLang"
        v-model="foldSamples[foldLang]"
        :language="foldLang"
        :foldable="foldable"
        min-height="300px"
        max-height="360px"
      />
      <p class="demo-gce-enhance__hint">点击行号旁折叠箭头收缩对象/数组/函数/标签；搜索命中折叠区内容会自动展开定位，折叠不改写原始文本。</p>
    </section>

    <section v-else-if="activeSection === 'split'" class="demo-gce-enhance__panel">
      <div class="demo-gce-enhance__bar">
        <button type="button" class="demo-gce-enhance__btn" :class="{ 'demo-gce-enhance__btn--active': splitLayout === 'horizontal' }" @click="splitLayout = splitLayout === 'horizontal' ? 'off' : 'horizontal'">左右分屏</button>
        <button type="button" class="demo-gce-enhance__btn" :class="{ 'demo-gce-enhance__btn--active': splitLayout === 'vertical' }" @click="splitLayout = splitLayout === 'vertical' ? 'off' : 'vertical'">上下分屏</button>
        <span class="demo-gce-enhance__label" data-testid="demo-split-ratio-label">占比 {{ Math.round(splitRatio * 100) }} : {{ 100 - Math.round(splitRatio * 100) }}（拖中间分隔条，双击复位）</span>
        <label class="demo-gce-enhance__label">
          自定义锁定图标
          <select v-model="lockIcon" class="demo-gce-enhance__select">
            <option value="dd-lock">dd-lock（默认）</option>
            <option value="lock">FAS lock</option>
            <option value="unlock">FAS unlock</option>
          </select>
        </label>
      </div>
      <GCodeEditor
        v-model="splitCode"
        language="js"
        :split-layout="splitLayout"
        v-model:split-ratio="splitRatio"
        split-scroll-mode="linked"
        :split-lock-icon="lockIcon"
        split-lock-tooltip="参考屏已锁定：点击切回独立滚动"
        split-unlock-tooltip="点击锁定参考屏"
        min-height="300px"
        max-height="360px"
      />
      <p class="demo-gce-enhance__hint">上方可切换左右/上下分屏；分屏条内切换「双向联动 / 独立滚动 / 锁定参考屏」，锁定图标与提示文案通过 splitLockIcon / splitUnlockIcon / splitLockTooltip / splitUnlockTooltip 定制，两侧编辑共享同一文档。</p>
    </section>

    <section v-else-if="activeSection === 'hex'" class="demo-gce-enhance__panel">
      <div class="demo-gce-enhance__bar">
        <label class="demo-gce-enhance__label">前缀</label>
        <input v-model="hexFormat.prefix" class="demo-gce-enhance__input" placeholder="0x 或留空" />
        <label class="demo-gce-enhance__label">分隔符</label>
        <select v-model="hexFormat.separator" class="demo-gce-enhance__select">
          <option value=" ">空格</option>
          <option value=",">英文逗号</option>
          <option value=", ">逗号+空格</option>
          <option value="">无分隔相连</option>
        </select>
        <label class="demo-gce-enhance__label">
          <input v-model="hexFormat.uppercase" type="checkbox" /> 大写 hex
        </label>
        <button type="button" class="demo-gce-enhance__btn" @click="hexRef?.focus()">聚焦编辑器（Ctrl+A 后右键）</button>
      </div>
      <GCodeEditor
        ref="hexRef"
        v-model="hexCode"
        language="js"
        :hex-format="hexFormat"
        min-height="260px"
        max-height="360px"
      />
      <p class="demo-gce-enhance__hint">选中字符串后右键「编码转换 → Hex 编码」（支持按当前格式、0xff 0x01、0xff,0x01、ff 01、ff,01、ff01 六种预设与 Unhex 解码）；「大小写转换」支持转大写（Ctrl/Cmd+Shift+U）、转小写（Ctrl/Cmd+Shift+L）、首字母大写与反转大小写。</p>
    </section>

    <section v-else-if="activeSection === 'tabs'" class="demo-gce-enhance__panel">
      <div class="demo-gce-enhance__bar">
        <span class="demo-gce-enhance__label">标签数：{{ tabs.length }} / 5</span>
        <button type="button" class="demo-gce-enhance__btn" @click="addTabFromOutside">外部新增标签</button>
      </div>
      <GCodeEditor
        ref="tabsRef"
        v-model="tabsModel"
        v-model:tabs="tabs"
        v-model:active-tab-id="activeTabId"
        multi-tab
        language="js"
        min-height="260px"
        max-height="360px"
        @error="onEditorError"
      />
      <p class="demo-gce-enhance__hint">最多 5 个标签（双击标签名重命名，超限触发 error 事件）。Ctrl/Cmd+F 打开查找后勾选「所有标签」可跨标签过滤，点全部替换可一次性替换所有标签中的匹配。</p>
      <p v-if="tabError" class="demo-gce-enhance__error" data-testid="demo-tab-error">error 事件：{{ tabError }}</p>
    </section>

    <section v-else class="demo-gce-enhance__panel">
      <div class="demo-gce-enhance__bar">
        <label class="demo-gce-enhance__label">
          打开编码
          <select v-model="openEncoding" class="demo-gce-enhance__select" data-testid="demo-open-encoding">
            <option value="utf-8">UTF-8</option>
            <option value="utf-16le">UTF-16LE</option>
            <option value="gbk">GBK（仅读取）</option>
            <option value="latin1">Latin-1</option>
          </select>
        </label>
        <label class="demo-gce-enhance__label">
          另存编码
          <select v-model="saveEncoding" class="demo-gce-enhance__select" data-testid="demo-save-encoding">
            <option value="utf-8">UTF-8</option>
            <option value="utf-8-bom">UTF-8 BOM</option>
            <option value="utf-16le">UTF-16LE</option>
            <option value="utf-16be">UTF-16BE</option>
            <option value="latin1">Latin-1</option>
          </select>
        </label>
        <button type="button" class="demo-gce-enhance__btn" data-testid="demo-open-file" @click="ioRef?.openFile()">打开代码文件</button>
        <button type="button" class="demo-gce-enhance__btn" data-testid="demo-save-as" @click="ioRef?.saveAs()">另存为</button>
      </div>
      <GCodeEditor
        ref="ioRef"
        v-model="ioCode"
        :open-encoding="openEncoding"
        :save-encoding="saveEncoding"
        min-height="220px"
        max-height="300px"
        @open-file="onOpenFile"
        @save-as="onSaveAs"
      />
      <p class="demo-gce-enhance__hint">也可直接用工具栏的「导入 / 另存」按钮与旁边的编码下拉框。打开时 BOM 优先于所选编码；开启多标签后打开文件会自动新建标签。不支持 GBK 写出。</p>
      <ul class="demo-gce-enhance__log" data-testid="demo-io-log">
        <li v-for="(item, i) in ioLogs" :key="i">{{ item }}</li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GCodeEditor } from '../../../../src/components/ui'
import type { CodeEditorFileEncoding, CodeEditorOpenEncoding, CodeEditorTab } from '../../../../src/components/ui/types/form'

const sections = [
  { key: 'fold', label: '代码折叠' },
  { key: 'split', label: '分屏对照' },
  { key: 'hex', label: 'Hex 与大小写' },
  { key: 'tabs', label: '多标签与全局替换' },
  { key: 'io', label: '文件打开与另存' }
] as const
const activeSection = ref<(typeof sections)[number]['key']>('fold')

const foldLang = ref<'json' | 'xml' | 'go' | 'js'>('json')
const foldable = ref(true)
const foldRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
const foldSamples = ref<Record<'json' | 'xml' | 'go' | 'js', string>>({
  json: JSON.stringify({ user: { name: 'DingDong', roles: ['admin', 'tester'], profile: { age: 18 } }, list: [1, 2, 3] }, null, 2),
  xml: ['<root>', '  <user id="1">', '    <name>DingDong</name>', '    <tags><tag>a</tag><tag>b</tag></tags>', '  </user>', '</root>'].join('\n'),
  go: ['package main', '', 'func main() {', '\tif true {', '\t\tprintln("hello")', '\t}', '}', '', 'func helper() int {', '\treturn 42', '}'].join('\n'),
  js: ['export function sum(list) {', '  return list.reduce((acc, item) => {', '    return acc + item', '  }, 0)', '}', '', 'export const config = {', '  timeout: 3000', '}'].join('\n')
})

const splitLayout = ref<'off' | 'horizontal' | 'vertical'>('horizontal')
const splitRatio = ref(0.5)
const lockIcon = ref('dd-lock')
const splitCode = ref(Array.from({ length: 60 }, (_, i) => `const line${i + 1} = ${i + 1} // 第 ${i + 1} 行，用于观察滚动联动与锁定`).join('\n'))

const hexRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
const hexCode = ref('Ab中')
const hexFormat = ref({ prefix: '0x', separator: ' ', uppercase: false })

const tabs = ref<CodeEditorTab[]>([
  { id: 't1', label: 'alpha.js', content: 'const token = "shared-token"\nconsole.log(token)', language: 'js' },
  { id: 't2', label: 'beta.js', content: '// beta file\nexport const token = "shared-token"', language: 'js' }
])
const activeTabId = ref('t1')
const tabError = ref('')
let extraTabSeq = 3
const tabsModel = ref(tabs.value[0].content)
const tabsRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
function addTabFromOutside() {
  tabsRef.value?.addTab({ label: `外部${extraTabSeq}.js`, content: `// 外部新增第 ${extraTabSeq} 个文件\n` })
  extraTabSeq += 1
}
function onEditorError(message: string) {
  tabError.value = message
}

const ioRef = ref<InstanceType<typeof GCodeEditor> | null>(null)
const openEncoding = ref<CodeEditorOpenEncoding>('utf-8')
const saveEncoding = ref<CodeEditorFileEncoding>('utf-8')
const ioCode = ref('Hello 叮咚 — 测试另存编码')
const ioLogs = ref<string[]>([])
function onOpenFile(payload: { name: string; content: string; encoding: string }) {
  ioLogs.value.unshift(`open-file: ${payload.name}（${payload.encoding}，${payload.content.length} 字符）`)
}
function onSaveAs(payload: { name: string; encoding: string; bytes: Uint8Array }) {
  ioLogs.value.unshift(`save-as: ${payload.name}（${payload.encoding}，${payload.bytes.length} 字节）`)
}
</script>

<style scoped>
.demo-gce-enhance {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.demo-gce-enhance__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.demo-gce-enhance__nav-btn,
.demo-gce-enhance__btn {
  padding: 4px 10px;
  font-size: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #ffffff;
  color: #374151;
  cursor: pointer;
}
.demo-gce-enhance__nav-btn--active,
.demo-gce-enhance__btn--active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}
.demo-gce-enhance__panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-gce-enhance__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.demo-gce-enhance__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #4b5563;
}
.demo-gce-enhance__select,
.demo-gce-enhance__input {
  padding: 3px 6px;
  font-size: 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background: #ffffff;
  color: #1f2937;
}
.demo-gce-enhance__input {
  width: 88px;
}
.demo-gce-enhance__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: #6b7280;
}
.demo-gce-enhance__error {
  margin: 0;
  font-size: 12px;
  color: #dc2626;
}
.demo-gce-enhance__log {
  margin: 0;
  padding-left: 18px;
  font-size: 12px;
  color: #374151;
  max-height: 80px;
  overflow: auto;
}
</style>
