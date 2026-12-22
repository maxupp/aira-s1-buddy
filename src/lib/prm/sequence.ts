/** Edits to a pattern's steps, mirroring the functions in the S-1's step menu. */
import type { PrmDocument } from './document'
import {
  getMotion, getStep, setMotion, setStep, MOTION_LANES, MOTION_TICKS, NOTES_PER_STEP, STEP_COUNT, type MotionTick, type Step,
} from './pattern'

export const NEW_NOTE = { velocity: 100, gate: 80 }
export const FULL_GATE = 100

export interface StepContent {
  step: Step
  motion: MotionTick[]
}

const motionKey = (lane: number) => `MOTION_CC${lane + 1}`
const allSteps = Array.from({ length: STEP_COUNT }, (_, i) => i + 1)
const allTicks = Array.from({ length: MOTION_TICKS }, (_, i) => i + 1)

const emptyMotion = (): MotionTick => ({ lanes: Array(MOTION_LANES).fill(null), pitchBend: null })
const emptyContent = (): StepContent => ({
  step: { notes: Array(NOTES_PER_STEP).fill(null), substep: 0, probability: 10 },
  motion: allTicks.map(emptyMotion),
})

export const patternLength = (doc: PrmDocument) => doc.getInt('LENG')

export function readStep(doc: PrmDocument, step: number): StepContent {
  return { step: getStep(doc, step), motion: allTicks.map((tick) => getMotion(doc, step, tick)) }
}

export function writeStep(doc: PrmDocument, step: number, content: StepContent): void {
  setStep(doc, step, content.step)
  content.motion.forEach((motion, i) => setMotion(doc, step, i + 1, motion))
}

const OCTAVE = 12
const HIGHEST_NOTE = 127
const DEFAULT_SPAN = { low: 48, high: 71 }

export interface NoteSpan {
  low: number
  high: number
}

/** Whole octaves that contain every note of the pattern, two at least. */
export function noteSpan(doc: PrmDocument): NoteSpan {
  const notes = allSteps.flatMap((step) => getStep(doc, step).notes.flatMap((slot) => slot?.note ?? []))
  if (!notes.length) return DEFAULT_SPAN
  const high = Math.min(HIGHEST_NOTE, Math.floor(Math.max(...notes) / OCTAVE) * OCTAVE + OCTAVE - 1)
  const low = Math.floor(Math.min(...notes) / OCTAVE) * OCTAVE
  return high - low < OCTAVE ? { low: Math.max(0, low - OCTAVE), high } : { low, high }
}

export const widenDown = ({ low, high }: NoteSpan): NoteSpan => ({ low: Math.max(0, low - OCTAVE), high })
export const widenUp = ({ low, high }: NoteSpan): NoteSpan => ({ low, high: Math.min(HIGHEST_NOTE, high + OCTAVE) })
export const joinSpans = (a: NoteSpan, b: NoteSpan): NoteSpan => ({ low: Math.min(a.low, b.low), high: Math.max(a.high, b.high) })

/** Adds the note, or removes it if the step already has it. Returns false when all four slots are taken. */
export function toggleNote(doc: PrmDocument, step: number, note: number): boolean {
  const content = getStep(doc, step)
  const existing = content.notes.findIndex((slot) => slot?.note === note)
  const slot = existing >= 0 ? existing : content.notes.indexOf(null)
  if (slot < 0) return false
  content.notes[slot] = existing >= 0 ? null : { note, ...NEW_NOTE }
  setStep(doc, step, content)
  return true
}

/** Holds the step's notes into the next one, as HOLD does on the S-1. Returns false if the next step is occupied. */
export function tieStep(doc: PrmDocument, step: number): boolean {
  if (step >= patternLength(doc)) return false
  const current = getStep(doc, step)
  const next = getStep(doc, step + 1)
  if (current.notes.every((slot) => !slot) || next.notes.some(Boolean)) return false
  setStep(doc, step + 1, { ...next, notes: current.notes })
  setStep(doc, step, { ...current, notes: current.notes.map((slot) => slot && { ...slot, gate: FULL_GATE }) })
  return true
}

/** Moves this step and everything after it one step later. The final step of 64 drops off. */
export function insertStep(doc: PrmDocument, step: number): void {
  for (let i = STEP_COUNT; i > step; i--) writeStep(doc, i, readStep(doc, i - 1))
  writeStep(doc, step, emptyContent())
}

/** Repeats the pattern after itself, up to 64 steps. */
export function doubleLength(doc: PrmDocument): void {
  const length = patternLength(doc)
  const doubled = Math.min(STEP_COUNT, length * 2)
  for (let step = length + 1; step <= doubled; step++) writeStep(doc, step, readStep(doc, step - length))
  doc.setInt('LENG', doubled)
}

export function clearStep(doc: PrmDocument, step: number): void {
  writeStep(doc, step, emptyContent())
}

export function clearNotes(doc: PrmDocument): void {
  for (const step of allSteps) setStep(doc, step, emptyContent().step)
}

/** Lane 0-7 is a MIDI CC; 'bend' is the separate pitch bend track. */
export type Lane = number | 'bend'

export const laneCc = (doc: PrmDocument, lane: number): number | null => {
  const cc = doc.getInt(motionKey(lane))
  return cc < 0 ? null : cc
}

export function getLane(doc: PrmDocument, lane: Lane): (number | null)[] {
  return allSteps.flatMap((step) =>
    allTicks.map((tick) => {
      const motion = getMotion(doc, step, tick)
      return lane === 'bend' ? motion.pitchBend : motion.lanes[lane]
    }),
  )
}

/** Index counts ticks from the start of the pattern: 8 per step. */
export function setLaneTick(doc: PrmDocument, lane: Lane, index: number, value: number | null): void {
  const step = Math.floor(index / MOTION_TICKS) + 1
  const tick = (index % MOTION_TICKS) + 1
  const motion = getMotion(doc, step, tick)
  if (lane === 'bend') motion.pitchBend = value
  else motion.lanes[lane] = value
  setMotion(doc, step, tick, motion)
}

export function clearLane(doc: PrmDocument, lane: Lane): void {
  for (let i = 0; i < STEP_COUNT * MOTION_TICKS; i++) setLaneTick(doc, lane, i, null)
}

/** Chooses which CC a lane controls. Without a CC the lane cannot hold values, so they are cleared. */
export function assignLane(doc: PrmDocument, lane: number, cc: number | null): void {
  if (cc !== null && Array.from({ length: MOTION_LANES }, (_, i) => i).some((i) => i !== lane && laneCc(doc, i) === cc)) {
    throw new RangeError(`CC ${cc} already has a motion lane`)
  }
  if (cc === null) clearLane(doc, lane)
  doc.setInt(motionKey(lane), cc ?? -1)
}
