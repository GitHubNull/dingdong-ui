import { reactive } from 'vue'

function parseHash(): string {
  const raw = window.location.hash.replace(/^#/, '')
  return raw === '' ? '/' : raw
}

export const route = reactive({ path: parseHash() })

export function initRouter(onChange?: () => void): void {
  window.addEventListener('hashchange', () => {
    route.path = parseHash()
    onChange?.()
  })
}

export function navigate(to: string): void {
  window.location.hash = `#${to}`
}
