/** Short loops for hearing a sound in context. All are in A minor, so switching between them stays in key. */
import { blankPatternText } from '../prm/blank'
import { PrmDocument } from '../prm/document'
import { NOTES_PER_STEP, setStep } from '../prm/pattern'
import { FULL_GATE } from '../prm/sequence'

const TEMPO_SCALE = 100
const VELOCITY = 100
const ACCENT = 127
const GATE = 75

/** Steps it lasts, notes that sound together, and whether it is accented. No notes make a rest. */
type Phrase = readonly [steps: number, notes: readonly number[], accent?: 'accent']

const note = (steps: number, ...notes: number[]): Phrase => [steps, notes]
const loud = (steps: number, ...notes: number[]): Phrase => [steps, notes, 'accent']
const rest = (steps: number): Phrase => [steps, []]

const arpeggio = (...notes: number[]) => [...notes, ...notes].map((n, i) => (i ? note(1, n) : loud(1, n)))

export const DEMOS = {
  bass: {
    label: 'Bass line',
    tempo: 118,
    phrases: [
      loud(2, 45), note(1, 45), note(1, 57), rest(1), note(1, 45), note(2, 48),
      loud(2, 45), note(1, 45), note(1, 57), rest(1), note(1, 55), note(1, 52), note(1, 48),
      loud(2, 41), note(1, 41), note(1, 53), rest(1), note(1, 41), note(2, 45),
      loud(2, 43), note(1, 43), note(1, 55), rest(1), note(1, 43), note(2, 47),
    ],
  },
  acid: {
    label: 'Acid line',
    tempo: 128,
    phrases: [
      loud(1, 45), note(1, 45), note(1, 57), rest(1), note(1, 45), loud(1, 60), note(1, 45), note(1, 43),
      loud(1, 45), rest(1), note(1, 57), note(1, 55), loud(1, 48), note(1, 45), note(1, 52), note(1, 69),
    ],
  },
  melody: {
    label: 'Melody',
    tempo: 104,
    phrases: [
      note(6, 69), note(2, 71), note(4, 72), note(4, 76), note(6, 74), note(2, 72), note(8, 71),
      note(6, 65), note(2, 67), note(4, 69), note(4, 72), note(12, 71), rest(4),
    ],
  },
  arpeggio: {
    label: 'Arpeggio',
    tempo: 124,
    phrases: [
      ...arpeggio(57, 64, 69, 72), ...arpeggio(57, 64, 69, 76), ...arpeggio(53, 60, 69, 72), ...arpeggio(55, 62, 67, 71),
    ],
  },
  chords: {
    label: 'Chords',
    tempo: 90,
    phrases: [note(15, 57, 64, 67, 72), rest(1), note(15, 53, 60, 64, 69), rest(1), note(15, 48, 60, 64, 67), rest(1), note(15, 55, 59, 62, 69), rest(1)],
  },
  keys: {
    label: 'Keys',
    tempo: 100,
    phrases: [
      loud(2, 57, 64), note(1, 69), note(1, 72), note(2, 71), note(2, 64), loud(2, 53, 60), note(1, 69), note(1, 72), note(2, 76), note(2, 72),
      loud(2, 48, 60), note(1, 67), note(1, 72), note(2, 74), note(2, 67), loud(2, 55, 62), note(1, 67), note(1, 71), note(4, 74),
    ],
  },
  drone: { label: 'Drone', tempo: 80, phrases: [note(31, 45, 57, 64), rest(1), note(31, 41, 57, 60), rest(1)] },
  held: { label: 'Held notes', tempo: 120, phrases: [note(15, 57), rest(1), note(15, 53), rest(1)] },
  hits: { label: 'Single hits', tempo: 110, phrases: [note(12, 57), rest(4), note(12, 64), rest(4)] },
  kick: { label: 'Kick beat', tempo: 124, phrases: [loud(1, 45), rest(3), loud(1, 45), rest(3), loud(1, 45), rest(3), loud(1, 45), rest(1), note(1, 45), rest(1)] },
  backbeat: { label: 'Backbeat', tempo: 116, phrases: [rest(4), loud(1, 57), rest(4), note(1, 57), rest(2), loud(1, 57), rest(2), note(1, 57)] },
  hats: { label: 'Sixteenths', tempo: 122, phrases: Array.from({ length: 16 }, (_, i) => (i % 4 === 2 ? loud(1, 57) : note(1, 57))) },
} as const satisfies Record<string, { label: string; tempo: number; phrases: readonly Phrase[] }>

export type DemoId = keyof typeof DEMOS

/** `bpm` replaces the demo's own tempo, to stay in time with effects that follow the S-1's clock. */
export function demoPattern(id: DemoId, bpm: number = DEMOS[id].tempo): PrmDocument {
  const doc = PrmDocument.parse(blankPatternText())
  let step = 1
  for (const [steps, notes, accent] of DEMOS[id].phrases as readonly Phrase[]) {
    for (let i = 0; i < steps; i++, step++) {
      // A full gate ties a note to the same note in the next step.
      const gate = i < steps - 1 ? FULL_GATE : GATE
      const slots = Array.from({ length: NOTES_PER_STEP }, (_, slot) =>
        slot < notes.length ? { note: notes[slot], velocity: accent ? ACCENT : VELOCITY, gate } : null,
      )
      setStep(doc, step, { notes: slots, substep: 0, probability: 10 })
    }
  }
  doc.setInt('LENG', step - 1)
  doc.setInt('TEMPO', Math.round(bpm * TEMPO_SCALE))
  return doc
}
