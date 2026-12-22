import { describe, expect, it } from 'vitest'
import { CC } from './parameters'
import { vary } from './variation'

const SAW = 20
/** Always picks every control and moves it by the largest step, up or down. */
const [most, least] = [() => 0.999, () => 0]

describe('variation', () => {
  it('moves controls a little and names only those that changed', () => {
    const [[cc, value]] = vary([[CC.cutoff, 60]], most)
    expect(cc).toBe(CC.cutoff)
    expect(value).not.toBe(60)
    expect(Math.abs(value - 60)).toBeLessThanOrEqual(12)
  })

  it.each([1, 5, 64, 120, 127])('changes a value of %i and stays in range', (value) => {
    for (const random of [most, least, Math.random]) {
      const [[, next]] = vary([[SAW, value]], random)
      expect(next).not.toBe(value)
      expect(next).toBeGreaterThanOrEqual(1)
      expect(next).toBeLessThanOrEqual(127)
    }
  })

  it.each([
    ['what is off', [[SAW, 0], [CC.sustain, 0]]],
    ['pitch and switches', [[CC.transpose, 64], [CC.voiceMode, 2], [85, 71]]],
    ['a synced LFO rate', [[CC.lfoSync, 1], [CC.lfoRate, 15]]],
    ['a filter that rings in tune', [[CC.resonance, 127], [CC.cutoff, 55]]],
  ] as [string, [number, number][]][])('leaves %s alone', (_, values) => {
    expect(vary(values, least)).toEqual([])
  })
})
