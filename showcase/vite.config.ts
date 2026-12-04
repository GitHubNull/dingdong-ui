import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 组件展示站：root 固定为自身目录，依赖向上解析到仓库根 node_modules
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-vue': ['vue', 'vue-i18n'],
          'vendor-remixicon': ['@remixicon/vue']
        }
      }
    }
  },
  server: {
    port: 5200,
    strictPort: true
  }
})
