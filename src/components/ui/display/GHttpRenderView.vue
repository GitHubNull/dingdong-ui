<template>
  <div class="g-http-view g-http-render-view" data-testid="g-http-render-view">
    <div v-if="!isHtml" class="g-http-view__banner" role="alert">
      {{ t('ui.httpViewer.render.notHtml') }}
    </div>
    <iframe
      v-else
      class="g-http-render-view__frame"
      sandbox=""
      :srcdoc="body"
      :title="t('ui.httpViewer.views.render')"
      data-testid="g-http-render-frame"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { splitHeadBody } from './httpUtils/httpTokenizer'
import { sniffContentType } from './httpUtils/httpSniff'

interface Props {
  content: string
}

const props = defineProps<Props>()
const { t } = useI18n()

// 渲染仅针对 body；sandbox 无 allow-scripts/allow-same-origin，禁止脚本与同源访问
const body = computed(() => splitHeadBody(props.content).body || props.content)
const isHtml = computed(() => sniffContentType(props.content).type === 'html')
</script>

<style scoped src="./GHttpView.styles.css"></style>
