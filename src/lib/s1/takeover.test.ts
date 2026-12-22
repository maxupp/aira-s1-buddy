import { describe, expect, it } from 'vitest'
import { CC, CC_MAX } from './parameters'
import { controlValue, takesOver } from './takeover'
import { applyLive, unknownSound } from './sound'

const CHORUS = 93
const VOICE_2 = 81

describe('a knob on a controller', () => {
  it.each([
    ['cutoff', CC.cutoff, 0, 0],
    ['cutoff', CC.cutoff, 77, 77],
    ['transpose', CC.transpose, 0, 52],
    ['transpose', CC.transpose, CC_MAX, 76],
    ['chorus', CHORUS, 0, 0],
    ['chorus', CHORUS, 64, 2],
    ['chorus', CHORUS, CC_MAX, 4],
    ['a switch', VOICE_2, 63, 0],
    ['a switch', VOICE_2, 64, CC_MAX],
  ])('covers the whole range of %s', (_, cc, input, expected) => {
    expect(controlValue(cc, input, unknownSound())).toBe(expected)
  })

  it('steps through note lengths while the LFO is synced', () => {
    const sound = unknownSound()
    applyLive(sound, CC.lfoSync, 1)
    expect(controlValue(CC.lfoRate, CC_MAX, sound)).toBe(30)
  })

  it.each([
    ['passes the value going up', 10, 70, 60, true],
    ['passes the value going down', 90, 50, 60, true],
    ['comes close', 10, 58, 60, true],
    ['is still below', 10, 40, 60, false],
    ['moves away', 80, 90, 60, false],
    ['starts right there', undefined, 61, 60, true],
    ['starts far away', undefined, 10, 60, false],
  ])('takes over when it %s', (_, from, to, current, expected) => {
    expect(takesOver(from, to, current)).toBe(expected)
  })
})
