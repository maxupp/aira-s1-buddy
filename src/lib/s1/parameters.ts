/**
 * Everything the S-1 exposes over MIDI CC, and how each CC relates to its pattern file key.
 * Encodings adapted from S1Utility (GPL-3.0, https://github.com/denzlobin/S1Utility) and
 * checked against Roland's MIDI implementation chart v1.02.
 */
import type { PrmDocument } from '../prm/document'

export const CC_MAX = 127
export const CC_CENTRE = 64

export const LFO_SYNC_RATES = [
  '8/1', '6/1', '8/1T', '4/1', '3/1', '4/1T', '2/1', '1/1D', '2/1T', '1/1', '1/2D', '1/1T',
  '1/2', '1/4D', '1/2T', '1/4', '1/8D', '1/4T', '1/8', '1/16D', '1/8T', '1/16', '1/32D', '1/16T',
  '1/32', '1/64D', '1/32T', '1/64', '1/128D', '1/64T', '1/128',
]

export const DELAY_SYNC_TIMES = [
  '1/128', '1/64T', '1/128D', '1/64', '1/32T', '1/64D', '1/32', '1/16T',
  '1/32D', '1/16', '1/8T', '1/16D', '1/8', '1/4T', '1/8D', '1/4',
]

export type SectionId = 'lfo' | 'osc' | 'wave' | 'filter' | 'env' | 'voice' | 'fx' | 'perform'

interface Range {
  /** Lowest and highest value in the pattern file. */
  min: number
  max: number
  ccMin?: number
}

export interface Parameter {
  cc: number
  label: string
  section: SectionId
  kind: 'fader' | 'choice' | 'switch'
  /** Pattern file key; absent for performance controls that patterns do not store. */
  key?: string
  /** File range when it differs from the 0-127 of the CC. */
  range?: Range
  options?: readonly string[]
  /** CC limits when the control uses only part of 0-127. */
  ccRange?: [number, number]
  format?: (cc: number) => string
  /** Counts both ways from the centre. */
  bipolar?: boolean
}

export const BYTE: Range = { min: 0, max: 255 }
const FLAG: Range = { min: 0, max: 1 }
const SEMITONES: Range = { min: -64, max: 63 }
const MULTIPLIER: Range = { min: 7, max: 255, ccMin: 3 }

export function fileToCc(value: number, { min, max, ccMin = 0 }: Range): number {
  const clamped = Math.min(max, Math.max(min, value))
  return Math.round(ccMin + ((clamped - min) / (max - min)) * (CC_MAX - ccMin))
}

export function ccToFile(cc: number, { min, max, ccMin = 0 }: Range): number {
  const clamped = Math.min(CC_MAX, Math.max(ccMin, cc))
  return Math.round(min + ((clamped - ccMin) / (CC_MAX - ccMin)) * (max - min))
}

const signed = (value: number) => (value > 0 ? `+${value}` : String(value))
const fromCentre = (cc: number) => signed(cc - CC_CENTRE)
const asByte = (cc: number) => String(ccToFile(cc, BYTE))
/** 1.0 to 32.0 in half steps, as the S-1 displays it. */
const asMultiplier = (cc: number) => (Math.round((1 + ((cc - 3) * 31) / 124) * 2) / 2).toFixed(1)
/** The S-1 displays overtone as 0-200 although the file stores 0-255. */
const asOvertone = (cc: number) => String(Math.min(200, ccToFile(cc, BYTE)))
const asPan = (cc: number) => (cc === CC_CENTRE ? 'C' : cc < CC_CENTRE ? `L${CC_CENTRE - cc}` : `R${cc - CC_CENTRE}`)

const fader = (cc: number, label: string, section: SectionId, key?: string, extra: Partial<Parameter> = {}): Parameter =>
  ({ cc, label, section, key, kind: 'fader', range: BYTE, format: asByte, ...extra })
const choice = (cc: number, label: string, section: SectionId, key: string, options: readonly string[]): Parameter =>
  ({ cc, label, section, key, kind: 'choice', options })
const flag = (cc: number, label: string, section: SectionId, key?: string): Parameter =>
  ({ cc, label, section, key, kind: 'switch', range: FLAG })

const OFF_ON = ['Off', 'On'] as const
const TRANSPOSE_RANGE: [number, number] = [CC_CENTRE - 12, CC_CENTRE + 12]
const chordShift = { bipolar: true, range: SEMITONES, format: fromCentre, ccRange: TRANSPOSE_RANGE }

export const PARAMETERS: readonly Parameter[] = [
  choice(12, 'Wave', 'lfo', 'LFO_WAVE_FORM', ['Saw', 'Inverted saw', 'Triangle', 'Square', 'Random', 'Noise']),
  // Before the rate, because sync decides how the synth reads it.
  choice(106, 'Tempo sync', 'lfo', 'LFO_SYNC', OFF_ON),
  fader(3, 'Rate', 'lfo', 'LFO_RATE'),
  fader(17, 'Mod depth', 'lfo', 'LFO_MOD_DEPTH'),
  choice(79, 'Speed', 'lfo', 'LFO_MODE', ['Normal', 'Fast']),
  choice(105, 'Restart on key', 'lfo', 'LFO_KEY_TRIG', OFF_ON),

  choice(14, 'Range', 'osc', 'VCO_RANGE', ['64′', '32′', '16′', '8′', '4′', '2′']),
  fader(76, 'Fine tune', 'osc', 'FINE_TUNE', { bipolar: true, format: fromCentre }),
  fader(13, 'LFO', 'osc', 'VCO_MOD_DEPTH'),
  fader(18, 'Bend', 'osc', 'VCO_BEND_SENS', { range: { min: 0, max: 240 }, format: (cc) => String(ccToFile(cc, { min: 0, max: 240 })) }),
  fader(15, 'Pulse width', 'osc', 'VCO_PULSE_WIDTH'),
  choice(16, 'Pulse width from', 'osc', 'VCO_PWM_SOURCE', ['Envelope', 'Manual', 'LFO']),
  fader(19, 'Square', 'osc', 'VCO_PWM_LEVEL'),
  fader(20, 'Saw', 'osc', 'VCO_SAW_LEVEL'),
  fader(21, 'Sub', 'osc', 'VCO_SUB_LEVEL'),
  fader(23, 'Noise', 'osc', 'VCO_NOISE_LEVEL'),
  choice(22, 'Sub octave', 'osc', 'VCO_SUB_TYPE', ['−2 asym', '−2', '−1']),
  choice(78, 'Noise colour', 'osc', 'NOISE_MODE', ['Pink', 'White']),

  choice(107, 'Draw', 'wave', 'OSC_DRAW_SW', ['Off', 'Step', 'Slope']),
  fader(102, 'Draw multiply', 'wave', 'OSC_DRAW_MULT', { range: MULTIPLIER, ccRange: [3, CC_MAX], format: asMultiplier }),
  fader(103, 'Chop overtone', 'wave', 'OSC_CHOP_OVERTONE', { format: asOvertone }),
  fader(104, 'Chop comb', 'wave', 'OSC_CHOP_COMB', { range: MULTIPLIER, ccRange: [3, CC_MAX], format: asMultiplier }),

  fader(74, 'Cutoff', 'filter', 'VCF_CUTOFF'),
  fader(71, 'Resonance', 'filter', 'VCF_RESONANCE'),
  fader(24, 'Envelope', 'filter', 'VCF_ENV_DEPTH'),
  fader(25, 'LFO', 'filter', 'VCF_MOD_DEPTH'),
  fader(26, 'Keyboard', 'filter', 'VCF_KEY_FOLLOW'),
  fader(27, 'Bend', 'filter', 'VCF_BEND_SENS'),

  fader(73, 'Attack', 'env', 'ENV_ATTACK'),
  fader(75, 'Decay', 'env', 'ENV_DECAY'),
  fader(30, 'Sustain', 'env', 'ENV_SUSTAIN'),
  fader(72, 'Release', 'env', 'ENV_RELEASE'),
  choice(29, 'Trigger', 'env', 'ENV_TRG_MODE', ['LFO', 'Gate', 'Gate + trig']),
  choice(28, 'Amp follows', 'env', 'VCA_ENV_MODE', ['Gate', 'Envelope']),

  choice(80, 'Mode', 'voice', 'ASSIGN_MODE', ['Mono', 'Unison', 'Poly', 'Chord']),
  choice(31, 'Portamento', 'voice', 'PORTAMENTO_MODE', ['Off', 'On', 'Auto']),
  fader(5, 'Glide time', 'voice', 'PORTAMENTO_TIME'),
  fader(10, 'Pan', 'voice', 'PAN', { bipolar: true, range: undefined, format: asPan }),
  fader(77, 'Transpose', 'voice', 'KBD_TRANSPOSE', { bipolar: true, range: undefined, format: fromCentre, ccRange: TRANSPOSE_RANGE }),
  flag(81, 'Voice 2', 'voice', 'CHORD_VOICE2_SW'),
  fader(85, 'Voice 2 shift', 'voice', 'CHORD_VOICE2_KEY_SHIFT', chordShift),
  flag(82, 'Voice 3', 'voice', 'CHORD_VOICE3_SW'),
  fader(86, 'Voice 3 shift', 'voice', 'CHORD_VOICE3_KEY_SHIFT', chordShift),
  flag(83, 'Voice 4', 'voice', 'CHORD_VOICE4_SW'),
  fader(87, 'Voice 4 shift', 'voice', 'CHORD_VOICE4_KEY_SHIFT', chordShift),

  fader(92, 'Delay level', 'fx', 'DELAY_LEVEL'),
  fader(90, 'Delay time', 'fx', 'DELAY_TIME'),
  fader(91, 'Reverb level', 'fx', 'REVERB_LEVEL'),
  fader(89, 'Reverb time', 'fx', 'REVERB_TIME'),
  choice(93, 'Chorus', 'fx', 'CHORUS', ['Off', '1', '2', '3', '4']),

  fader(1, 'Mod wheel', 'perform', undefined, { range: undefined, format: String }),
  fader(11, 'Expression', 'perform', undefined, { range: undefined, format: String }),
  flag(64, 'Hold', 'perform'),
]

export const CC = {
  modWheel: 1, lfoRate: 3, glideTime: 5, pan: 10, expression: 11, lfoWave: 12, pulseWidth: 15, square: 19, saw: 20, sub: 21, noise: 23,
  filterEnvelope: 24, filterLfo: 25, decay: 75, sustain: 30, portamento: 31, hold: 64,
  resonance: 71, release: 72, attack: 73, cutoff: 74, transpose: 77, voiceMode: 80, reverbTime: 89, delayTime: 90,
  reverbLevel: 91, delayLevel: 92, drawMultiply: 102, lfoSync: 106, draw: 107,
} as const

const byCc = new Map(PARAMETERS.map((parameter) => [parameter.cc, parameter]))
export const findParameter = (cc: number) => byCc.get(cc)

/** The CC values that reproduce a pattern's sound settings. Keys missing from the file are skipped. */
export function patternToCcs(doc: PrmDocument): Map<number, number> {
  const values = new Map<number, number>()
  for (const { cc, key, range, options } of PARAMETERS) {
    if (!key || !doc.has(key)) continue
    const stored = doc.getInt(key)
    values.set(cc, range ? fileToCc(stored, range) : Math.min(options ? options.length - 1 : CC_MAX, Math.max(0, stored)))
  }
  // While synced, the file holds a list position instead of a 0-255 amount.
  if (doc.has('LFO_SYNC') && doc.getInt('LFO_SYNC') > 0) {
    values.set(CC.lfoRate, Math.min(LFO_SYNC_RATES.length, Math.max(1, doc.getInt('LFO_RATE'))) - 1)
  }
  if (isDelaySynced(doc)) {
    values.set(CC.delayTime, Math.min(DELAY_SYNC_TIMES.length - 1, Math.max(0, doc.getInt('DELAY_TEMPO'))))
  }
  return values
}

/** Delay sync has no CC, so only a pattern file can tell. */
export const isDelaySynced = (doc: PrmDocument) => doc.has('TEMPO_SYNC') && doc.getInt('TEMPO_SYNC') > 0
