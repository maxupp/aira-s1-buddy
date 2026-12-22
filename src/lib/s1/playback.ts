/** Turns pattern steps into timed MIDI, following the S-1's own sequencer rules. */
import type { PrmDocument } from '../prm/document'
import { getMotion, getStep, MOTION_LANES, MOTION_TICKS, SUBSTEP_PATTERNS, type MotionTick, type Step } from '../prm/pattern'
import { FULL_GATE, laneCc, patternLength } from '../prm/sequence'

/** Quarter notes per step, in the order of the SCALE setting. */
const STEP_BEATS = [1 / 2, 1 / 4, 1 / 8, 1 / 3, 1 / 6, 1 / 12]
const MS_PER_MINUTE = 60_000

export interface Sequence {
  stepMs: number
  /** How late every second step plays. Our reading of the shuffle amount, not measured on hardware. */
  shuffleMs: number
  transpose: number
  steps: Step[]
  motion: MotionTick[][]
  laneCcs: (number | null)[]
}

export type PlaybackEvent = { at: number } & (
  | { type: 'on'; note: number; velocity: number }
  | { type: 'off'; note: number }
  | { type: 'cc'; cc: number; value: number }
  | { type: 'bend'; value: number }
)

export function readSequence(doc: PrmDocument): Sequence {
  const steps = Array.from({ length: patternLength(doc) }, (_, i) => i + 1)
  const stepMs = (MS_PER_MINUTE / (doc.getInt('TEMPO') / 100)) * (STEP_BEATS[doc.getInt('SCALE')] ?? STEP_BEATS[1])
  return {
    stepMs,
    shuffleMs: (stepMs * doc.getInt('SHUFFLE')) / 100,
    transpose: doc.getInt('TRANSPOSE'),
    steps: steps.map((step) => getStep(doc, step)),
    motion: steps.map((step) => Array.from({ length: MOTION_TICKS }, (_, tick) => getMotion(doc, step, tick + 1))),
    laneCcs: Array.from({ length: MOTION_LANES }, (_, lane) => laneCc(doc, lane)),
  }
}

/** Every second step moves; the ones between keep the beat. */
export const stepOffset = (sequence: Sequence, index: number) => (index % 2 ? sequence.shuffleMs : 0)

/**
 * Events of one step, timed in ms from its start.
 * `held` carries tied notes from step to step and is updated. `chance` is a random number from 0 up to 1.
 */
export function renderStep(sequence: Sequence, index: number, held: Set<number>, chance: number): PlaybackEvent[] {
  const { stepMs, steps, transpose } = sequence
  const step = steps[index]
  const nextNotes = new Set(steps[index + 1]?.notes.map((slot) => slot?.note))
  const played = new Map(step.notes.flatMap((slot) => (slot ? [[slot.note + transpose, slot] as const] : [])))
  const events: PlaybackEvent[] = []

  for (const note of [...held]) {
    if (played.has(note)) continue
    events.push({ type: 'off', note, at: 0 })
    held.delete(note)
  }

  const parts = SUBSTEP_PATTERNS[step.substep] ?? SUBSTEP_PATTERNS[0]
  const partMs = stepMs / parts.length
  const sounds = chance < step.probability / 10
  for (const [note, { note: written, velocity, gate }] of played) {
    if (note < 0 || note > 127) continue
    const tied = gate === FULL_GATE && nextNotes.has(written)
    if (held.has(note)) {
      if (tied) continue
      events.push({ type: 'off', note, at: (stepMs * gate) / 100 })
      held.delete(note)
      continue
    }
    if (!sounds) continue
    for (let part = 0; part < parts.length; part++) {
      if (parts[part] !== 'o') continue
      const at = part * partMs
      events.push({ type: 'on', note, velocity, at })
      if (tied && part === parts.length - 1) held.add(note)
      else events.push({ type: 'off', note, at: at + (partMs * gate) / 100 })
    }
  }

  sequence.motion[index].forEach(({ lanes, pitchBend }, tick) => {
    const at = (tick * stepMs) / MOTION_TICKS
    lanes.forEach((value, lane) => {
      const cc = sequence.laneCcs[lane]
      if (value !== null && cc !== null) events.push({ type: 'cc', cc, value, at })
    })
    if (pitchBend !== null) events.push({ type: 'bend', value: pitchBend, at })
  })

  // At the same moment a note must end before it can start again.
  const order = { off: 0, cc: 1, bend: 1, on: 2 }
  return events.sort((a, b) => a.at - b.at || order[a.type] - order[b.type])
}
