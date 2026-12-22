/** Typed access to the structured parts of a pattern: draw, chop, steps and motion. */
import { PrmDocument, PrmFormatError } from './document'

export const CYCLE_STEPS = 16
export const STEP_COUNT = 64
export const NOTES_PER_STEP = 4
export const MOTION_LANES = 8
export const MOTION_TICKS = 8
export const DRAW_LIMIT = 100

const NO_NOTE = -1
const NO_MOTION = -1
const NO_BEND = -32768

export const CHOP_SOURCES = [
  { key: 'OSC_CHOP_PWM', label: 'Square' },
  { key: 'OSC_CHOP_SAW', label: 'Saw' },
  { key: 'OSC_CHOP_SUB', label: 'Sub' },
  { key: 'OSC_CHOP_NOISE', label: 'Noise' },
] as const

export type ChopKey = (typeof CHOP_SOURCES)[number]['key']

/** 'o' plays, '_' is silent. The position in the list is the stored SUBSTEP value. */
export const SUBSTEP_PATTERNS = [
  'o', 'oo', 'ooo', 'oooo', 'oo__', 'o_o', '_o_',
  '__o', 'oo_', 'ooo_', 'o_o_', '_o_o', 'o__o', '_oo_',
] as const

export interface Note {
  note: number
  velocity: number
  gate: number
}

export interface Step {
  /** Fixed slots, because the slot order is part of the file. */
  notes: (Note | null)[]
  substep: number
  /** Tens of percent, as stored: 0-10. */
  probability: number
}

export interface MotionTick {
  lanes: (number | null)[]
  /** -8192..8191, 0 is centred. */
  pitchBend: number | null
}

function assertInt(name: string, value: number, min: number, max: number): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be a whole number from ${min} to ${max}, got ${value}`)
  }
}

function assertLength(name: string, values: unknown[], length: number): void {
  if (values.length !== length) throw new RangeError(`${name} needs ${length} values, got ${values.length}`)
}

const toSignedByte = (byte: number) => (byte > 127 ? byte - 256 : byte)

const drawKey = (pair: number) => `OSC_DRAW_P${pair + 1}`

/** Each OSC_DRAW_Pn packs two signed bytes: the earlier point is the low byte. */
export function getDraw(doc: PrmDocument): number[] {
  return Array.from({ length: CYCLE_STEPS / 2 }, (_, pair) => {
    const packed = doc.getInt(drawKey(pair))
    return [toSignedByte(packed & 0xff), toSignedByte((packed >> 8) & 0xff)]
  }).flat()
}

export function setDraw(doc: PrmDocument, points: number[]): void {
  assertLength('Draw', points, CYCLE_STEPS)
  points.forEach((point, i) => assertInt(`Draw point ${i + 1}`, point, -DRAW_LIMIT, DRAW_LIMIT))
  for (let pair = 0; pair < CYCLE_STEPS / 2; pair++) {
    doc.setInt(drawKey(pair), (points[pair * 2] & 0xff) | ((points[pair * 2 + 1] & 0xff) << 8))
  }
}

/** Bit n is step n + 1. True means the step sounds, false means it is cut. */
export function getChop(doc: PrmDocument, key: ChopKey): boolean[] {
  const mask = doc.getInt(key)
  return Array.from({ length: CYCLE_STEPS }, (_, step) => ((mask >> step) & 1) === 1)
}

export function setChop(doc: PrmDocument, key: ChopKey, steps: boolean[]): void {
  assertLength('Chop', steps, CYCLE_STEPS)
  doc.setInt(key, steps.reduce((mask, on, step) => (on ? mask | (1 << step) : mask), 0))
}

function parseFields(text: string): Map<string, number> {
  const fields = new Map<string, number>()
  for (const part of text.trim().split(/\s+/)) {
    const match = /^(\w+)=(-?\d+)$/.exec(part)
    if (!match) throw new PrmFormatError(`Unexpected field "${part}"`)
    fields.set(match[1], Number(match[2]))
  }
  return fields
}

function field(fields: Map<string, number>, name: string): number {
  const value = fields.get(name)
  if (value === undefined) throw new PrmFormatError(`Missing field "${name}"`)
  return value
}

function stepKey(step: number): string {
  assertInt('Step', step, 1, STEP_COUNT)
  return `STEP_NOTE ${step}`
}

export function getStep(doc: PrmDocument, step: number): Step {
  const fields = parseFields(doc.getText(stepKey(step)))
  return {
    notes: Array.from({ length: NOTES_PER_STEP }, (_, i) => {
      const note = field(fields, `NOTE${i + 1}`)
      if (note === NO_NOTE) return null
      return { note, velocity: field(fields, `VELO${i + 1}`), gate: field(fields, `LENG${i + 1}`) }
    }),
    substep: field(fields, 'SUBSTEP'),
    probability: field(fields, 'PROB'),
  }
}

export function setStep(doc: PrmDocument, step: number, value: Step): void {
  assertLength('Step notes', value.notes, NOTES_PER_STEP)
  assertInt('Sub-step', value.substep, 0, SUBSTEP_PATTERNS.length - 1)
  assertInt('Probability', value.probability, 0, 10)
  const parts = value.notes.flatMap((slot, i) => {
    if (slot) {
      assertInt('Note', slot.note, 0, 127)
      assertInt('Velocity', slot.velocity, 1, 127)
      assertInt('Gate', slot.gate, 1, 100)
    }
    const { note, velocity, gate } = slot ?? { note: NO_NOTE, velocity: 0, gate: 0 }
    return [`NOTE${i + 1}=${note}`, `VELO${i + 1}=${velocity}`, `LENG${i + 1}=${gate}`]
  })
  doc.setText(stepKey(step), [...parts, `SUBSTEP=${value.substep}`, `PROB=${value.probability}`].join(' '))
}

function motionKey(step: number, tick: number): string {
  assertInt('Step', step, 1, STEP_COUNT)
  assertInt('Tick', tick, 1, MOTION_TICKS)
  return `STEP_MOTION ${step * 10 + tick}`
}

export function getMotion(doc: PrmDocument, step: number, tick: number): MotionTick {
  const fields = parseFields(doc.getText(motionKey(step, tick)))
  const bend = field(fields, 'PB')
  return {
    lanes: Array.from({ length: MOTION_LANES }, (_, i) => {
      const value = field(fields, `M${i + 1}`)
      return value === NO_MOTION ? null : value
    }),
    pitchBend: bend === NO_BEND ? null : bend,
  }
}

export function setMotion(doc: PrmDocument, step: number, tick: number, value: MotionTick): void {
  assertLength('Motion lanes', value.lanes, MOTION_LANES)
  const parts = value.lanes.map((lane, i) => {
    if (lane !== null) assertInt(`Motion lane ${i + 1}`, lane, 0, 127)
    return `M${i + 1}=${lane ?? NO_MOTION}`
  })
  if (value.pitchBend !== null) assertInt('Pitch bend', value.pitchBend, -8192, 8191)
  doc.setText(motionKey(step, tick), [...parts, `PB=${value.pitchBend ?? NO_BEND}`].join(' '))
}
