import { computed, ref, watch, type Ref } from 'vue'
import type { CodeEditorTab } from '../../types/form'

export interface CodeEditorTabsContext {
  enabled: () => boolean
  initialTabs: () => CodeEditorTab[] | undefined
  initialActiveTabId: () => string | undefined
  maxTabs: () => number
  currentValue: Ref<string>
  loadDocument: (content: string, caret?: number) => void
  emitUpdateTabs: (tabs: CodeEditorTab[]) => void
  emitUpdateActiveTabId: (id: string) => void
  reportMaxReached: (limit: number) => void
  onAfterSwitch: () => void
}

function tabsSignature(list: CodeEditorTab[]): string {
  return JSON.stringify(list.map(t => [t.id, t.label, t.content, t.language || '']))
}

let idCounter = 0
function nextTabId(): string {
  idCounter += 1
  return `tab-${Date.now().toString(36)}-${idCounter}`
}

export function useCodeEditorTabs(ctx: CodeEditorTabsContext) {
  function buildInitial(): CodeEditorTab[] {
    const supplied = ctx.initialTabs()
    if (supplied && supplied.length) return supplied.map(t => ({ ...t })).slice(0, ctx.maxTabs())
    return [{ id: 'tab-1', label: 'Tab 1', content: ctx.currentValue.value, language: undefined }]
  }

  const tabs = ref<CodeEditorTab[]>(buildInitial())
  const activeTabId = ref<string>('')
  const initialActive = ctx.initialActiveTabId()
  activeTabId.value = tabs.value.some(t => t.id === initialActive) && initialActive ? initialActive : tabs.value[0].id

  const maxLimit = computed(() => Math.min(5, Math.max(1, Math.floor(ctx.maxTabs() || 5))))

  function emitTabs(): void {
    if (ctx.enabled()) ctx.emitUpdateTabs(tabs.value.map(t => ({ ...t })))
  }

  function syncActiveContent(text: string): void {
    const target = tabs.value.find(t => t.id === activeTabId.value)
    if (!target || target.content === text) return
    target.content = text
    emitTabs()
  }

  function switchTab(id: string, emitActive = true): boolean {
    const target = tabs.value.find(t => t.id === id)
    if (!target) return false
    syncActiveContent(ctx.currentValue.value)
    if (activeTabId.value !== id) {
      activeTabId.value = id
      if (emitActive) ctx.emitUpdateActiveTabId(id)
      ctx.loadDocument(target.content, 0)
      ctx.onAfterSwitch()
    }
    return true
  }

  function addTab(init?: { content?: string; label?: string; language?: string }): CodeEditorTab | null {
    if (tabs.value.length >= maxLimit.value) {
      ctx.reportMaxReached(maxLimit.value)
      return null
    }
    syncActiveContent(ctx.currentValue.value)
    let index = tabs.value.length + 1
    while (tabs.value.some(t => t.label === `Tab ${index}`)) index++
    const tab: CodeEditorTab = {
      id: nextTabId(),
      label: init?.label?.trim() || `Tab ${index}`,
      content: init?.content ?? '',
      language: init?.language
    }
    tabs.value = [...tabs.value, tab]
    emitTabs()
    switchTab(tab.id)
    return tab
  }

  function closeTab(id: string): boolean {
    if (tabs.value.length <= 1) return false
    const index = tabs.value.findIndex(t => t.id === id)
    if (index === -1) return false
    const nextList = tabs.value.filter(t => t.id !== id)
    tabs.value = nextList
    if (activeTabId.value === id) {
      const neighbor = nextList[Math.max(0, index - 1)]
      activeTabId.value = neighbor.id
      ctx.emitUpdateActiveTabId(neighbor.id)
      ctx.loadDocument(neighbor.content, 0)
      ctx.onAfterSwitch()
    }
    emitTabs()
    return true
  }

  function renameTab(id: string, label: string): void {
    const trimmed = label.trim()
    if (!trimmed) return
    const target = tabs.value.find(t => t.id === id)
    if (!target || target.label === trimmed) return
    target.label = trimmed
    emitTabs()
  }

  watch(() => ctx.initialTabs(), list => {
    if (!list || !list.length) return
    const incoming = list.slice(0, maxLimit.value).map(t => ({ ...t }))
    if (tabsSignature(incoming) === tabsSignature(tabs.value)) return
    tabs.value = incoming
    let active = incoming.find(t => t.id === activeTabId.value)
    if (!active) {
      active = incoming.find(t => t.id === ctx.initialActiveTabId()) || incoming[0]
      activeTabId.value = active.id
      ctx.emitUpdateActiveTabId(active.id)
    }
    ctx.loadDocument(active.content, 0)
    ctx.onAfterSwitch()
  }, { deep: true })

  watch(ctx.initialActiveTabId, id => {
    if (id && id !== activeTabId.value && tabs.value.some(t => t.id === id)) switchTab(id, false)
  })

  return {
    tabs: tabs as Ref<CodeEditorTab[]>,
    activeTabId,
    maxLimit,
    activeTab: computed(() => tabs.value.find(t => t.id === activeTabId.value) || tabs.value[0]),
    syncActiveContent,
    replaceTabs: (next: CodeEditorTab[]) => { tabs.value = next; emitTabs() },
    switchTab,
    addTab,
    closeTab,
    renameTab
  }
}
