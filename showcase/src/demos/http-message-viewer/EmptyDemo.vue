<template>
  <div class="demo-http-empty">
    <GHttpMessageViewer
      :request="null"
      :response="null"
    />
  </div>
</template>

<script setup lang="ts">
import { GHttpMessageViewer } from '../../../../src/components/ui'
</script>

<style scoped>
.demo-http-empty {
  height: 360px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}
</style>
