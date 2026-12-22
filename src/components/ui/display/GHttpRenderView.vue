<template>
  <div
    class="g-http-view g-http-render-view"
    :style="rootStyle"
    data-testid="g-http-render-view"
  >
    <div class="g-http-render-view__toolbar">
      <div class="g-http-render-view__toolbar-left">
        <div class="g-http-render-view__mode-group" role="group">
          <button
            type="button"
            class="g-http-render-view__mode-btn"
            :class="{ 'g-http-render-view__mode-btn--active': viewMode === 'iframe' }"
            :title="t('request.viewer.iframePreview')"
            data-testid="render-mode-preview"
            @click="viewMode = 'iframe'"
          >
            <DdEye size="14" />
            {{ t('request.viewer.preview') }}
          </button>
          <button
            type="button"
            class="g-http-render-view__mode-btn"
            :class="{ 'g-http-render-view__mode-btn--active': viewMode === 'source' }"
            :title="t('request.viewer.source')"
            data-testid="render-mode-source"
            @click="viewMode = 'source'"
          >
            <DdCode size="14" />
            {{ t('request.viewer.sourceShort') }}
          </button>
        </div>
        <div v-if="renderInfo" class="g-http-render-view__info">
          <span class="g-http-render-view__info-badge g-http-render-view__info-badge--type">{{ renderInfo.contentType }}</span>
          <span class="g-http-render-view__info-badge">{{ formatSize(renderInfo.size) }}</span>
        </div>
      </div>
      <div class="g-http-render-view__toolbar-actions">
        <button
          type="button"
          class="g-http-render-view__icon-btn"
          :title="t('common.refresh')"
          :aria-label="t('common.refresh')"
          data-testid="render-refresh"
          @click="refreshRender"
        >
          <DdRefresh size="16" />
        </button>
        <button
          type="button"
          class="g-http-render-view__icon-btn"
          :title="t('request.viewer.openInNewTab')"
          :aria-label="t('request.viewer.openInNewTab')"
          data-testid="render-open-new-tab"
          @click="openInNewTab"
        >
          <DdExternalLink size="16" />
        </button>
        <button
          type="button"
          class="g-http-render-view__icon-btn"
          :title="t('request.viewer.saveAsFile')"
          :aria-label="t('request.viewer.saveAsFile')"
          data-testid="render-save-file"
          @click="saveAsFile"
        >
          <DdDownload size="16" />
        </button>
      </div>
    </div>

    <div class="g-http-render-view__body">
      <!-- 预览模式 -->
      <div v-if="viewMode === 'iframe'" class="g-http-render-view__preview">
        <!-- 不可渲染提示 -->
        <div v-if="!hasPreview" class="g-http-render-view__empty" data-testid="render-not-renderable">
          <DdWarning size="28" class="g-http-render-view__empty-icon" />
          <h3 class="g-http-render-view__empty-title">
            {{ isRequest ? t('request.viewer.requestContent') : t('request.viewer.cannotRender') }}
          </h3>
          <p class="g-http-render-view__empty-desc">
            {{ isRequest ? t('request.viewer.requestAutoSwitched') : t('request.viewer.notRenderable') }}
          </p>
          <GButton variant="primary" size="sm" data-testid="render-view-source" @click="viewMode = 'source'">
            {{ t('request.viewer.viewSource') }}
          </GButton>
        </div>

        <!-- 图片渲染 -->
        <div v-else-if="isImageContent" class="g-http-render-view__media">
          <div class="g-http-render-view__media-bar">
            <GButton variant="secondary" size="sm" :title="t('request.viewer.zoomIn')" data-testid="render-zoom-in" @click="zoomIn">
              <DdPlus size="16" />
            </GButton>
            <GButton variant="secondary" size="sm" :title="t('request.viewer.zoomOut')" data-testid="render-zoom-out" @click="zoomOut">
              <DdMinus size="16" />
            </GButton>
            <GButton variant="secondary" size="sm" :title="t('request.viewer.resetZoom')" data-testid="render-zoom-reset" @click="resetZoom">
              <DdRefresh size="16" />
            </GButton>
            <span class="g-http-render-view__zoom-level" data-testid="render-zoom-level">{{ Math.round(zoomLevel * 100) }}%</span>
          </div>
          <div class="g-http-render-view__image-wrap" @wheel="handleWheel">
            <img
              :key="renderKey"
              :src="mediaDataUrl"
              :style="{ transform: `scale(${zoomLevel})` }"
              class="g-http-render-view__image"
              alt=""
              @load="onImageLoad"
              @error="onImageError"
            />
          </div>
        </div>

        <!-- 视频渲染 -->
        <div v-else-if="isVideoContent" class="g-http-render-view__video">
          <video :key="renderKey" controls :src="mediaDataUrl" class="g-http-render-view__video-el" @error="onMediaError">
            <p>{{ t('request.viewer.videoUnsupported') }}</p>
          </video>
        </div>

        <!-- 音频渲染 -->
        <div v-else-if="isAudioContent" class="g-http-render-view__audio">
          <div class="g-http-render-view__audio-card">
            <DdMusic size="28" class="g-http-render-view__audio-icon" />
            <h3 class="g-http-render-view__audio-title">{{ t('request.viewer.audioFile') }}</h3>
            <audio :key="renderKey" controls :src="mediaDataUrl" class="g-http-render-view__audio-el" @error="onMediaError">
              <p>{{ t('request.viewer.audioUnsupported') }}</p>
            </audio>
          </div>
        </div>

        <!-- PDF 渲染 -->
        <div v-else-if="isPdfContent" class="g-http-render-view__pdf">
          <div v-if="pdfLoadError" class="g-http-render-view__empty" data-testid="render-pdf-fallback">
            <DdFilePdf size="28" class="g-http-render-view__empty-icon g-http-render-view__empty-icon--pdf" />
            <h3 class="g-http-render-view__empty-title">{{ t('request.viewer.pdfDoc') }}</h3>
            <p class="g-http-render-view__empty-desc">{{ t('request.viewer.pdfPreviewFail') }}</p>
            <GButton variant="primary" size="sm" @click="saveAsFile">
              <DdDownload size="16" />
              {{ t('request.viewer.downloadPdf') }}
            </GButton>
          </div>
          <iframe
            v-else
            :key="renderKey"
            :src="mediaDataUrl"
            class="g-http-render-view__pdf-frame"
            title="PDF"
            data-testid="render-pdf-frame"
            @error="onPdfError"
          />
        </div>

        <!-- HTML 渲染（脚本剥离 + 计数提示 + sandbox iframe） -->
        <div v-else-if="isHtmlContent" class="g-http-render-view__html">
          <div v-if="removedScriptCount > 0" class="g-http-render-view__notice" role="status" data-testid="render-script-notice">
            <DdWarning size="14" class="g-http-render-view__notice-icon" />
            <span>{{ t('request.viewer.scriptsRemovedNotice', { count: removedScriptCount }) }}</span>
          </div>
          <div class="g-http-render-view__frame-wrap">
            <iframe
              :key="renderKey"
              ref="previewFrame"
              class="g-http-render-view__frame"
              :srcdoc="sanitizedContent"
              sandbox="allow-same-origin allow-scripts allow-forms"
              :title="t('request.viewer.iframePreview')"
              data-testid="g-http-render-frame"
              @load="onFrameLoad"
            />
          </div>
        </div>
      </div>

      <!-- 源码模式 -->
      <div v-else-if="viewMode === 'source'" class="g-http-render-view__source" data-testid="render-source">
        <div class="g-http-render-view__source-bar">
          <div class="g-http-render-view__source-stats">
            <span>{{ t('request.viewer.lineCount', { count: lineCount }) }}</span>
            <span>{{ t('request.viewer.charCount', { count: charCount }) }}</span>
          </div>
          <div class="g-http-render-view__source-actions">
            <GButton
              variant="toolbar"
              size="sm"
              :class="{ active: showLineNumbers }"
              :title="t('request.viewer.lineNumbers')"
              :aria-pressed="showLineNumbers"
              data-testid="render-toggle-lines"
              @click="toggleLineNumbers"
            >
              <DdListOrdered size="14" />
            </GButton>
            <GButton
              variant="toolbar"
              size="sm"
              :class="{ active: wordWrap }"
              :title="t('request.viewer.wordWrap')"
              :aria-pressed="wordWrap"
              data-testid="render-toggle-wrap"
              @click="toggleWordWrap"
            >
              <DdTextWrap size="14" />
            </GButton>
            <GButton
              variant="toolbar"
              size="sm"
              :title="t('request.viewer.copySource')"
              :aria-label="t('request.viewer.copySource')"
              data-testid="render-copy-source"
              @click="copySource"
            >
              <DdCopy size="14" />
            </GButton>
          </div>
        </div>
        <div class="g-http-render-view__source-body">
          <div v-if="showLineNumbers" class="g-http-render-view__gutter" aria-hidden="true" data-testid="render-line-numbers">
            <div v-for="line in lineCount" :key="line" class="g-http-render-view__line-num">{{ line }}</div>
          </div>
          <pre
            ref="sourcePre"
            class="g-http-render-view__pre"
            :class="{ 'g-http-render-view__pre--wrap': wordWrap }"
            data-testid="render-source-pre"
            v-html="highlightedSource"
          ></pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  DdCode,
  DdCopy,
  DdDownload,
  DdExternalLink,
  DdEye,
  DdFilePdf,
  DdListOrdered,
  DdMinus,
  DdMusic,
  DdPlus,
  DdRefresh,
  DdTextWrap,
  DdWarning
} from '../icon/ddCompatIcons'
import GButton from '../basic/GButton.vue'
import {
  useHttpRenderView,
  type HttpRenderFontSettings,
  type HttpRenderServices
} from './renderUtils/useHttpRenderView'

interface Props {
  content: string
  rawBody?: string
  contentType?: string
  headers?: Record<string, string>
  isRequest?: boolean
  fontSettings?: HttpRenderFontSettings | null
  services?: HttpRenderServices
}

const props = withDefaults(defineProps<Props>(), {
  rawBody: undefined,
  contentType: undefined,
  headers: undefined,
  isRequest: false,
  fontSettings: null,
  services: undefined
})

const {
  t,
  formatSize,
  viewMode,
  showLineNumbers,
  wordWrap,
  zoomLevel,
  pdfLoadError,
  renderKey,
  previewFrame,
  sourcePre,
  renderInfo,
  hasPreview,
  isImageContent,
  isVideoContent,
  isAudioContent,
  isPdfContent,
  isHtmlContent,
  sanitizedContent,
  removedScriptCount,
  lineCount,
  charCount,
  highlightedSource,
  mediaDataUrl,
  rootStyle,
  refreshRender,
  openInNewTab,
  saveAsFile,
  copySource,
  toggleLineNumbers,
  toggleWordWrap,
  onFrameLoad,
  onImageLoad,
  onImageError,
  onMediaError,
  onPdfError,
  zoomIn,
  zoomOut,
  resetZoom,
  handleWheel,
  scrollToLine
} = useHttpRenderView(props)

defineExpose({ scrollToLine, refreshRender, viewMode })
</script>

<style scoped src="./GHttpRenderView.styles.css"></style>
