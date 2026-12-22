/** Building blocks for the sound bank. Values are what the S-1 displays, mostly 0-255. */
import type { DemoId } from '../demos'
import type { Category, Preset, SoundSettings } from '../preset'

export const make =
  (category: Category, usualDemo: DemoId) =>
  (name: string, hint: string, settings: SoundSettings, demo = usualDemo): Preset => ({ name, category, hint, demo, settings })

export const MONO = { mode: 'Mono', range: '8′', square: 0 } as const
/** One note at a time without restarting the envelope when notes overlap. */
export const LEGATO = { ...MONO, trigger: 'Gate', portamento: 'Auto' } as const
export const UNISON = { mode: 'Unison', range: '8′', square: 0 } as const
export const POLY = { mode: 'Poly', range: '8′', square: 0 } as const
/** Pulse width swept by the LFO, the classic way to thicken one oscillator. */
export const PWM = { widthFrom: 'LFO', width: 140, lfoWave: 'Triangle' } as const
export const VIBRATO = { lfoWave: 'Triangle', lfoRate: 130, pitchLfo: 34 } as const
/** The filter rings by itself and makes the tone. The sub only sets it off. */
export const RING = { sub: 10, resonance: 255 } as const
/** Cutoffs at which a filter that follows the keys rings in tune. */
export const RING_OCTAVE_DOWN = 66
export const RING_OCTAVE = 110
export const RING_TWO_OCTAVES = 132
export const RING_THREE_OCTAVES = 155
/** The LFO at its fastest, about 70 times a second. Shaking the pitch then adds metallic side tones. */
export const CLANG = { lfoSpeed: 'Fast', lfoRate: 255, lfoWave: 'Triangle' } as const
/** The LFO plays the envelope again and again while a key is held. */
export const RETRIGGER = { trigger: 'LFO', lfoRestart: 'On', sustain: 0 } as const

/** A square wave of fixed width. 0 is hollow, higher is thinner. */
export const pulse = (level: number, width = 0) => ({ square: level, widthFrom: 'Manual', width })
/** One key plays several notes, given in semitones above it. */
export const chord = (...shifts: number[]) =>
  Object.fromEntries([['mode', 'Chord'], ...[2, 3, 4].flatMap((voice, i) => [[`voice${voice}`, shifts[i] !== undefined], [`shift${voice}`, shifts[i] ?? 0]])]) as SoundSettings
