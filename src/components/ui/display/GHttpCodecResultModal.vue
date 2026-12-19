<template>
  <GModal
    :model-value="modelValue"
    :title="t('ui.httpViewer.codec.resultTitle')"
    size="large"
    :compact-header="true"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="g-http-codec-modal">
      <div class="g-http-codec-modal__meta">
        <span class="g-http-codec-modal__kind" data-testid="codec-kind">{{ label }}</span>
      </div>
      <div class="g-http-codec-modal__toggles">
        <label class="g-http-toolbar__menu-item--check g-http-codec-modal__toggle">
          <input type="checkbox" v-model="wrap" data-testid="codec-wrap" />
          <span>{{ t('ui.httpViewer.toolbar.viewWordWrap') }}</span>
        </label>
        <label class="g-http-toolbar__menu-item--check g-http-codec-modal__toggle">
          <input type="checkbox" v-model="whitespace" data-testid="codec-whitespace" />
          <span>{{ t('ui.httpViewer.toolbar.viewWhitespace') }}</span>
        </label>
      </div>
      <div
        class="g-http-codec-modal__content"
        :class="{ 'g-http-codec-modal__content--wrap': wrap }"
        data-testid="codec-result"
      >
        <template v-if="whitespace">
          <div v-for="(line, i) in resultLines" :key="i" class="g-http-codec-modal__line">{{ line }}<span class="g-http-view__eol">↵</span></div>
        </template>
        <pre v-else class="g-http-codec-modal__pre">{{ result }}</pre>
      </div>
      <p v-if="error" class="g-http-codec-modal__error" data-testid="codec-error">{{ error }}</p>
    </div>
    <template #footer>
      <GButton variant="secondary" size="sm" data-testid="codec-copy" @click="copy">
        {{ copied ? t('ui.httpViewer.codec.copied') : t('ui.httpViewer.codec.copy') }}
      </GButton>
    </template>
  </GModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GModal from '../feedback/GModal.vue'
import GButton from '../basic/GButton.vue'

interface Props {
  modelValue: boolean
  /** 菜单项标签（如 Base64 编码） */
  label?: string
  result: string
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  error: ''
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const { t } = useI18n()

const wrap = ref(true)
const whitespace = ref(false)
const copied = ref(false)

const resultLines = computed(() => props.result.split('\n'))

watch(() => props.modelValue, v => {
  if (v) copied.value = false
})

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(props.result)
    copied.value = true
  } catch {
    // 降级：选区复制
    const el = document.createElement('textarea')
    el.value = props.result
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
    copied.value = true
  }
}
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
