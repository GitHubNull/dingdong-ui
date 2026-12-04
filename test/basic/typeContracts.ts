import type { ButtonProps, InputProps, SelectOption, SelectProps } from '../../src/components/ui/types/basic'

export const button: ButtonProps = { variant: 'toolbar', size: 'xs', layout: 'vertical', iconOnly: true, title: 'Tool', density: 'xxs' }
export const input: InputProps = { modelValue: 'hello', size: 'sm', type: 'email', label: 'Email', error: 'Invalid', min: 0, max: 5, density: 'xxl' }
export const select: SelectProps = { options: [{ label: 'Zero', value: 0 }], modelValue: 0, label: 'Label', error: 'Error', ariaLabel: 'Select', density: 'md' }
// @ts-expect-error GButton uses variant, not the fictional type prop.
export const badButton: ButtonProps = { type: 'primary' }
// @ts-expect-error GButton size is xs/sm/md/lg/xl.
export const badButtonSize: ButtonProps = { size: 'small' }
// @ts-expect-error GInput does not implement a word counter.
export const badInput: InputProps = { showWordLimit: true }
// @ts-expect-error GInput is a string-valued input.
export const badInputValue: InputProps = { modelValue: 2 }
// @ts-expect-error GSelect requires options.
export const badSelect: SelectProps = {}
// @ts-expect-error GSelect is single-select, not a filterable dropdown.
export const badSelectFeature: SelectProps = { options: [], multiple: true }
// @ts-expect-error GSelect options are flat, not tree options.
export const badOption: SelectOption = { label: 'Tree', value: 'a', children: [] }
