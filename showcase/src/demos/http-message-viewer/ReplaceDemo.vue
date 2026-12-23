<template>
  <div class="flex flex-col gap-2">
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        v-model:request="request"
        panels="request"
        view="raw"
        :editable="true"
        :search-defaults="{ caseSensitive: false, regex: false, wholeWord: false }"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      底部搜索栏展开后，输入框下方是替换行：左侧替换文本框，右侧 5 个纯图标按钮依次为「全文 / 选区」范围切换、替换上一个、替换下一个、替换当前、全部替换。勾选齿轮里的「正则」后替换文本支持 <code>$1</code>–<code>$99</code> 与 <code>$&amp;</code> 捕获组引用；不勾选时按字面量替换。
    </p>
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 hover:bg-gray-50"
        data-testid="demo-replace-reset"
        @click="resetRequest"
      >
        还原示例报文
      </button>
      <span class="text-gray-500" data-testid="demo-update-count">已接收 update:request 次数：{{ updateCount }}</span>
    </div>
    <pre class="m-0 max-h-32 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-2 text-xs text-gray-700" data-testid="demo-req-preview">{{ request.content }}</pre>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const INITIAL_REQUEST =
  'POST /api/search HTTP/1.1\r\nHost: api.example.com\r\nContent-Type: application/json\r\nConnection: keep-alive\r\n\r\n' +
  'foo bar foo-bar foobar\nid=12 id=34 id=56\nfoo Foo foo'

const request = ref<{ content: string }>({ content: INITIAL_REQUEST })
const updateCount = ref(0)
watch(request, () => { updateCount.value += 1 }, { deep: true })

function resetRequest() {
  request.value = { content: INITIAL_REQUEST }
}
</script>
