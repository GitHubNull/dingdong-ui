import { describe, expect, it } from 'vitest'
import {
  angularDeltaDeg,
  candidateIndex,
  nearestEnabledIndex,
  pointerAngleDeg,
  rotationForIndex,
  screenAngleDeg,
  sectorSpanDeg,
  snapRotation
} from '@/components/ui/feedback/modeDialGeometry'

describe('modeDialGeometry', () => {
  it('divides the circle evenly', () => {
    expect(sectorSpanDeg(4)).toBe(90)
    expect(sectorSpanDeg(9)).toBeCloseTo(40)
  })

  it('maps each index to the rotation that brings it to the top marker', () => {
    expect(rotationForIndex(0, 4)).toBe(0)
    expect(rotationForIndex(1, 4)).toBe(-90)
    expect(rotationForIndex(2, 4)).toBe(-180)
    expect(rotationForIndex(3, 4)).toBe(-270)
  })

  it('wraps negative indexes', () => {
    expect(rotationForIndex(-1, 4)).toBe(-270)
  })

  it('computes screen angles normalized to [0, 360)', () => {
    expect(screenAngleDeg(0, 4, 0)).toBe(0)
    expect(screenAngleDeg(1, 4, -90)).toBe(0)
    expect(screenAngleDeg(3, 4, 0)).toBe(270)
  })

  it('finds the candidate index under the top marker', () => {
    expect(candidateIndex(0, 4)).toBe(0)
    expect(candidateIndex(-90, 4)).toBe(1)
    expect(candidateIndex(-180, 4)).toBe(2)
    expect(candidateIndex(-270, 4)).toBe(3)
    expect(candidateIndex(90, 4)).toBe(3)
  })

  it('snaps arbitrary rotations to sector-aligned angles', () => {
    expect(snapRotation(44, 4)).toBe(0)
    expect(snapRotation(46, 4)).toBe(90)
    expect(snapRotation(91, 4)).toBe(90)
    expect(snapRotation(136, 9)).toBe(120)
  })

  it('normalizes angular deltas into [-180, 180)', () => {
    expect(angularDeltaDeg(10, 40)).toBe(30)
    expect(angularDeltaDeg(350, 10)).toBe(20)
    expect(angularDeltaDeg(10, 350)).toBe(-20)
    expect(angularDeltaDeg(0, 180)).toBe(180)
    expect(angularDeltaDeg(180, 0)).toBe(-180)
  })

  it('computes pointer angles with 0 at the top and clockwise positive', () => {
    expect(pointerAngleDeg(0, 0, 0, -10)).toBeCloseTo(0)
    expect(pointerAngleDeg(0, 0, 10, 0)).toBeCloseTo(90)
    expect(pointerAngleDeg(0, 0, 0, 10)).toBeCloseTo(180)
    expect(pointerAngleDeg(0, 0, -10, 0)).toBeCloseTo(-90)
  })

  it('skips disabled sectors and picks the truly nearest enabled rotation', () => {
    const disabled = new Set([1])
    expect(nearestEnabledIndex(-90, 4, disabled)).toBe(0)
    expect(nearestEnabledIndex(-100, 4, disabled)).toBe(2)
    expect(nearestEnabledIndex(-140, 4, disabled)).toBe(2)
  })

  it('falls back to the plain candidate when nothing is disabled', () => {
    expect(nearestEnabledIndex(-90, 4, new Set())).toBe(1)
  })

  it('returns -1 when all sectors are disabled', () => {
    expect(nearestEnabledIndex(0, 2, new Set([0, 1]))).toBe(-1)
  })
})
