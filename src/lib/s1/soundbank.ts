/** Original recreations of familiar synth sounds, starting from the init sound. Values are what the S-1 displays, mostly 0-255. */
import type { DemoId } from './demos'
import type { Category, Preset, SoundSettings } from './preset'

const make = (category: Category, usualDemo: DemoId) => (name: string, hint: string, settings: SoundSettings, demo = usualDemo): Preset =>
  ({ name, category, hint, demo, settings })

const bass = make('bass', 'bass')
const lead = make('lead', 'melody')
const pad = make('pad', 'chords')

const MONO = { mode: 'Mono', range: '8′', square: 0 } as const
/** One note at a time without restarting the envelope when notes overlap. */
const LEGATO = { ...MONO, trigger: 'Gate', portamento: 'Auto' } as const
const UNISON = { mode: 'Unison', range: '8′', square: 0 } as const
const POLY = { mode: 'Poly', range: '8′', square: 0 } as const
/** Pulse width swept by the LFO, the classic way to thicken one oscillator. */
const PWM = { widthFrom: 'LFO', width: 140, lfoWave: 'Triangle' } as const
const VIBRATO = { lfoWave: 'Triangle', lfoRate: 150, pitchLfo: 34 } as const

export const SOUNDBANK: readonly Preset[] = [
  bass('Sub floor', 'Pure low end', { ...MONO, sub: 255, cutoff: 139, keyboard: 60, decay: 120, sustain: 230, release: 30 }),
  bass('Acid saw', 'Squelchy 303 style', { ...MONO, saw: 255, cutoff: 117, resonance: 205, filterEnv: 194, decay: 72, sustain: 0, release: 18, amp: 'Gate', portamento: 'On', glide: 22 }, 'acid'),
  bass('Acid square', 'Hollow, rubbery 303', { ...MONO, square: 255, widthFrom: 'Manual', width: 0, cutoff: 113, resonance: 215, filterEnv: 197, decay: 64, sustain: 0, release: 18, amp: 'Gate', portamento: 'On', glide: 22 }, 'acid'),
  bass('Fat stack', 'Three-oscillator Moog style', { ...UNISON, saw: 230, square: 120, widthFrom: 'Manual', width: 40, sub: 130, cutoff: 139, resonance: 45, filterEnv: 155, decay: 115, sustain: 60, release: 35 }),
  bass('Bass pedal', 'Huge and slow, for held notes', { ...MONO, range: '16′', saw: 255, square: 200, widthFrom: 'Manual', width: 30, cutoff: 155, resonance: 25, filterEnv: 100, attack: 8, decay: 150, sustain: 160, release: 85 }),
  bass('Reese', 'Beating, detuned jungle bass', { ...UNISON, range: '16′', saw: 255, sub: 0, cutoff: 180, resonance: 30, filterLfo: 45, lfoRate: 40, decay: 120, sustain: 255, release: 40, chorus: '2' }),
  bass('Rubber', 'Round and bouncy SH-101', { ...MONO, square: 255, widthFrom: 'Manual', width: 70, sub: 220, cutoff: 155, resonance: 45, filterEnv: 185, decay: 100, sustain: 25, release: 25 }),
  bass('Juno bass', 'Warm with chorus', { ...MONO, saw: 190, square: 150, widthFrom: 'Manual', width: 60, sub: 180, cutoff: 144, resonance: 20, filterEnv: 130, decay: 105, sustain: 80, release: 30, chorus: '1' }),
  bass('Finger pluck', 'Short and woody', { ...MONO, square: 255, widthFrom: 'Manual', width: 120, saw: 160, sub: 200, cutoff: 160, resonance: 35, filterEnv: 203, keyboard: 60, decay: 85, sustain: 12, release: 28 }),
  bass('Night drive', 'Synthwave eighths', { ...MONO, saw: 245, square: 200, widthFrom: 'Manual', width: 20, sub: 180, cutoff: 147, resonance: 35, filterEnv: 190, decay: 88, sustain: 15, release: 30, chorus: '1', reverb: 20 }),
  bass('Organ house', 'Early nineties club', { ...MONO, square: 255, widthFrom: 'Manual', width: 0, sub: 255, cutoff: 175, resonance: 10, filterEnv: 107, keyboard: 90, decay: 90, sustain: 0, release: 30 }),
  bass('Disco machine', 'Relentless sequencer pulse', { ...MONO, saw: 255, sub: 160, cutoff: 165, resonance: 45, filterEnv: 205, decay: 95, sustain: 0, release: 26, delay: 70, delayTime: '1/16', square: 220, widthFrom: 'Manual', width: 0 }, 'arpeggio'),
  bass('Boom', 'Long 808 style tail', { ...MONO, sub: 255, cutoff: 140, resonance: 15, filterEnv: 80, decay: 195, sustain: 0, release: 165 }),
  bass('Dub weight', 'Deep, with echo', { ...MONO, sub: 255, square: 130, widthFrom: 'Manual', width: 0, cutoff: 135, filterEnv: 80, decay: 110, sustain: 150, release: 45, delay: 75, delayTime: '1/8D', reverb: 35 }),
  bass('Wobble', 'Filter pumping in eighths', { ...LEGATO, saw: 220, square: 200, widthFrom: 'Manual', width: 50, sub: 220, cutoff: 151, resonance: 95, filterLfo: 165, lfoWave: 'Triangle', lfoRate: '1/8', lfoRestart: 'On', sustain: 255, release: 30 }),
  bass('Growler', 'Freaky: filter shaken at audio speed', { ...LEGATO, saw: 255, sub: 230, noise: 25, cutoff: 172, resonance: 80, filterLfo: 130, filterEnv: 90, lfoWave: 'Square', lfoSpeed: 'Fast', lfoRate: 110, decay: 120, sustain: 170, release: 30 }),
  bass('Drainpipe', 'Freaky: the filter rings at its own pitch', { ...MONO, square: 90, widthFrom: 'Manual', width: 210, noise: 30, cutoff: 130, resonance: 238, filterEnv: 60, keyboard: 255, decay: 62, sustain: 0, release: 40, reverb: 45 }, 'acid'),

  lead('Solo saw', 'Bright, singing mono lead', { ...LEGATO, saw: 255, cutoff: 194, resonance: 30, filterEnv: 100, attack: 4, decay: 130, sustain: 190, release: 50, glide: 30, ...VIBRATO, delay: 60, delayTime: '1/8D', mode: 'Unison' }),
  lead('Prog glider', 'Wide sliding seventies solo', { ...UNISON, range: '8′', saw: 160, square: 100, widthFrom: 'Manual', width: 0, cutoff: 180, resonance: 55, filterEnv: 125, decay: 140, sustain: 180, release: 45, portamento: 'On', glide: 90 }),
  lead('Super stack', 'Trance style detuned saws', { ...UNISON, saw: 170, cutoff: 234, resonance: 15, keyboard: 60, decay: 140, sustain: 230, release: 90, chorus: '3', reverb: 85, delay: 65, delayTime: '1/8D' }),
  lead('Hoover', 'Rave alarm', { ...UNISON, ...PWM, range: '16′', saw: 160, square: 150, sub: 90, subOctave: '−1', lfoRate: 150, cutoff: 216, resonance: 30, attack: 6, decay: 140, sustain: 230, release: 80, portamento: 'On', glide: 75, chorus: '4', reverb: 60 }),
  lead('Hollow reed', 'Clarinet-like square', { ...LEGATO, square: 255, widthFrom: 'Manual', width: 0, cutoff: 163, resonance: 15, filterEnv: 60, keyboard: 120, attack: 18, decay: 120, sustain: 200, release: 45, ...VIBRATO, pitchLfo: 26, reverb: 60 }),
  lead('Theremin', 'Spooky sliding sine', { ...LEGATO, square: 255, widthFrom: 'Manual', width: 0, cutoff: 115, keyboard: 235, attack: 45, sustain: 255, release: 75, portamento: 'On', glide: 85, ...VIBRATO, pitchLfo: 48, reverb: 115 }),
  lead('G whistle', 'High West Coast whine', { ...LEGATO, range: '4′', saw: 235, cutoff: 190, resonance: 35, keyboard: 110, attack: 6, sustain: 255, release: 35, portamento: 'On', glide: 60, ...VIBRATO, pitchLfo: 32, reverb: 30, mode: 'Unison' }),
  lead('Pulse hero', 'Thin eight-bit pulse', { ...MONO, square: 255, widthFrom: 'Manual', width: 175, cutoff: 255, decay: 95, sustain: 150, release: 12, ...VIBRATO, pitchLfo: 28 }, 'arpeggio'),
  lead('Trance pluck', 'Short, wet and bright', { ...POLY, saw: 255, square: 90, widthFrom: 'Manual', width: 60, cutoff: 151, resonance: 45, filterEnv: 194, keyboard: 60, decay: 72, sustain: 0, release: 80, delay: 115, delayTime: '1/8D', reverb: 90, chorus: '2' }, 'arpeggio'),
  lead('Poly brass', 'Eighties fanfare', { ...POLY, saw: 255, square: 60, widthFrom: 'Manual', width: 30, cutoff: 151, resonance: 20, filterEnv: 155, keyboard: 60, attack: 32, decay: 140, sustain: 150, release: 60, chorus: '1', reverb: 60 }, 'chords'),
  lead('Soft keys', 'Mellow electric piano', { ...POLY, square: 210, widthFrom: 'Manual', width: 40, sub: 60, subOctave: '−1', cutoff: 151, resonance: 10, filterEnv: 130, keyboard: 100, decay: 150, sustain: 0, release: 95, chorus: '2', reverb: 65 }, 'chords'),
  lead('Wah talker', 'Vowel-like filter opening', { ...MONO, saw: 255, square: 220, ...PWM, width: 120, lfoRate: 70, cutoff: 139, resonance: 150, filterEnv: 172, attack: 52, decay: 115, sustain: 40, release: 45, delay: 50 }),
  lead('Rave stab', 'One key plays a minor chord', { ...POLY, mode: 'Chord', saw: 255, square: 200, widthFrom: 'Manual', width: 0, voice2: true, shift2: 3, voice3: true, shift3: 7, voice4: true, shift4: 12, cutoff: 180, resonance: 50, filterEnv: 170, decay: 95, sustain: 0, release: 45, reverb: 75, delay: 60, delayTime: '1/8D' }, 'bass'),
  lead('Screamer', 'Resonance pushed to the edge', { ...LEGATO, saw: 255, square: 160, widthFrom: 'Manual', width: 0, sub: 60, cutoff: 162, resonance: 225, filterEnv: 155, keyboard: 70, decay: 125, sustain: 90, release: 40, glide: 30, delay: 80, delayTime: '1/8D' }, 'acid'),
  lead('Trill bot', 'Freaky: the pitch flips up and down', { ...MONO, square: 240, widthFrom: 'Manual', width: 90, cutoff: 220, pitchLfo: 110, lfoWave: 'Square', lfoRate: '1/32', lfoRestart: 'On', sustain: 220, release: 20, delay: 45 }),
  lead('Ray gun', 'Freaky: every note is a falling zap', { ...MONO, range: '4′', saw: 255, square: 255, widthFrom: 'Manual', width: 0, cutoff: 243, resonance: 30, pitchLfo: 200, lfoWave: 'Inverted saw', lfoRate: 130, lfoRestart: 'On', decay: 95, sustain: 40, release: 60, delay: 95, delayTime: '1/16D', reverb: 60 }, 'arpeggio'),
  lead('Broken modem', 'Freaky: random pitch and filter', { ...MONO, square: 230, widthFrom: 'LFO', width: 220, noise: 20, cutoff: 171, resonance: 165, filterLfo: 160, pitchLfo: 150, lfoWave: 'Random', lfoRate: '1/16', sustain: 230, release: 25, delay: 85, delayTime: '1/16D' }),

  pad('Juno strings', 'Classic chorused ensemble', { ...POLY, ...PWM, saw: 130, square: 105, sub: 40, lfoRate: 60, cutoff: 194, resonance: 8, keyboard: 80, attack: 120, decay: 150, sustain: 220, release: 165, chorus: '2', reverb: 90 }),
  pad('Slow pulse', 'Drifting pulse width', { ...POLY, ...PWM, width: 170, square: 150, lfoRate: 36, cutoff: 185, resonance: 15, keyboard: 70, attack: 135, sustain: 255, release: 180, chorus: '1', reverb: 100 }),
  pad('Warm blanket', 'Soft, dark and round', { ...POLY, saw: 230, sub: 130, subOctave: '−1', cutoff: 162, resonance: 5, filterEnv: 60, keyboard: 70, attack: 140, decay: 160, sustain: 220, release: 185, chorus: '1', reverb: 95 }),
  pad('Rainy city', 'Sci-fi brass swell', { ...POLY, range: '16′', saw: 255, square: 80, widthFrom: 'Manual', width: 30, cutoff: 139, resonance: 28, filterEnv: 167, keyboard: 60, attack: 125, decay: 190, sustain: 130, release: 200, pitchLfo: 22, lfoRate: 140, chorus: '1', reverb: 175, reverbTime: 235 }),
  pad('String machine', 'Thin, phasing seventies strings', { ...POLY, range: '4′', saw: 255, cutoff: 216, resonance: 5, keyboard: 60, attack: 95, sustain: 255, release: 145, pitchLfo: 18, lfoRate: 150, chorus: '4', reverb: 75 }),
  pad('Glass', 'Clear and shimmering', { ...POLY, range: '4′', square: 200, widthFrom: 'Manual', width: 120, cutoff: 171, resonance: 95, filterEnv: 90, keyboard: 180, attack: 85, decay: 170, sustain: 130, release: 200, chorus: '3', reverb: 150, delay: 60 }),
  pad('Vapour choir', 'Breathy and vowel-like', { ...POLY, ...PWM, width: 110, square: 210, noise: 22, noiseColour: 'Pink', lfoRate: 130, cutoff: 158, resonance: 125, keyboard: 150, attack: 125, sustain: 235, release: 175, pitchLfo: 18, chorus: '2', reverb: 150 }),
  pad('Long sweep', 'Resonant filter opening slowly', { ...POLY, saw: 240, square: 120, ...PWM, width: 120, lfoRate: 45, cutoff: 121, resonance: 120, filterEnv: 194, attack: 195, decay: 200, sustain: 110, release: 200, chorus: '2', reverb: 110 }),
  pad('Church organ', 'Steady and wide', { ...POLY, square: 85, widthFrom: 'Manual', width: 0, sub: 65, subOctave: '−1', saw: 30, cutoff: 205, keyboard: 60, attack: 14, sustain: 255, release: 70, chorus: '1', reverb: 165, reverbTime: 235 }),
  pad('Bell haze', 'Struck, then dissolving', { ...POLY, range: '2′', square: 190, widthFrom: 'Manual', width: 200, cutoff: 135, resonance: 110, filterEnv: 130, keyboard: 200, attack: 0, decay: 185, sustain: 0, release: 200, delay: 110, delayTime: '1/8D', reverb: 175, chorus: '2' }, 'arpeggio'),
  pad('Night bus', 'Low, murky drone', { ...POLY, range: '16′', saw: 200, sub: 200, noise: 14, noiseColour: 'Pink', cutoff: 150, resonance: 60, filterLfo: 60, lfoRate: 22, attack: 150, sustain: 255, release: 200, chorus: '2', reverb: 140 }),
  pad('Trance gate', 'Chopped in rhythm', { ...POLY, saw: 255, cutoff: 151, resonance: 35, filterLfo: 215, lfoWave: 'Square', lfoRate: '1/8', lfoRestart: 'On', attack: 10, sustain: 255, release: 90, chorus: '3', reverb: 85, delay: 70, delayTime: '1/8D' }),
  pad('Warped tape', 'Seasick pitch drift', { ...POLY, saw: 170, square: 170, widthFrom: 'Manual', width: 50, cutoff: 185, resonance: 15, noise: 10, noiseColour: 'Pink', pitchLfo: 36, lfoWave: 'Triangle', lfoRate: 72, attack: 70, decay: 160, sustain: 190, release: 150, chorus: '2', reverb: 110 }),
  pad('Bubble tank', 'Freaky: random filter blips', { ...POLY, saw: 150, square: 170, widthFrom: 'Manual', width: 80, cutoff: 162, resonance: 190, filterLfo: 170, keyboard: 80, lfoWave: 'Random', lfoRate: '1/16', attack: 60, sustain: 235, release: 170, delay: 105, delayTime: '1/8D', reverb: 130 }),
  pad('Solar wind', 'Freaky: noise tuned by the keys', { ...POLY, noise: 130, noiseColour: 'White', saw: 0, cutoff: 107, resonance: 205, filterLfo: 30, keyboard: 255, lfoRate: 30, attack: 145, sustain: 255, release: 205, chorus: '3', reverb: 180, reverbTime: 240 }),
  pad('Clockwork', 'Freaky: held chords tick by themselves', { ...POLY, square: 210, widthFrom: 'Manual', width: 130, saw: 90, cutoff: 139, resonance: 80, filterEnv: 184, keyboard: 60, trigger: 'LFO', lfoRate: '1/8', decay: 62, sustain: 0, release: 80, delay: 120, delayTime: '1/8D', reverb: 120 }),
]
