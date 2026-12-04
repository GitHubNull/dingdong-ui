import type { ContainerDensity, ControlDensity, DensityKind } from './types/density'

export const CONTAINER_DENSITIES = ['tight', 'compact', 'normal', 'relaxed', 'loose'] as const
export const CONTROL_DENSITIES = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const

export const CONTAINER_TO_CONTROL: Record<ContainerDensity, ControlDensity> = {
  tight: 'xxs', compact: 'sm', normal: 'md', relaxed: 'lg', loose: 'xxl'
}
export const CONTROL_TO_CONTAINER: Record<ControlDensity, ContainerDensity> = {
  xxs: 'tight', xs: 'compact', sm: 'compact', md: 'normal', lg: 'relaxed', xl: 'relaxed', xxl: 'loose'
}

export interface DensityTokens {
  px: number
  py: number
  gap: number
  minHeight: number
  iconSize: number
  rowHeight: number
  spacer: number
}

export const CONTROL_DENSITY_TOKENS: Record<ControlDensity, DensityTokens> = {
  xxs: { px: 4, py: 1, gap: 2, minHeight: 24, iconSize: 12, rowHeight: 32, spacer: 2 },
  xs: { px: 6, py: 2, gap: 3, minHeight: 28, iconSize: 14, rowHeight: 44, spacer: 4 },
  sm: { px: 8, py: 3, gap: 4, minHeight: 32, iconSize: 16, rowHeight: 44, spacer: 4 },
  md: { px: 12, py: 4, gap: 6, minHeight: 36, iconSize: 20, rowHeight: 64, spacer: 8 },
  lg: { px: 16, py: 6, gap: 8, minHeight: 40, iconSize: 24, rowHeight: 76, spacer: 12 },
  xl: { px: 20, py: 8, gap: 10, minHeight: 44, iconSize: 28, rowHeight: 76, spacer: 12 },
  xxl: { px: 24, py: 10, gap: 12, minHeight: 48, iconSize: 32, rowHeight: 100, spacer: 16 }
}
export const CONTAINER_DENSITY_TOKENS: Record<ContainerDensity, DensityTokens> = {
  tight: { ...CONTROL_DENSITY_TOKENS.xxs, px: 4, py: 2, gap: 2 },
  compact: { ...CONTROL_DENSITY_TOKENS.sm, px: 8, py: 4, gap: 4 },
  normal: { ...CONTROL_DENSITY_TOKENS.md, px: 16, py: 12, gap: 8 },
  relaxed: { ...CONTROL_DENSITY_TOKENS.lg, px: 24, py: 16, gap: 12 },
  loose: { ...CONTROL_DENSITY_TOKENS.xxl, px: 32, py: 24, gap: 16 }
}

export function densityLevelOf(value: unknown, kind: DensityKind): ControlDensity | undefined {
  if (typeof value !== 'string') return undefined
  if (kind === 'container') {
    return CONTAINER_DENSITIES.includes(value as ContainerDensity)
      ? CONTAINER_TO_CONTROL[value as ContainerDensity] : undefined
  }
  return CONTROL_DENSITIES.includes(value as ControlDensity) ? value as ControlDensity : undefined
}

export function densityTokensOf(level: ControlDensity | undefined, kind: DensityKind): DensityTokens | undefined {
  if (!level) return undefined
  return kind === 'container' ? CONTAINER_DENSITY_TOKENS[CONTROL_TO_CONTAINER[level]] : CONTROL_DENSITY_TOKENS[level]
}

export function densityVariables(namespace: string, tokens: DensityTokens | undefined): Record<string, string> {
  const values = { px: tokens?.px, py: tokens?.py, gap: tokens?.gap, 'min-height': tokens?.minHeight,
    'icon-size': tokens?.iconSize, 'row-height': tokens?.rowHeight, spacer: tokens?.spacer }
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [
    `--${namespace}-density-${key}`, value === undefined ? 'initial' : `${value}px`
  ]))
}
