import { ref, watch } from 'vue'

export interface EditorSettingsSources {
  fontSize: () => number
  lineHeight: () => number
  fontFamily: () => string
  tabSize: () => number
  softWrap: () => boolean
  showInvisible: () => boolean
  rulerColumn: () => number
  minFontSize: () => number
  maxFontSize: () => number
}

type SettingEvent = 'fontSize' | 'lineHeight' | 'fontFamily' | 'tabSize' | 'softWrap' | 'showInvisible' | 'rulerColumn'

export function useEditorSettings(
  sources: EditorSettingsSources,
  emit: (event: 'update:fontSize' | 'update:lineHeight' | 'update:fontFamily' | 'update:tabSize' | 'update:softWrap' | 'update:showInvisible' | 'update:rulerColumn', value: number | string | boolean) => void
) {
  const fontSize = ref(sources.fontSize())
  const lineHeight = ref(clampLineHeight(sources.lineHeight()))
  const fontFamily = ref(sources.fontFamily())
  const tabSize = ref(sources.tabSize())
  const softWrap = ref(sources.softWrap())
  const showInvisible = ref(sources.showInvisible())
  const rulerColumn = ref(sources.rulerColumn())

  const clampSize = (size: number): number => {
    const min = Math.max(6, sources.minFontSize())
    const max = Math.max(min, sources.maxFontSize())
    return Math.min(max, Math.max(min, Math.round(size)))
  }

  // 与 setLineHeight 同一钳制口径：8~120，非法值回退 20
  function clampLineHeight(value: number): number {
    return Math.max(8, Math.min(120, Math.round(Number(value) || 20)))
  }

  const emitSetting = (key: SettingEvent, value: number | string | boolean): void => {
    const event = `update:${key}` as Parameters<typeof emit>[0]
    emit(event, value)
  }

  watch(() => sources.fontSize(), value => {
    if (value !== fontSize.value) fontSize.value = clampSize(Number(value) || 14)
  })
  watch(() => sources.lineHeight(), value => {
    if (value !== lineHeight.value) lineHeight.value = clampLineHeight(value)
  })
  watch(() => sources.fontFamily(), value => {
    if (value !== fontFamily.value) fontFamily.value = value
  })
  watch(() => sources.tabSize(), value => {
    if (value !== tabSize.value) tabSize.value = Math.max(1, Math.min(12, Math.round(Number(value) || 2)))
  })
  watch(() => sources.softWrap(), value => {
    if (value !== softWrap.value) softWrap.value = value
  })
  watch(() => sources.showInvisible(), value => {
    if (value !== showInvisible.value) showInvisible.value = value
  })
  watch(() => sources.rulerColumn(), value => {
    if (value !== rulerColumn.value) rulerColumn.value = Math.max(0, Math.round(Number(value) || 0))
  })

  function setFontSize(size: number, scaleLineHeight = true): void {
    const next = clampSize(size)
    if (next === fontSize.value) return
    const previous = fontSize.value
    fontSize.value = next
    emitSetting('fontSize', next)
    if (scaleLineHeight) setLineHeight(Math.max(Math.ceil(next * 1.1), Math.round(lineHeight.value * next / previous)))
  }

  function setLineHeight(value: number, notify = true): void {
    const next = clampLineHeight(value)
    if (next === lineHeight.value) return
    lineHeight.value = next
    if (notify) emitSetting('lineHeight', next)
  }

  function zoomIn(): void {
    setFontSize(fontSize.value + 1)
  }

  function zoomOut(): void {
    setFontSize(fontSize.value - 1)
  }

  function setFontFamily(value: string): void {
    if (!value || value === fontFamily.value) return
    fontFamily.value = value
    emitSetting('fontFamily', value)
  }

  function setTabSize(value: number): void {
    const next = Math.max(1, Math.min(12, Math.round(Number(value) || 2)))
    if (next === tabSize.value) return
    tabSize.value = next
    emitSetting('tabSize', next)
  }

  function setSoftWrap(value: boolean): void {
    if (value === softWrap.value) return
    softWrap.value = value
    emitSetting('softWrap', value)
  }

  function setShowInvisible(value: boolean): void {
    if (value === showInvisible.value) return
    showInvisible.value = value
    emitSetting('showInvisible', value)
  }

  function setRulerColumn(value: number): void {
    const next = Math.max(0, Math.round(Number(value) || 0))
    if (next === rulerColumn.value) return
    rulerColumn.value = next
    emitSetting('rulerColumn', next)
  }

  return {
    fontSize,
    lineHeight,
    fontFamily,
    tabSize,
    softWrap,
    showInvisible,
    rulerColumn,
    setFontSize,
    setLineHeight,
    zoomIn,
    zoomOut,
    setFontFamily,
    setTabSize,
    setSoftWrap,
    setShowInvisible,
    setRulerColumn
  }
}
