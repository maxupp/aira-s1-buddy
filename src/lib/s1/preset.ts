/** Turns readable sound settings into the CCs that put the S-1 on that sound. */
import { initSound } from './init'
import { CC, CC_MAX, DELAY_SYNC_TIMES, fileToCc, findParameter, LFO_SYNC_RATES } from './parameters'
import type { DemoId } from './demos'

/** Short names for the settings that sounds use. */
const SETTINGS = {
  lfoWave: 12, lfoRate: 3, lfoSpeed: 79, lfoRestart: 105,
  range: 14, pitchLfo: 13, width: 15, widthFrom: 16, square: 19, saw: 20, sub: 21, subOctave: 22, noise: 23, noiseColour: 78,
  cutoff: 74, resonance: 71, filterEnv: 24, filterLfo: 25, keyboard: 26,
  attack: 73, decay: 75, sustain: 30, release: 72, trigger: 29, amp: 28,
  mode: 80, portamento: 31, glide: 5, pan: 10,
  voice2: 81, shift2: 85, voice3: 82, shift3: 86, voice4: 83, shift4: 87,
  delay: 92, delayTime: 90, reverb: 91, reverbTime: 89, chorus: 93,
} as const

/** Numbers are what the S-1 displays, texts are option names or note lengths. */
export type SoundSettings = Partial<Record<keyof typeof SETTINGS, number | string | boolean>>
export type Category = 'bass' | 'lead' | 'pad' | 'keys' | 'ambient' | 'drums' | 'moving' | 'effects' | 'imitations'

export interface Preset {
  name: string
  category: Category
  hint: string
  /** The demo that suits it best. */
  demo: DemoId
  settings: SoundSettings
}

function toCc(name: string, cc: number, value: number | string | boolean): number {
  const parameter = findParameter(cc)!
  if (typeof value === 'boolean') return value ? CC_MAX : 0
  if (typeof value === 'number') return parameter.range ? fileToCc(value, parameter.range) : value
  const list = cc === CC.lfoRate ? LFO_SYNC_RATES : cc === CC.delayTime ? DELAY_SYNC_TIMES : (parameter.options ?? [])
  const index = list.indexOf(value)
  if (index < 0) throw new RangeError(`${name} has no option "${value}"`)
  return index
}

/**
 * Everything to send for a sound: the init sound with the preset's settings on top, so nothing is left over from before.
 * A delay time is a note length, so it only applies when delay sync is known to be on.
 */
export function presetValues({ settings }: Preset, delaySynced: boolean | undefined): [cc: number, value: number][] {
  const own = new Map<number, number>()
  for (const [name, value] of Object.entries(settings)) {
    const cc = SETTINGS[name as keyof typeof SETTINGS]
    if (cc === CC.delayTime && !delaySynced) continue
    own.set(cc, toCc(name, cc, value))
  }
  if (typeof settings.lfoRate === 'string') own.set(CC.lfoSync, 1)
  return initSound(delaySynced).map(([cc, value]) => [cc, own.get(cc) ?? value])
}
