/**
 * GInputTags 纯逻辑：分隔符拆分、标签添加约束、建议过滤与分组、高亮。
 */

export function splitByDelimiter(raw: string, delimiter?: string | RegExp): string[] {
  if (!raw) return []
  const parts = delimiter ? raw.split(delimiter) : [raw]
  return parts.map(part => part.trim()).filter(part => part.length > 0)
}

export type AddTagRejectReason = 'empty' | 'minLength' | 'duplicate' | 'max'

export interface AddTagOptions {
  max?: number
  allowDuplicate?: boolean
  minLength?: number
}

export interface AddTagResult {
  tags: string[]
  added: string[]
  rejected: { value: string; reason: AddTagRejectReason }[]
}

export function addTags(current: string[], values: string[], options: AddTagOptions = {}): AddTagResult {
  const { max, allowDuplicate = false, minLength = 1 } = options
  const tags = [...(current ?? [])]
  const added: string[] = []
  const rejected: AddTagResult['rejected'] = []
  for (const raw of values ?? []) {
    const value = (raw ?? '').trim()
    if (!value) {
      rejected.push({ value, reason: 'empty' })
      continue
    }
    if (value.length < minLength) {
      rejected.push({ value, reason: 'minLength' })
      continue
    }
    if (!allowDuplicate && tags.includes(value)) {
      rejected.push({ value, reason: 'duplicate' })
      continue
    }
    if (max !== undefined && tags.length >= max) {
      rejected.push({ value, reason: 'max' })
      continue
    }
    tags.push(value)
    added.push(value)
  }
  return { tags, added, rejected }
}

export function removeTagAt(tags: string[], index: number): { tags: string[]; removed?: string } {
  if (index < 0 || index >= (tags?.length ?? 0)) return { tags: [...(tags ?? [])] }
  const next = [...tags]
  const [removed] = next.splice(index, 1)
  return { tags: next, removed }
}

export function resolveOptionLabel(option: any, optionLabel?: string | ((option: any) => string)): string {
  if (option === undefined || option === null) return ''
  if (typeof optionLabel === 'function') return String(optionLabel(option) ?? '')
  if (typeof optionLabel === 'string') return String(option[optionLabel] ?? '')
  return typeof option === 'object' ? String(option.label ?? '') : String(option)
}

export function isOptionDisabled(option: any, optionDisabled?: string | ((option: any) => boolean)): boolean {
  if (option === undefined || option === null) return false
  if (typeof optionDisabled === 'function') return !!optionDisabled(option)
  if (typeof optionDisabled === 'string') return !!option[optionDisabled]
  return !!option.disabled
}

/** dataKey 解析建议项稳定 key；未提供时回退传入的 fallback（通常为扁平索引） */
export function resolveOptionKey(raw: any, dataKey: string | ((option: any) => any) | undefined, fallback: string | number): string | number {
  if (dataKey === undefined || raw === undefined || raw === null) return fallback
  if (typeof dataKey === 'function') return dataKey(raw) ?? fallback
  if (typeof raw === 'object') return raw[dataKey] ?? fallback
  return fallback
}

export interface SuggestionItem {
  value: string
  disabled: boolean
  raw: any
}

export interface SuggestionGroup {
  label: string | null
  options: SuggestionItem[]
}

export interface FilterSuggestionsOptions {
  optionLabel?: string | ((option: any) => string)
  optionDisabled?: string | ((option: any) => boolean)
  optionGroupLabel?: string | ((group: any) => string)
  optionGroupChildren?: string | ((group: any) => any[])
  locale?: string
}

function resolveGroupChildren(group: any, optionGroupChildren?: string | ((group: any) => any[])): any[] {
  if (typeof optionGroupChildren === 'function') return optionGroupChildren(group) ?? []
  if (typeof optionGroupChildren === 'string') return group?.[optionGroupChildren] ?? []
  return group?.children ?? group?.items ?? []
}

function resolveGroupLabel(group: any, optionGroupLabel?: string | ((group: any) => string)): string {
  if (typeof optionGroupLabel === 'function') return String(optionGroupLabel(group) ?? '')
  if (typeof optionGroupLabel === 'string') return String(group?.[optionGroupLabel] ?? '')
  return String(group?.label ?? '')
}

/** typeahead 建议过滤：支持扁平与分组两种 suggestions 形态 */
export function filterSuggestions(
  suggestions: any[] | undefined,
  query: string,
  options: FilterSuggestionsOptions = {}
): SuggestionGroup[] {
  const q = (query ?? '').toLocaleLowerCase(options.locale)
  const matches = (option: any) =>
    !q || resolveOptionLabel(option, options.optionLabel).toLocaleLowerCase(options.locale).includes(q)
  const toItem = (option: any): SuggestionItem => ({
    value: resolveOptionLabel(option, options.optionLabel),
    disabled: isOptionDisabled(option, options.optionDisabled),
    raw: option
  })

  const list = suggestions ?? []
  if (options.optionGroupLabel) {
    return list
      .map(group => ({
        label: resolveGroupLabel(group, options.optionGroupLabel),
        options: resolveGroupChildren(group, options.optionGroupChildren).filter(matches).map(toItem)
      }))
      .filter(group => group.options.length > 0)
  }
  const options2 = list.filter(matches).map(toItem)
  return options2.length > 0 ? [{ label: null, options: options2 }] : []
}

export interface HighlightPart {
  text: string
  match: boolean
}

export function highlightParts(text: string, query: string): HighlightPart[] {
  if (!query) return [{ text, match: false }]
  const lower = text.toLocaleLowerCase()
  const q = query.toLocaleLowerCase()
  const parts: HighlightPart[] = []
  let cursor = 0
  let hit = lower.indexOf(q)
  while (hit >= 0) {
    if (hit > cursor) parts.push({ text: text.slice(cursor, hit), match: false })
    parts.push({ text: text.slice(hit, hit + q.length), match: true })
    cursor = hit + q.length
    hit = lower.indexOf(q, cursor)
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), match: false })
  return parts.length > 0 ? parts : [{ text, match: false }]
}
