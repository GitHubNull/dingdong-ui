import type { ComputedRef, InjectionKey } from 'vue'

export interface ViewStackContext {
  current: ComputedRef<string | number>
  lazy: ComputedRef<boolean>
}

export const VIEW_STACK_KEY: InjectionKey<ViewStackContext> = Symbol('g-view-stack')