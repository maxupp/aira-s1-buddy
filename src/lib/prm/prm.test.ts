import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PrmDocument } from './document'
import { patternText } from './fixture'
import {
  CHOP_SOURCES, getChop, getDraw, getMotion, getStep, setChop, setDraw, setMotion, setStep,
  MOTION_TICKS, STEP_COUNT, type Step,
} from './pattern'
import { SLOT_COUNT, slotFileName, slotFromFileName, slotName } from './slots'

const parse = (overrides = {}) => PrmDocument.parse(patternText(overrides))
const TRIANGLE = [-100, -75, -50, -25, 0, 25, 50, 75, 100, 75, 50, 25, 0, -25, -50, -75]

/** Reads every structured value and writes it back, which must not change the file. */
function rewriteEverything(doc: PrmDocument): void {
  setDraw(doc, getDraw(doc))
  for (const { key } of CHOP_SOURCES) setChop(doc, key, getChop(doc, key))
  for (let step = 1; step <= STEP_COUNT; step++) {
    setStep(doc, step, getStep(doc, step))
    for (let tick = 1; tick <= MOTION_TICKS; tick++) setMotion(doc, step, tick, getMotion(doc, step, tick))
  }
}

describe('PrmDocument', () => {
  it.each([
    ['LF', patternText()],
    ['CRLF', patternText().replaceAll('\n', '\r\n')],
    ['no final newline', patternText().trimEnd()],
    ['comments and unknown keys', `; note = kept\nMYSTERY = abc\n${patternText()}`],
  ])('writes back exactly what it read (%s)', (_, text) => {
    expect(PrmDocument.parse(text).toString()).toBe(text)
  })

  it('changes only the edited line', () => {
    const doc = parse()
    doc.setInt('TEMPO', 9050)
    expect(doc.toString()).toBe(patternText({ TEMPO: 9050 }))
  })

  it('keeps a clone independent', () => {
    const doc = parse()
    doc.clone().setInt('LENG', 64)
    expect(doc.getInt('LENG')).toBe(16)
  })

  it.each([
    ['empty text', ''],
    ['another file type', '{"a": 1}'],
    ['a duplicate key', patternText() + 'LENG\t= 3\n'],
  ])('rejects %s', (_, text) => {
    expect(() => PrmDocument.parse(text)).toThrow()
  })

  it('rejects unknown keys, bad numbers and line breaks', () => {
    const doc = parse({ PRM11: 'x' })
    expect(() => doc.setInt('NOPE', 1)).toThrow('Missing key')
    expect(() => doc.getInt('PRM11')).toThrow('not a whole number')
    expect(() => doc.setInt('LENG', 1.5)).toThrow(RangeError)
    expect(() => doc.setText('LENG', '1\nTEMPO = 2')).toThrow('line break')
  })
})

describe('draw', () => {
  it('decodes the default triangle as 16 points', () => {
    expect(getDraw(parse())).toEqual(TRIANGLE)
  })

  it('round-trips extreme shapes', () => {
    const doc = parse()
    const shape = TRIANGLE.map((_, i) => (i % 2 ? -100 : 100))
    setDraw(doc, shape)
    expect(getDraw(doc)).toEqual(shape)
  })

  it('rejects wrong sizes and heights', () => {
    expect(() => setDraw(parse(), [1, 2])).toThrow(RangeError)
    expect(() => setDraw(parse(), TRIANGLE.with(3, 101))).toThrow('Draw point 4')
  })
})

describe('chop', () => {
  it('maps bit 0 to step 1 and bit 15 to step 16', () => {
    const steps = getChop(parse({ OSC_CHOP_SAW: 0b1000_0000_0000_0001 }), 'OSC_CHOP_SAW')
    expect(steps.flatMap((on, i) => (on ? [i + 1] : []))).toEqual([1, 16])
  })

  it('edits one source without touching the others', () => {
    const doc = parse()
    setChop(doc, 'OSC_CHOP_SUB', Array.from({ length: 16 }, (_, i) => i > 0))
    expect(doc.toString()).toBe(patternText({ OSC_CHOP_SUB: 65534 }))
  })
})

describe('steps and motion', () => {
  const step: Step = {
    notes: [{ note: 60, velocity: 100, gate: 80 }, null, { note: 67, velocity: 1, gate: 100 }, null],
    substep: 9,
    probability: 3,
  }

  it('round-trips a chord with gaps between its note slots', () => {
    const doc = parse()
    setStep(doc, 64, step)
    expect(getStep(doc, 64)).toEqual(step)
  })

  it.each<[string, Partial<Step>]>([
    ['probability', { probability: 11 }],
    ['sub-step', { substep: 14 }],
    ['velocity', { notes: [{ note: 60, velocity: 0, gate: 80 }, null, null, null] }],
    ['gate', { notes: [{ note: 60, velocity: 1, gate: 101 }, null, null, null] }],
    ['note count', { notes: [null] }],
  ])('rejects an invalid %s', (_, change) => {
    expect(() => setStep(parse(), 1, { ...step, ...change })).toThrow(RangeError)
  })

  it('round-trips motion and pitch bend on the last tick', () => {
    const doc = parse()
    const motion = { lanes: [0, 127, null, null, null, null, null, 5], pitchBend: -8192 }
    setMotion(doc, 64, 8, motion)
    expect(getMotion(doc, 64, 8)).toEqual(motion)
    expect(doc.getText('STEP_MOTION 648')).toContain('M3=-1')
  })

  it('rejects positions outside the pattern', () => {
    expect(() => getStep(parse(), 65)).toThrow(RangeError)
    expect(() => getMotion(parse(), 1, 9)).toThrow(RangeError)
  })

  it('leaves a file unchanged when every value is rewritten', () => {
    const doc = parse()
    rewriteEverything(doc)
    expect(doc.toString()).toBe(patternText())
  })
})

describe('slots', () => {
  it('maps all 64 slots to file names and back', () => {
    for (let slot = 0; slot < SLOT_COUNT; slot++) expect(slotFromFileName(slotFileName(slot))).toBe(slot)
    expect([slotName(0), slotName(63)]).toEqual(['1-01', '4-16'])
  })

  it.each(['S1_PTN5-01.PRM', 'S1_PTN1-17.PRM', 'S1_PTN1-00.PRM', 'notes.txt'])('ignores %s', (name) => {
    expect(slotFromFileName(name)).toBeNull()
  })
})

/** Run with S1_BACKUP_DIR=<folder> to check a real backup. */
const backupDir = process.env.S1_BACKUP_DIR
describe.skipIf(!backupDir)('real backup', () => {
  const names = backupDir && existsSync(backupDir) ? readdirSync(backupDir).filter((n) => slotFromFileName(n) !== null) : []

  it('contains patterns', () => expect(names.length).toBeGreaterThan(0))

  it.each(names)('%s survives a full rewrite byte for byte', (name) => {
    const bytes = readFileSync(join(backupDir!, name))
    const doc = PrmDocument.parse(bytes.toString('utf8'))
    rewriteEverything(doc)
    expect(Buffer.from(doc.toString(), 'utf8').equals(bytes)).toBe(true)
  })
})
