import type { ComputedRef, InjectionKey, Ref } from 'vue'

export interface ButtonGroupContext {
  size: ComputedRef<'xs' | 'sm' | 'md' | 'lg' | 'xl' | undefined>
  exclusive: ComputedRef<boolean>
  active: Ref<symbol | undefined>
}

export const BUTTON_GROUP_KEY: InjectionKey<ButtonGroupContext> = Symbol('g-button-group')
