<template>
  <div class="demo-ce">
    <div class="demo-ce__bar">
      <GCheckbox v-model="showMinimap" :label="t('显示小地图', 'Show minimap')" />
      <span class="demo-ce__tip">{{ t('内容已超出可视高度，可拖右侧滑块', 'Content overflows the viewport — drag the right slider') }}</span>
    </div>

    <GCodeEditor
      v-model="code"
      language="js"
      :show-minimap="showMinimap"
      min-height="220px"
      max-height="300px"
    />

    <p class="demo-ce__hint">
      {{ t(
        '小地图按语法高亮 token 着色并带行形状底条；宽度桌面 62px、视口 ≤640px 时收窄为 42px。内容超出可视高度才显示视口滑块：点击滑块外区域滑块居中跳转，按住拖动保持抓取偏移不瞬移；无溢出时滑块隐藏、不响应拖动。',
        'The minimap colors tokens like the editor with line-shaped bars; width is 62px on desktop and 42px at ≤640px viewport. The viewport slider appears only when content overflows: clicking outside it jumps with the slider centered, dragging keeps the grab offset (no jumping); without overflow the slider is hidden and inert.'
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

const showMinimap = ref(true)
const code = ref(Array.from({ length: 120 }, (_, i) => {
  const n = i + 1
  if (n % 10 === 1) return `// ===== 区块 ${(i / 10) + 1} =====`
  return `const value${n} = compute(${n}) // line ${n} for minimap scrolling`
}).join('\n'))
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
.demo-ce__tip {
  font-size: 12px;
  color: rgb(var(--c-gray-400, 156 163 175));
}
.demo-ce__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgb(var(--c-gray-500, 107 114 128));
}
</style>
