<template>
  <div class="flex flex-col gap-2">
    <div class="h-[420px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :response="response"
        panels="response"
        view="pretty"
        response-view="pretty"
        :editable="false"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      美化视图下先<b>点击某行首的折叠箭头</b>选中该父节点 / 数组（节点会折叠并记下选中状态），随后在报文区<b>点击右键</b>，环形菜单底部会出现「JSONPath」项；XML 内容则显示「XPath」。弹窗中的表达式由选中节点路径自动反推，修改后结果实时求值预览，可复制。
    </p>
  </div>
</template>

<script setup lang="ts">
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const response = {
  contentType: 'application/json',
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({
    code: 0,
    data: {
      users: [
        { name: '张三', roles: ['admin', 'ops'], age: 28 },
        { name: '李四', roles: ['user'], age: 35 }
      ],
      total: 2
    }
  }, null, 2)
}
</script>
