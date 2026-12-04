<template>
  <form :class="formClasses" :style="densityStyle" @submit.prevent="handleSubmit">
    <fieldset class="g-form__fields" :disabled="disabled || undefined"><slot /></fieldset>
  </form>
</template>

<script setup lang="ts">
import { computed, provide, reactive, watch, onBeforeUnmount } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'
import { isMissing, matchesPattern, type ValidationTrigger } from './validationUtils'

export interface FormRule {
  required?: boolean
  message?: string
  pattern?: RegExp
  min?: number
  max?: number
  minLength?: number
  maxLength?: number
  trigger?: ValidationTrigger
  validator?: (value: any, rule: FormRule) => boolean | string | Promise<boolean | string>
}
export type FormRules = Record<string, FormRule | FormRule[]>
interface Props {
  density?: ContainerDensity
  model?: Record<string, any>
  rules?: FormRules
  labelPosition?: 'left' | 'right' | 'top'
  labelWidth?: string
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  inline?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  labelPosition: 'right', labelWidth: '100px', size: 'medium', disabled: false, inline: false
})
const emit = defineEmits<{
  submit: [values: Record<string, any>]
  'validation-error': [errors: Record<string, string>]
}>()
const { densityStyle } = useDensity(() => props.density, 'container', 'g-form')
const errors = reactive<Record<string, string>>({})
let generation = 0
let allRun = 0
const fieldRuns = new Map<string, number>()
const invalidate = () => { generation++; allRun++ }
watch(() => [props.model, props.rules], invalidate, { deep: true, flush: 'sync' })
onBeforeUnmount(invalidate)
const formClasses = computed(() => ['g-form', `g-form--label-${props.labelPosition}`, { 'g-form--inline': props.inline }])

const checkField = async (name: string, value: any, trigger?: ValidationTrigger): Promise<string | null> => {
  const configured = props.rules?.[name]
  const rules = configured ? (Array.isArray(configured) ? configured : [configured]) : []
  try {
    for (const rule of rules) {
      if (trigger && rule.trigger && rule.trigger !== trigger) continue
      if (rule.required && isMissing(value)) return rule.message || `${name} is required`
      if (rule.pattern && !isMissing(value) && !matchesPattern(rule.pattern, value)) return rule.message || `${name} format is invalid`
      if (typeof value === 'string' || typeof value === 'number') {
        const actual = typeof value === 'string' ? value.length : value
        const unit = typeof value === 'string' ? ' characters' : ''
        if (rule.min !== undefined && actual < rule.min) return rule.message || `${name} must be at least ${rule.min}${unit}`
        if (rule.max !== undefined && actual > rule.max) return rule.message || `${name} must be no more than ${rule.max}${unit}`
      }
      if (value != null) {
        const length = Array.isArray(value) ? value.length : String(value).length
        if (rule.minLength !== undefined && length < rule.minLength) return rule.message || `${name} is too short`
        if (rule.maxLength !== undefined && length > rule.maxLength) return rule.message || `${name} is too long`
      }
      if (rule.validator) {
        const result = await rule.validator(value, rule)
        if (result !== true) return typeof result === 'string' ? result : rule.message || `${name} validation failed`
      }
    }
    return null
  } catch (error) {
    return error instanceof Error ? error.message : `${name} validation failed`
  }
}
const validateField = async (name: string, trigger?: ValidationTrigger) => {
  allRun++
  const epoch = generation
  const run = (fieldRuns.get(name) || 0) + 1
  fieldRuns.set(name, run)
  const error = await checkField(name, props.model?.[name], trigger)
  if (generation !== epoch || fieldRuns.get(name) !== run) return false
  if (error) errors[name] = error
  else delete errors[name]
  return !error
}
const validateAll = async (): Promise<boolean> => {
  const run = ++allRun
  const epoch = generation
  const names = [...new Set([...Object.keys(props.model || {}), ...Object.keys(props.rules || {})])]
  // Supersede pending per-field runs before taking this transaction's snapshot.
  names.forEach(name => fieldRuns.set(name, (fieldRuns.get(name) || 0) + 1))
  const results = await Promise.all(names.map(async name => [name, await checkField(name, props.model?.[name])] as const))
  if (generation !== epoch || run !== allRun) return false
  Object.keys(errors).forEach(key => delete errors[key])
  results.forEach(([name, error]) => { if (error) errors[name] = error })
  const valid = Object.keys(errors).length === 0
  if (!valid) emit('validation-error', { ...errors })
  return valid
}
const clearValidation = (name?: string) => {
  allRun++
  if (name !== undefined) {
    fieldRuns.set(name, (fieldRuns.get(name) || 0) + 1)
    delete errors[name]
  } else {
    generation++
    Object.keys(errors).forEach(key => delete errors[key])
  }
}
const handleSubmit = async () => {
  if (props.disabled) return
  if (await validateAll() && props.model) emit('submit', props.model)
}
provide('gForm', {
  get labelPosition() { return props.labelPosition },
  get labelWidth() { return props.labelWidth },
  get size() { return props.size },
  get disabled() { return props.disabled },
  errors, validateField, clearValidation
})
defineExpose({ validate: validateAll, validateField, clearValidation })
</script>

<style scoped>
.g-form__fields { @apply space-y-4 border-0 p-0 m-0 min-w-0; }
.g-form[data-density] .g-form__fields > :deep(* + *) { margin-top: var(--g-form-density-gap); }
.g-form--inline[data-density] .g-form__fields { gap: var(--g-form-density-gap); }
.g-form--inline[data-density] .g-form__fields > :deep(* + *) { margin-top: 0; }
.g-form--inline .g-form__fields { @apply flex flex-wrap items-center gap-4 space-y-0; }
.g-form--inline .g-form-item { @apply mb-0; }
</style>
