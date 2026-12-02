<template>
  <div class="space-y-6">
    <section>
      <h4 class="mb-3 text-sm font-semibold text-gray-700">{{ t('渲染优先级', 'Render priority') }}</h4>
      <div class="flex flex-wrap items-start gap-6">
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar :src="portrait" alt="Portrait" :size="48" />
          <span class="text-xs text-gray-500">{{ t('图片', 'Image') }}</span>
        </div>
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar icon="star" :size="48" background-color="#fef3c7" color="#b45309" />
          <span class="text-xs text-gray-500">{{ t('图标', 'Icon') }}</span>
        </div>
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar text="Ada Lovelace" :size="48" background-color="#dbeafe" color="#1d4ed8" />
          <span class="text-xs text-gray-500">{{ t('文字首字母', 'Initials') }}</span>
        </div>
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar :size="48" />
          <span class="text-xs text-gray-500">{{ t('默认用户图标', 'Default user icon') }}</span>
        </div>
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar src="data:image/gif;base64,broken" text="Grace Hopper" :size="48" />
          <span class="text-xs text-gray-500">{{ t('图片失败回退', 'Broken fallback') }}</span>
        </div>
      </div>
    </section>

    <section>
      <h4 class="mb-3 text-sm font-semibold text-gray-700">{{ t('预设尺寸与形状', 'Preset sizes and shapes') }}</h4>
      <div class="flex flex-wrap items-end gap-6">
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar text="Small" size="small" />
          <span class="text-xs text-gray-500">small</span>
        </div>
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar text="Medium" size="medium" />
          <span class="text-xs text-gray-500">medium</span>
        </div>
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar text="Large" size="large" />
          <span class="text-xs text-gray-500">large</span>
        </div>
        <div class="flex flex-col items-center gap-1.5">
          <GAvatar text="Square" size="large" shape="square" background-color="#dcfce7" color="#15803d" />
          <span class="text-xs text-gray-500">square</span>
        </div>
      </div>
    </section>

    <section>
      <h4 class="mb-3 text-sm font-semibold text-gray-700">{{ t('自定义尺寸与配色', 'Custom size and colors') }}</h4>
      <div class="flex flex-wrap items-start gap-8">
        <div class="flex items-center gap-4">
          <GAvatar
            :text="name"
            :size="size"
            :shape="shape"
            :background-color="palette.bg"
            :color="palette.fg"
          />
          <GAvatar
            icon="fas fa-user"
            :size="size"
            :shape="shape"
            :background-color="palette.bg"
            :color="palette.fg"
          />
        </div>
        <div class="grid gap-3">
          <label class="grid gap-1 text-sm text-gray-600">
            <span>{{ t('姓名（取首字母）', 'Name (initials)') }}</span>
            <input
              v-model="name"
              type="text"
              name="avatar-name"
              :class="inputClass"
              :placeholder="t('输入姓名', 'Enter a name')"
            />
          </label>
          <label class="flex items-center gap-3 text-sm text-gray-600">
            <span class="w-28">{{ t('尺寸', 'Size') }}：{{ size }}px</span>
            <input
              v-model.number="size"
              type="range"
              min="24"
              max="72"
              class="w-40 cursor-pointer accent-primary-600"
              :aria-label="t('头像尺寸', 'Avatar size')"
            />
          </label>
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span class="w-28">{{ t('形状', 'Shape') }}</span>
            <button
              v-for="item in shapes"
              :key="item.value"
              type="button"
              :class="shape === item.value ? btnActiveClass : btnClass"
              @click="shape = item.value"
            >
              {{ item.value }}
            </button>
          </div>
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span class="w-28">{{ t('配色', 'Palette') }}</span>
            <button
              v-for="item in palettes"
              :key="item.bg"
              type="button"
              class="h-7 w-7 rounded-full border-2"
              :class="palette.bg === item.bg ? 'border-gray-900' : 'border-transparent'"
              :style="{ backgroundColor: item.bg }"
              :aria-label="t(item.zh, item.en)"
              @click="palette = item"
            ></button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GAvatar } from '../../../../src/components/ui/display/index.ts'
import { btnActiveClass, btnClass, inputClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const portrait = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#a78bfa"/>' +
    '</linearGradient></defs>' +
    '<rect width="96" height="96" fill="url(#g)"/>' +
    '<circle cx="48" cy="36" r="16" fill="#fff" fill-opacity="0.9"/>' +
    '<path d="M16 92c3-20 15-30 32-30s29 10 32 30z" fill="#fff" fill-opacity="0.9"/>' +
    '</svg>'
)}`

const name = ref('Ada Lovelace')
const size = ref(48)
const shape = ref<'circle' | 'square'>('circle')

const shapes = [{ value: 'circle' }, { value: 'square' }] as const

const palettes = [
  { bg: '#dbeafe', fg: '#1d4ed8', zh: '蓝色', en: 'Blue' },
  { bg: '#dcfce7', fg: '#15803d', zh: '绿色', en: 'Green' },
  { bg: '#fef3c7', fg: '#b45309', zh: '琥珀', en: 'Amber' },
  { bg: '#fee2e2', fg: '#b91c1c', zh: '红色', en: 'Red' }
]
const palette = ref(palettes[0]!)
</script>
