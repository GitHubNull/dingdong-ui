<template>
  <div class="grid max-w-xl gap-6">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
      <GCheckbox v-model="disabled" :label="t('禁用整组', 'Disable group')" />
      <GCheckbox v-model="hasError" :label="t('错误状态', 'Error state')" />
      <GCheckbox v-model="required" :label="t('必填标记', 'Required mark')" />
    </div>

    <GFieldset
      variant="bordered"
      :legend="t('代理设置', 'Proxy settings')"
      :description="t('配置抓包代理的监听地址与端口。', 'Configure the listening address and port of the proxy.')"
      :help="t('修改会写入本地配置文件。', 'Changes are written to the local config file.')"
      :disabled="disabled"
      :error="hasError"
      :required="required"
    >
      <GInput v-model="host" :label="t('主机', 'Host')" placeholder="127.0.0.1" />
      <GInput v-model="port" :label="t('端口', 'Port')" placeholder="8080" />
    </GFieldset>

    <GFieldset variant="filled" layout="inline" size="small">
      <template #legend>{{ t('快速开关', 'Quick toggles') }}</template>
      <GCheckbox v-model="httpsOnly" :label="t('仅 HTTPS', 'HTTPS only')" />
      <GSwitch v-model="autoStart">{{ t('随应用启动', 'Start with app') }}</GSwitch>
    </GFieldset>

    <GFieldset layout="horizontal" size="small" :legend="t('监听地址', 'Listen address')">
      <template #description>
        {{ t('horizontal 布局让字段并排展示。', 'The horizontal layout places fields side by side.') }}
      </template>
      <div class="w-40">
        <GInput v-model="ip" :label="t('IP', 'IP')" placeholder="0.0.0.0" />
      </div>
      <div class="w-32">
        <GInput v-model="mask" :label="t('掩码', 'Mask')" placeholder="24" />
      </div>
    </GFieldset>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GFieldset } from '../../../../src/components/ui/form/index.ts'
import { GCheckbox, GInput, GSwitch } from '../../../../src/components/ui/basic/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const disabled = ref(false)
const hasError = ref(false)
const required = ref(false)

const host = ref('127.0.0.1')
const port = ref('8080')
const httpsOnly = ref(true)
const autoStart = ref(true)
const ip = ref('0.0.0.0')
const mask = ref('24')
</script>
