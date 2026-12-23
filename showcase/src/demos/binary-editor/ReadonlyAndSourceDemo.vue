<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>初次读取有 250ms 模拟等待；网格刷新后，首行是 LAZY-SOURCE。未加载页不能覆写。</li>
      <li>点「末尾」读取尾页，再返回开头：已读页不重复请求。这里小地图关闭，避免采样触发额外读取。</li>
      <li>取消只读后修改首字节，观察宿主 write 日志；勾选失败并重建数据源，再取消失败重建以重试。</li>
    </ol>
    <div class="flex flex-wrap items-center gap-3">
      <label class="flex items-center gap-2"><input v-model="readonly" type="checkbox" />只读</label>
      <label class="flex items-center gap-2"><input v-model="failRead" type="checkbox" />模拟读取失败</label>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="rebuild">重建数据源 / 重试</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(backing.length - 1)">末尾</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(0)">开头</button>
    </div>
    <GBinaryEditor ref="editor" :source="source" :readonly="readonly" :show-inspector="false" :show-minimap="false" class="h-[320px]" />
    <p role="status">{{ hostStatus }}；读取 {{ readCalls }} 次，写回 {{ writeCalls }} 次；大小 {{ backing.length }} B。</p>
    <ul class="list-disc break-all pl-5"><li v-for="(line, i) in log" :key="i">{{ line }}</li></ul>
    <p>使用场景：宿主按页访问文件。这里 write 只写模拟内存，不代表落盘；失败反馈和重试由宿主负责，source 优先于 v-model。</p>
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinaryDataSource } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const readonly = ref(true)
const failRead = ref(false)
const readCalls = ref(0)
const writeCalls = ref(0)
const hostStatus = ref('等待宿主读取')
const log = ref<string[]>([])
const backing = Uint8Array.from({ length: 16384 }, (_, i) => i & 0xff)
backing.set(new TextEncoder().encode('LAZY-SOURCE'), 0)

function createSource(): BinaryDataSource {
  return {
    size: () => backing.length,
    read: async (offset, length) => {
      readCalls.value++
      log.value = [`read(${offset}, ${length})`, ...log.value].slice(0, 6)
      hostStatus.value = '宿主正在读取'
      await new Promise((resolve) => setTimeout(resolve, 250))
      if (failRead.value) {
        hostStatus.value = '宿主读取失败：取消失败后重建数据源重试'
        throw new Error('模拟宿主读取失败')
      }
      hostStatus.value = '读取完成'
      return backing.slice(offset, offset + length)
    },
    write: (offset, bytes) => {
      writeCalls.value++
      backing.set(bytes, offset)
      log.value = [`write(${offset}, ${bytes.length} B) · 仅写模拟内存`, ...log.value].slice(0, 6)
    }
  }
}

const source = shallowRef(createSource())
function rebuild() {
  source.value = createSource()
}
</script>
