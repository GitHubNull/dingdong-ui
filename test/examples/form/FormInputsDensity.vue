<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import GSearchInput from '../../../src/components/ui/form/GSearchInput.vue'
import GCodeEditor from '../../../src/components/ui/form/GCodeEditor.vue'
import GColumnConfigEditor from '../../../src/components/ui/form/GColumnConfigEditor.vue'
import GInputTags from '../../../src/components/ui/form/GInputTags.vue'
// 此组件仅使用深路径，不扩展 form barrel。
import GSimpleColorPicker from '../../../src/components/ui/form/GSimpleColorPicker.vue'
import { useDensity } from '../../../src/composables/useDensity'
import type { ContainerDensity, ControlDensity } from '../../../src/components/ui/types/density'

const containers = [
  { value: 'tight', label: '瘦皱' }, { value: 'compact', label: '瘦小' },
  { value: 'normal', label: '健壮' }, { value: 'relaxed', label: '丰满' },
  { value: 'loose', label: '丰硕' }
] as const
const controls = [
  { value: 'xxs', label: '超小' }, { value: 'xs', label: '特小' },
  { value: 'sm', label: '小' }, { value: 'md', label: '中' },
  { value: 'lg', label: '大' }, { value: 'xl', label: '特大' },
  { value: 'xxl', label: '超大' }
] as const
const containerDensity = ref<ContainerDensity>()
const controlDensity = ref<ControlDensity>()
useDensity(() => containerDensity.value, 'container', 'form-inputs-density-example')
const query = ref('')
const searchOptions = ref({ regex: false, caseSensitive: false, wholeWord: false })
const searches = ref<string[]>([])
function searched(value: string, options: typeof searchOptions.value) {
  searches.value = [`${JSON.stringify(value)} · ${JSON.stringify(options)}`, ...searches.value].slice(0, 4)
}
const source = ref('const message = "普通文字"\nconsole.log(message)\n// 点击不同文本行，观察 line-change')
const theme = ref<'light' | 'dark'>('light')
const readonly = ref(false)
const activeLine = ref(1)
const lineEvents = ref(0)
function lineChanged(line: number) { activeLine.value = line; lineEvents.value++ }
const columns = [
  { key: 'name', label: '名称', description: '必选列，不可隐藏' },
  { key: 'status', label: '状态', description: '切换下方可见列结果' },
  { key: 'owner', label: '负责人' }
]
const visibleColumns = reactive<Record<string, boolean>>({ name: true, status: true, owner: false })
const visibleLabels = computed(() => columns.filter(column => visibleColumns[column.key]).map(column => column.label).join('、'))
function toggleColumn(key: string, event: Event) { visibleColumns[key] = (event.target as HTMLInputElement).checked }
const tags = ref(['Vue'])
const tagChoices = ['Vue', 'TypeScript', 'Tailwind', 'Vite', 'Vitest']
const suggestions = ref(tagChoices)
const color = ref<string | null>('#4444ff')
</script>

<template>
  <div class="density-demo">
    <div class="density-demo__selectors">
      <label>继承容器密度
        <select v-model="containerDensity" data-density-select="container">
          <option :value="undefined">未设置（旧外观）</option>
          <option v-for="item in containers" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
      <label>控件七档覆盖
        <select v-model="controlDensity" data-density-select="control">
          <option :value="undefined">未设置（继承；无继承时旧外观）</option>
          <option v-for="item in controls" :key="item.value" :value="item.value">{{ item.label }} · {{ item.value }}</option>
        </select>
      </label>
    </div>
    <section>
      <h4>GSearchInput · 受控 searchOptions 与防抖搜索</h4>
      <GSearchInput v-model="query" v-model:search-options="searchOptions" data-density-target="GSearchInput" :density="controlDensity" label="搜索内容" :debounce="400" @search="searched" @clear="searches = ['已清空（不应稍后收到旧搜索）', ...searches].slice(0, 4)" />
      <div class="density-demo__selectors">
        <label><input v-model="searchOptions.regex" type="checkbox">外部：正则</label>
        <label><input v-model="searchOptions.caseSensitive" type="checkbox">外部：区分大小写</label>
        <label><input v-model="searchOptions.wholeWord" type="checkbox">外部：全词匹配</label>
      </div>
      <p>输入后按 Enter 立即搜索；快速输入后清空，检查有无迟到事件。设置面板与外部复选框应双向同步。</p>
      <ol aria-live="polite"><li v-for="(entry, index) in searches" :key="index">{{ entry }}</li></ol>
    </section>
    <section>
      <h4>GCodeEditor · 活动行、只读与主题</h4>
      <div class="density-demo__selectors">
        <label>主题<select v-model="theme"><option value="light">明亮</option><option value="dark">暗色</option></select></label>
        <label><input v-model="readonly" type="checkbox">只读（Tab 不修改内容）</label>
        <output aria-live="polite">活动行：{{ activeLine }}；line-change：{{ lineEvents }} 次</output>
      </div>
      <GCodeEditor v-model="source" data-density-target="GCodeEditor" :density="controlDensity" :theme="theme" :readonly="readonly" :font-size="14" :line-height="22" max-height="240px" @line-change="lineChanged" />
    </section>
    <div class="density-demo__grid">
      <section>
        <h4>GColumnConfigEditor · 真实列开关</h4>
        <GColumnConfigEditor data-density-target="GColumnConfigEditor" :density="controlDensity" :columns="columns" :visible-columns="visibleColumns" :required-columns="['name']" @toggle="toggleColumn" />
        <output>当前可见：{{ visibleLabels }}</output>
      </section>
      <section>
        <h4>GInputTags · 输入、建议与移除</h4>
        <GInputTags v-model="tags" data-density-target="GInputTags" :density="controlDensity" :suggestions="suggestions" placeholder="输入标签后回车" aria-label="技术标签" fluid @complete="({ query: term }) => suggestions = tagChoices.filter(item => item.toLowerCase().includes(term.toLowerCase()))" />
        <output>标签：{{ tags.join('、') || '（空）' }}</output>
        <h4>GSimpleColorPicker（深路径）</h4>
        <GSimpleColorPicker v-model="color" data-density-target="GSimpleColorPicker" :density="controlDensity" title="选择示例颜色" />
        <div class="density-demo__swatch" :style="{ borderColor: color || '#cbd5e1' }">选中色值：{{ color || '未设置' }}</div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.density-demo { display: grid; gap: 20px; min-width: 0; font-size: 14px; }
.density-demo__selectors { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 8px 0; }
label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
select { max-width: 100%; padding: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
.density-demo__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 20px; }
h4 { margin: 0 0 10px; font-weight: 600; }
output { display: block; margin: 8px 0 16px; }
p, ol { color: #64748b; overflow-wrap: anywhere; }
ol { margin: 8px 0; padding-left: 20px; }
.density-demo__swatch { margin-top: 12px; padding: 8px; border-left: 8px solid; overflow-wrap: anywhere; }
</style>
