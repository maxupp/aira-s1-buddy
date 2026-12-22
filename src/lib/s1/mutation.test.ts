import { describe, expect, it } from 'vitest'
import { mutate } from './mutation'
import { CC } from './parameters'
import { presetValues } from './preset'
import { SOUNDBANK } from './soundbank'

type Values = [cc: number, value: number][]
const SHIFT = 85
const TRIES = 50
const [highest, lowest] = [() => 0.999, () => 0]

describe('mutation', () => {
  it.each(SOUNDBANK.map((p) => [p.name, p] as const))('changes %s audibly, within range and without silencing it', (_, sound) => {
    const values = presetValues(sound, undefined)
    const before = new Map(values)
    for (let i = 0; i < TRIES; i++) {
      const changes = mutate(values)
      expect(changes.length).toBeGreaterThanOrEqual(3)
      for (const [cc, value] of changes) {
        expect(value).toBeGreaterThanOrEqual(1)
        expect(value).toBeLessThanOrEqual(127)
        expect(Math.abs(value - before.get(cc)!)).toBeGreaterThanOrEqual(2)
      }
    }
  })

  it.each([
    ['a release of zero', [[CC.release, 0], [CC.attack, 0], [CC.sustain, 0]]],
    ['pitch and switches', [[CC.transpose, 64], [CC.voiceMode, 2], [SHIFT, 71]]],
    ['a synced LFO rate', [[CC.lfoSync, 1], [CC.lfoRate, 15]]],
    ['a filter that rings in tune', [[CC.resonance, 127], [CC.cutoff, 55], [CC.filterLfo, 0]]],
    ['the width of a square that is off', [[CC.square, 0], [CC.pulseWidth, 50]]],
  ] as [string, Values][])('leaves %s alone', (_, values) => {
    expect(mutate(values, highest)).toEqual([])
  })

  it('can switch on something that was off', () => {
    const [[cc, value]] = mutate([[CC.reverbLevel, 0]], lowest)
    expect(cc).toBe(CC.reverbLevel)
    expect(value).toBeGreaterThan(20)
  })

  it.each([[CC.cutoff, 45, 40], [CC.saw, 60, 30]])('does not turn control %i down from %i below %i', (cc, value, floor) => {
    for (let i = 0; i < TRIES; i++) for (const [, next] of mutate([[cc, value]])) expect(next).toBeGreaterThanOrEqual(floor)
  })

  it('does not push the filter into ringing', () => {
    for (let i = 0; i < TRIES; i++) for (const [, next] of mutate([[CC.resonance, 85]])) expect(next).toBeLessThan(90)
  })
})
