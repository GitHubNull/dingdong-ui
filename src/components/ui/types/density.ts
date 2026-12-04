export type ContainerDensity = 'tight' | 'compact' | 'normal' | 'relaxed' | 'loose'
export type ControlDensity = 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
export type DensityKind = 'container' | 'control'

export interface ContainerDensityProps {
  density?: ContainerDensity
}

export interface ControlDensityProps {
  density?: ControlDensity
}
