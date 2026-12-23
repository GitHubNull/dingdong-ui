<template>
  <div class="flex flex-col gap-2">
    <div class="h-[430px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :response="response"
        panels="response"
        view="pretty"
        response-view="pretty"
        :editable="false"
        :word-wrap="false"
      />
    </div>
    <p class="m-0 text-xs text-gray-500" data-testid="demo-virtual-meta">
      响应共约 {{ lineCount }} 行（&gt; 2000 行阈值），且已关闭软换行（wordWrap=false），美化视图自动启用虚拟滚动，只渲染可视区附近行，滚动依旧顺滑。编辑态会禁用虚拟滚动（textarea 覆盖层需要完整行对齐）；开启软换行时行高不可预算，同样不启用。
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const items = Array.from({ length: 2200 }, (_, i) => ({
  id: i + 1,
  orderNo: `ORD-20261223-${String(880100 + i)}`,
  amount: (1280.5 + i * 3.17).toFixed(2),
  status: i % 5 === 0 ? 'manual_review' : 'passed'
}))

const content =
  'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nX-Total-Count: 2200\r\n\r\n' +
  JSON.stringify({ code: 0, data: { total: items.length, items } }, null, 2)

const response = { content, contentType: 'application/json' }
const lineCount = computed(() => content.split('\n').length)
</script>
