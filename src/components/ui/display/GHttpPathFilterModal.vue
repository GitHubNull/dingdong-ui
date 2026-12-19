<template>
  <GModal
    :model-value="modelValue"
    :title="t('ui.httpViewer.pathFilter.title')"
    size="large"
    :compact-header="true"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="g-http-path-modal">
      <label class="g-http-path-modal__label" for="g-http-path-input">
        {{ t('ui.httpViewer.pathFilter.expression') }}
      </label>
      <input
        id="g-http-path-input"
        v-model="expression"
        class="g-http-path-modal__input"
        :class="{ 'g-http-path-modal__input--error': !!errorText }"
        type="text"
        spellcheck="false"
        data-testid="path-expression"
      />
      <p v-if="errorText" class="g-http-path-modal__error" data-testid="path-error">{{ errorText }}</p>
      <div class="g-http-path-modal__result" data-testid="path-result">
        <p v-if="!errorText && resultText === ''" class="g-http-path-modal__empty" data-testid="path-empty">
          {{ t('ui.httpViewer.pathFilter.noMatch') }}
        </p>
        <pre v-else class="g-http-path-modal__pre">{{ resultText }}</pre>
      </div>
    </div>
    <template #footer>
      <GButton variant="secondary" size="sm" :disabled="!!errorText || resultText === ''" data-testid="path-copy" @click="copy">
        {{ copied ? t('ui.httpViewer.codec.copied') : t('ui.httpViewer.pathFilter.copy') }}
      </GButton>
    </template>
  </GModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GModal from '../feedback/GModal.vue'
import GButton from '../basic/GButton.vue'
import { evalJsonPath } from './httpUtils/jsonPath'
import { evalXPath, serializeXml } from './httpUtils/xPath'
import { parseXml } from './httpUtils/httpFoldTree'
import type { XmlNode } from './httpUtils/httpTypes'

interface Props {
  modelValue: boolean
  /** 筛选语言 */
  lang: 'json' | 'xml'
  /** body 原文 */
  body: string
  /** 初始表达式（选中节点反推） */
  initialExpression?: string
}

const props = withDefaults(defineProps<Props>(), {
  initialExpression: ''
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const { t } = useI18n()

const expression = ref(props.initialExpression)
const copied = ref(false)

watch(() => props.modelValue, v => {
  if (v) {
    expression.value = props.initialExpression
    copied.value = false
  }
})

const parsedBody = computed<{ ok: boolean; json?: unknown; xml?: XmlNode; error?: string }>(() => {
  if (props.lang === 'json') {
    try {
      return { ok: true, json: JSON.parse(props.body) }
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) }
    }
  }
  const r = parseXml(props.body)
  return r.ok && r.root ? { ok: true, xml: r.root } : { ok: false, error: r.error }
})

const evaluated = computed(() => {
  if (!parsedBody.value.ok) {
    return { ok: false as const, values: [] as unknown[], error: parsedBody.value.error }
  }
  if (props.lang === 'json') return evalJsonPath(parsedBody.value.json, expression.value)
  return evalXPath(parsedBody.value.xml!, expression.value)
})

const errorText = computed(() => {
  if (evaluated.value.ok) return ''
  return t('ui.httpViewer.pathFilter.invalid', { error: evaluated.value.error ?? '' })
})

const resultText = computed(() => {
  if (!evaluated.value.ok || evaluated.value.values.length === 0) return ''
  return evaluated.value.values
    .map(v => {
      if (props.lang === 'json') {
        return typeof v === 'string' ? v : JSON.stringify(v, null, 2)
      }
      return typeof v === 'string' ? v : serializeXml(v as XmlNode)
    })
    .join('\n\n')
})

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(resultText.value)
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<style scoped src="./GHttpMessageViewer.styles.css"></style>
