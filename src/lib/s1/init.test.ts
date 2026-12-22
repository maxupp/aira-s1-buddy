import { describe, expect, it } from 'vitest'
import { initSound, initValue } from './init'
import { CC, PARAMETERS } from './parameters'
import { applyLive, unknownSound, type Sound } from './sound'

const synced = (cc?: number): Sound => {
  const sound = { ...unknownSound(), delaySynced: true }
  if (cc !== undefined) applyLive(sound, cc, 1)
  return sound
}

describe('reset values', () => {
  it.each([
    ['cutoff', 74, unknownSound(), 127],
    ['pan', CC.pan, unknownSound(), 64],
    ['transpose', CC.transpose, unknownSound(), 64],
    ['expression', CC.expression, unknownSound(), 127],
    ['mod wheel', CC.modWheel, unknownSound(), 0],
    ['free LFO rate', CC.lfoRate, unknownSound(), 60],
    ['synced LFO rate', CC.lfoRate, synced(CC.lfoSync), 15],
    ['free delay time', CC.delayTime, unknownSound(), 87],
    ['synced delay time', CC.delayTime, synced(), 14],
  ])('knows the default for %s', (_, cc, sound, expected) => {
    expect(initValue(cc, sound)).toBe(expected)
  })

  it('keeps every default within the range of its control', () => {
    for (const { cc, ccRange = [0, 127], options } of PARAMETERS) {
      const value = initValue(cc, unknownSound())
      expect(value).toBeGreaterThanOrEqual(ccRange[0])
      expect(value).toBeLessThanOrEqual(options ? options.length - 1 : ccRange[1])
    }
  })
})

describe('init sound', () => {
  it('covers every pattern setting and leaves performance controls alone', () => {
    expect(initSound(true).map(([cc]) => cc)).toEqual(PARAMETERS.filter((p) => p.key).map((p) => p.cc))
  })

  it('skips delay time while delay sync is unknown', () => {
    expect(initSound(undefined).some(([cc]) => cc === CC.delayTime)).toBe(false)
  })

  it('turns LFO sync off before setting a free rate', () => {
    const order = initSound(true).map(([cc]) => cc)
    expect(order.indexOf(CC.lfoSync)).toBeLessThan(order.indexOf(CC.lfoRate))
    expect(new Map(initSound(true)).get(CC.lfoRate)).toBe(60)
  })
})
