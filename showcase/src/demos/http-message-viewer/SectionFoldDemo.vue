<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2 text-xs text-gray-700">
      <span class="font-medium text-gray-500">快捷操作（等价于点击视图内工具条按钮）：</span>
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 hover:bg-gray-50"
        data-testid="demo-fold-header"
        @click="clickToggle('toggle-header-section')"
      >
        折叠 / 展开 Header
      </button>
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 hover:bg-gray-50"
        data-testid="demo-fold-body"
        @click="clickToggle('toggle-body-section')"
      >
        折叠 / 展开 Body
      </button>
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 hover:bg-gray-50"
        data-testid="demo-fold-collapse-all"
        @click="clickToggle('collapse-all')"
      >
        全部折叠（仅节点）
      </button>
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 hover:bg-gray-50"
        data-testid="demo-fold-expand-all"
        @click="clickToggle('expand-all')"
      >
        全部展开（含 Header / Body）
      </button>
    </div>
    <div class="h-[430px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        ref="viewerRef"
        :response="response"
        panels="response"
        view="pretty"
        response-view="pretty"
        :editable="false"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      视图顶部 pretty-section-bar 的「Header」「Body」两个开关相互独立（默认均展开，aria-expanded 标识）；Header 折叠后只保留起始状态行，Body 折叠隐藏全部正文行。「全部折叠」只作用于 JSON/XML 节点，不影响 Header/Body 开关；「全部展开」则同时展开三者。所有折叠只过滤显示行、保留原始行号，不改动报文数据。
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const viewerRef = ref<InstanceType<typeof GHttpMessageViewer> | null>(null)

const response = {
  contentType: 'application/json',
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nX-Request-Id: req-9f27c1ab\r\n\r\n' + JSON.stringify({
    code: 0,
    data: {
      users: Array.from({ length: 5 }, (_, i) => ({ id: i + 1, name: `用户${i + 1}`, roles: ['admin', 'user'], meta: { created: '2026-12-01', active: i % 2 === 0 } })),
      total: 5
    }
  }, null, 2)
}

function clickToggle(testid: string) {
  const root = (viewerRef.value as unknown as { $el?: HTMLElement } | undefined)?.$el
  root?.querySelector<HTMLElement>(`[data-testid="${testid}"]`)?.click()
}
</script>
