/**
 * Toast 通知服务
 * 提供全局的Toast通知功能
 */

import { ref } from 'vue'
import type { ToastOptions } from '../components/ui/feedback/GToast.vue'

interface Toast extends Required<Omit<ToastOptions, 'id'>> {
  id: string
}

const toasts = ref<Toast[]>([])
const timers = new Map<string, ReturnType<typeof setTimeout>>()
let toastIdCounter = 0

export function useToast() {
  const cancelTimer = (id: string) => {
    const timer = timers.get(id)
    if (timer !== undefined) {
      clearTimeout(timer)
      timers.delete(id)
    }
  }

  const dismiss = (id: string) => {
    cancelTimer(id)
    const index = toasts.value.findIndex(toast => toast.id === id)
    if (index > -1) {
      toasts.value.splice(index, 1)
    }
  }

  const show = (options: ToastOptions) => {
    const toast: Toast = {
      id: options.id || `toast-${++toastIdCounter}`,
      type: options.type || 'info',
      title: options.title || '',
      message: options.message,
      duration: options.duration ?? 4000,
      dismissible: options.dismissible ?? true
    }

    cancelTimer(toast.id)
    toasts.value.push(toast)

    if (toast.duration > 0) {
      timers.set(toast.id, setTimeout(() => {
        dismiss(toast.id)
      }, toast.duration))
    }

    return toast.id
  }

  const clear = () => {
    for (const id of timers.keys()) cancelTimer(id)
    toasts.value = []
  }

  // 便捷方法
  const success = (message: string, options?: Partial<ToastOptions>) => {
    return show({ ...options, type: 'success', message })
  }

  const error = (message: string, options?: Partial<ToastOptions>) => {
    return show({ ...options, type: 'error', message })
  }

  const warning = (message: string, options?: Partial<ToastOptions>) => {
    return show({ ...options, type: 'warning', message })
  }

  const info = (message: string, options?: Partial<ToastOptions>) => {
    return show({ ...options, type: 'info', message })
  }

  return {
    toasts,
    show,
    dismiss,
    clear,
    success,
    error,
    warning,
    info
  }
}

// 全局Toast实例
export const toast = useToast()