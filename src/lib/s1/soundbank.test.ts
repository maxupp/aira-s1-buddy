import { describe, expect, it } from 'vitest'
import { demoPattern, DEMOS, type DemoId } from './demos'
import { CC, findParameter, LFO_SYNC_RATES, PARAMETERS } from './parameters'
import { readSequence } from './playback'
import { presetValues, type Preset } from './preset'
import { SOUNDBANK } from './soundbank'

const preset = (settings: Preset['settings']): Preset => ({ name: 'Test', category: 'bass', hint: '', demo: 'bass', settings })
const values = (settings: Preset['settings'], delaySynced?: boolean) => new Map(presetValues(preset(settings), delaySynced))

describe('sound bank', () => {
  it('holds 50 differently named sounds across all categories', () => {
    expect(SOUNDBANK).toHaveLength(50)
    expect(new Set(SOUNDBANK.map((p) => p.name)).size).toBe(50)
    for (const category of ['bass', 'lead', 'pad']) {
      expect(SOUNDBANK.filter((p) => p.category === category).length).toBeGreaterThanOrEqual(15)
    }
  })

  it.each(SOUNDBANK.map((p) => [p.name, p] as const))('%s only uses values the S-1 has, and makes a sound', (_, sound) => {
    const sent = new Map(presetValues(sound, true))
    expect(sent.size).toBe(PARAMETERS.filter((p) => p.key).length)
    for (const [cc, value] of sent) {
      const { ccRange = [0, 127], options } = findParameter(cc)!
      expect(value).toBeGreaterThanOrEqual(ccRange[0])
      expect(value).toBeLessThanOrEqual(options ? options.length - 1 : ccRange[1])
    }
    const sources = [19, 20, 21, 23].map((cc) => sent.get(cc)!)
    expect(Math.max(...sources)).toBeGreaterThan(0)
    for (const setting of Object.values(sound.settings)) {
      if (typeof setting === 'number') expect(setting).toBeLessThanOrEqual(255)
    }
  })

  it('has no two sounds with the same settings', () => {
    expect(new Set(SOUNDBANK.map((p) => JSON.stringify(presetValues(p, true)))).size).toBe(50)
  })
})

describe('preset settings', () => {
  it('converts displayed numbers, options, shifts and switches', () => {
    const sent = values({ cutoff: 255, mode: 'Chord', shift2: 7, voice3: false })
    expect([74, 80, 85, 82].map((cc) => sent.get(cc))).toEqual([127, 3, 71, 0])
  })

  it('turns LFO sync on for a note length and off for a number', () => {
    const synced = values({ lfoRate: '1/8' })
    expect([synced.get(CC.lfoSync), synced.get(CC.lfoRate)]).toEqual([1, LFO_SYNC_RATES.indexOf('1/8')])
    expect(values({ lfoRate: 255 }).get(CC.lfoSync)).toBe(0)
  })

  it.each([[true, 14], [false, 87], [undefined, undefined]])('sends a delay note length only when sync is %s', (synced, expected) => {
    expect(values({ delayTime: '1/8D' }, synced).get(CC.delayTime)).toBe(expected)
  })

  it('refuses an option that does not exist', () => {
    expect(() => values({ mode: 'Duo' })).toThrow('mode has no option "Duo"')
  })
})

describe('demos', () => {
  it.each(Object.keys(DEMOS) as DemoId[])('%s fills whole bars and has notes', (id) => {
    const { steps } = readSequence(demoPattern(id))
    expect(steps.length % 16).toBe(0)
    expect(steps.some((step) => step.notes.some(Boolean))).toBe(true)
  })

  it('can follow another tempo', () => {
    expect(readSequence(demoPattern('bass', 60)).stepMs).toBe(250)
  })
})
