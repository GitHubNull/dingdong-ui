<template>
  <div
    class="gce-menu"
    :class="{ 'gce-menu--nested': depth > 1, 'gce-menu--left': openDirection === 'left' }"
    role="menu"
  >
    <template v-for="(item, index) in items" :key="item.id || index">
      <div v-if="item.divider" class="gce-menu__divider" role="separator"></div>
      <div
        v-else
        :ref="el => setEntryRef(el as HTMLElement | null, index)"
        class="gce-menu__entry"
        @mouseenter="onEnter(item, index)"
      >
        <button
          type="button"
          role="menuitem"
          class="gce-menu__item"
          :class="{
            'gce-menu__item--active': activeIndex === index && !item.disabled,
            'gce-menu__item--disabled': item.disabled
          }"
          :disabled="item.disabled"
          :aria-haspopup="hasChildren(item) ? 'menu' : undefined"
          :aria-expanded="hasChildren(item) ? activeIndex === index : undefined"
          @click="activate(item, index)"
        >
          <span class="gce-menu__icon">
            <component :is="iconFor(item)" v-if="iconFor(item)" size="14" />
          </span>
          <span class="gce-menu__label">{{ item.label }}</span>
          <span v-if="item.shortcut" class="gce-menu__shortcut">{{ item.shortcut }}</span>
          <span v-if="hasChildren(item)" class="gce-menu__arrow">
            <DdChevronRight size="12" />
          </span>
        </button>
        <CodeEditorMenuList
          v-if="hasChildren(item) && activeIndex === index"
          :items="item.children || []"
          :depth="depth + 1"
          :open-direction="openDirection"
          :context="context"
          :api="api"
          :close-menu="closeMenu"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch, type Component } from 'vue'
import {
  DdBraces,
  DdCheckboxMultiple,
  DdChevronRight,
  DdClipboard,
  DdCopy,
  DdCut,
  DdFlag,
  DdMobileQr,
  DdPalette,
  DdRedo,
  DdUndo
} from '../../icon/ddCompatIcons'
import type { CodeEditorMenuApi, CodeEditorMenuContext, CodeEditorMenuItem } from '../../types/form'

defineOptions({ name: 'CodeEditorMenuList' })

const MAX_MENU_DEPTH = 5

const props = defineProps<{
  items: CodeEditorMenuItem[]
  depth: number
  openDirection: 'right' | 'left'
  context: CodeEditorMenuContext
  api: CodeEditorMenuApi
  closeMenu: () => void
}>()

const activeIndex = ref<number | null>(null)
const entryRefs = new Map<number, HTMLElement>()

function setEntryRef(el: HTMLElement | null, index: number): void {
  if (el) entryRefs.set(index, el)
  else entryRefs.delete(index)
}

function positionSubmenu(index: number | null): void {
  if (index === null || typeof window === 'undefined') return
  void nextTick(() => {
    const entry = entryRefs.get(index)
    const submenu = entry?.querySelector<HTMLElement>(':scope > .gce-menu')
    if (!entry || !submenu) return
    submenu.style.transform = ''
    const rect = submenu.getBoundingClientRect()
    const margin = 4
    let dx = 0
    let dy = 0
    if (rect.right > window.innerWidth - margin) dx -= rect.right - (window.innerWidth - margin)
    else if (rect.left < margin) dx += margin - rect.left
    if (rect.bottom > window.innerHeight - margin) dy -= rect.bottom - (window.innerHeight - margin)
    else if (rect.top < margin) dy += margin - rect.top
    if (dx || dy) submenu.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px)`
  })
}

watch(activeIndex, index => positionSubmenu(index))

const ICONS: Record<string, Component> = {
  undo: DdUndo,
  redo: DdRedo,
  cut: DdCut,
  copy: DdCopy,
  paste: DdClipboard,
  selectAll: DdCheckboxMultiple,
  code: DdBraces,
  qr: DdMobileQr,
  palette: DdPalette,
  bookmark: DdFlag
}

function iconFor(item: CodeEditorMenuItem): Component | null {
  return item.icon ? ICONS[item.icon] || null : null
}

function hasChildren(item: CodeEditorMenuItem): boolean {
  return !!item.children && item.children.length > 0 && props.depth < MAX_MENU_DEPTH
}

function onEnter(item: CodeEditorMenuItem, index: number): void {
  if (item.divider) return
  activeIndex.value = hasChildren(item) ? index : null
}

function activate(item: CodeEditorMenuItem, index: number): void {
  if (item.disabled || item.divider) return
  if (hasChildren(item)) {
    activeIndex.value = activeIndex.value === index ? null : index
    return
  }
  item.action?.(props.context, props.api)
  props.closeMenu()
}
</script>

<style scoped>
.gce-menu {
  min-width: 184px;
  padding: 4px;
  border: 1px solid var(--gce-border);
  border-radius: 8px;
  background: var(--gce-bg);
  color: var(--gce-text);
  box-shadow: 0 10px 28px rgb(0 0 0 / 0.16);
  font-size: 12px;
  user-select: none;
}

.gce-menu--nested {
  position: absolute;
  top: -5px;
  left: 100%;
  z-index: 1;
}

.gce-menu--nested.gce-menu--left {
  left: auto;
  right: 100%;
}

.gce-menu__entry {
  position: relative;
}

.gce-menu__divider {
  height: 1px;
  margin: 4px 6px;
  background: var(--gce-border);
}

.gce-menu__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 5px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}

.gce-menu__item:hover,
.gce-menu__item:focus-visible,
.gce-menu__item--active {
  outline: none;
  background: var(--gce-menu-active-bg);
  color: var(--gce-accent);
}

.gce-menu__item--disabled {
  color: var(--gce-muted);
  cursor: not-allowed;
  opacity: 0.6;
}

.gce-menu__item--disabled:hover {
  background: transparent;
  color: var(--gce-muted);
}

.gce-menu__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex: none;
}

.gce-menu__label {
  flex: 1;
  white-space: nowrap;
}

.gce-menu__shortcut {
  flex: none;
  color: var(--gce-muted);
  font-size: 11px;
}

.gce-menu__arrow {
  display: inline-flex;
  align-items: center;
  color: var(--gce-muted);
}
</style>
