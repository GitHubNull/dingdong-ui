import { computed, inject, provide, type ComputedRef, type InjectionKey } from 'vue'
import type { ContainerDensity, ControlDensity, DensityKind } from '../components/ui/types/density'
import { CONTROL_TO_CONTAINER, densityLevelOf, densityTokensOf, densityVariables } from '../components/ui/densityTokens'

export const DENSITY_KEY: InjectionKey<ComputedRef<ControlDensity | undefined>> = Symbol('g-density')

export function useDensity<K extends DensityKind>(value: () => unknown, kind: K, namespace: string) {
  const inherited = inject(DENSITY_KEY, computed<ControlDensity | undefined>(() => undefined))
  const local = computed(() => densityLevelOf(value(), kind))
  const level = computed(() => local.value ?? inherited.value)
  provide(DENSITY_KEY, level)
  const density = computed(() => (level.value
    ? kind === 'container' ? CONTROL_TO_CONTAINER[level.value] : level.value
    : undefined) as (K extends 'container' ? ContainerDensity : ControlDensity) | undefined)
  const tokens = computed(() => densityTokensOf(level.value, kind))
  const densityStyle = computed(() => densityVariables(namespace, tokens.value))
  const isExplicit = computed(() => local.value !== undefined)
  const isActive = computed(() => level.value !== undefined)
  return { density, level, tokens, densityStyle, isExplicit, isActive }
}
