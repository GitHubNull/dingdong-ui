import { describe, expect, it } from 'vitest'
import { chooseRulerStep } from '@/components/ui/display/screenshot/rulerUtils'

describe('rulerUtils chooseRulerStep', () => {
  it('按缩放比例选择主要刻度与次要刻度，保证主要刻度间距适中', () => {
    expect(chooseRulerStep(1)).toEqual({ major: 100, minor: 20 })
    expect(chooseRulerStep(2)).toEqual({ major: 50, minor: 10 })
    expect(chooseRulerStep(0.5)).toEqual({ major: 200, minor: 40 })
    expect(chooseRulerStep(0.25)).toEqual({ major: 500, minor: 100 })
    expect(chooseRulerStep(4)).toEqual({ major: 20, minor: 4 })
    expect(chooseRulerStep(0)).toEqual({ major: 100, minor: 20 })
  })
})
