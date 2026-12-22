import { describe, expect, it } from 'vitest'
import type { PrmDocument } from './document'
import { testPattern } from './fixture'
import { getStep } from './pattern'
import {
  assignLane, clearNotes, clearStep, doubleLength, getLane, insertStep, joinSpans, laneCc, noteSpan, patternLength, readStep, setLaneTick, tieStep, toggleNote, widenDown, widenUp,
} from './sequence'
import { parseSetting, SETTING_GROUPS } from './settings'

const notesAt = (doc: PrmDocument, step: number) => getStep(doc, step).notes.flatMap((slot) => slot?.note ?? [])

describe('notes', () => {
  it('adds and removes a note', () => {
    const doc = testPattern()
    const before = doc.toString()
    toggleNote(doc, 5, 60)
    expect(notesAt(doc, 5)).toEqual([60])
    toggleNote(doc, 5, 60)
    expect(doc.toString()).toBe(before)
  })

  it('refuses a fifth note', () => {
    const doc = testPattern()
    for (const note of [60, 64, 67, 71]) expect(toggleNote(doc, 1, note)).toBe(true)
    expect(toggleNote(doc, 1, 74)).toBe(false)
    expect(notesAt(doc, 1)).toEqual([60, 64, 67, 71])
  })

  it('ties with a full gate and the same note on the next step', () => {
    const doc = testPattern()
    toggleNote(doc, 1, 60)
    expect(tieStep(doc, 1)).toBe(true)
    expect(getStep(doc, 1).notes[0]?.gate).toBe(100)
    expect(notesAt(doc, 2)).toEqual([60])
  })

  it.each([
    ['the step is empty', [], 1],
    ['the next step has notes', [1, 2], 1],
    ['it is the last step', [16], 16],
  ])('does not tie when %s', (_, filled, step) => {
    const doc = testPattern()
    for (const s of filled) toggleNote(doc, s, 60)
    const before = doc.toString()
    expect(tieStep(doc, step)).toBe(false)
    expect(doc.toString()).toBe(before)
  })
})

describe('note span', () => {
  it.each([
    ['nothing', [], { low: 48, high: 71 }],
    ['one octave, widened to two', [60, 71], { low: 48, high: 71 }],
    ['a wide pattern', [43, 75], { low: 36, high: 83 }],
    ['the MIDI limits', [0, 127], { low: 0, high: 127 }],
  ])('covers %s', (_, notes, expected) => {
    const doc = testPattern()
    notes.forEach((note, i) => toggleNote(doc, i * 20 + 1, note))
    expect(noteSpan(doc)).toEqual(expected)
  })

  it('widens within the MIDI range and joins', () => {
    expect(widenDown({ low: 0, high: 23 })).toEqual({ low: 0, high: 23 })
    expect(widenUp({ low: 96, high: 119 })).toEqual({ low: 96, high: 127 })
    expect(joinSpans({ low: 48, high: 71 }, { low: 36, high: 59 })).toEqual({ low: 36, high: 71 })
  })
})

describe('step operations', () => {
  it('inserts an empty step and moves notes and motion along', () => {
    const doc = testPattern()
    toggleNote(doc, 1, 60)
    toggleNote(doc, 2, 62)
    setLaneTick(doc, 0, 8, 99)
    insertStep(doc, 2)
    expect([1, 2, 3].map((step) => notesAt(doc, step))).toEqual([[60], [], [62]])
    expect(getLane(doc, 0)[16]).toBe(99)
  })

  it.each([[16, 32], [40, 64], [64, 64]])('doubles %i steps to %i', (length, expected) => {
    const doc = testPattern({ LENG: length })
    toggleNote(doc, 1, 60)
    doubleLength(doc)
    expect(patternLength(doc)).toBe(expected)
    if (length < 64) expect(readStep(doc, length + 1)).toEqual(readStep(doc, 1))
  })

  it('clears one step or all notes', () => {
    const doc = testPattern()
    const blank = doc.toString()
    toggleNote(doc, 1, 60)
    toggleNote(doc, 64, 60)
    clearStep(doc, 1)
    expect([notesAt(doc, 1), notesAt(doc, 64)]).toEqual([[], [60]])
    clearNotes(doc)
    expect(doc.toString()).toBe(blank)
  })
})

describe('motion lanes', () => {
  it('addresses the first and last tick', () => {
    const doc = testPattern()
    setLaneTick(doc, 2, 0, 0)
    setLaneTick(doc, 'bend', 511, -8192)
    expect(getLane(doc, 2)[0]).toBe(0)
    expect(getLane(doc, 'bend')[511]).toBe(-8192)
    expect(getLane(doc, 2).filter((v) => v !== null)).toHaveLength(1)
  })

  it('refuses the same CC twice and clears values when unassigned', () => {
    const doc = testPattern()
    const before = doc.toString()
    assignLane(doc, 0, 74)
    setLaneTick(doc, 0, 3, 50)
    expect(() => assignLane(doc, 1, 74)).toThrow(RangeError)
    assignLane(doc, 0, null)
    expect(laneCc(doc, 0)).toBeNull()
    expect(doc.toString()).toBe(before)
  })
})

describe('settings', () => {
  it('all exist in a blank pattern, within their limits', () => {
    const doc = testPattern()
    for (const { key, min, max } of SETTING_GROUPS.flatMap((group) => group.settings)) {
      expect(doc.getInt(key), key).toBeGreaterThanOrEqual(min)
      expect(doc.getInt(key), key).toBeLessThanOrEqual(max)
    }
  })

  const tempo = SETTING_GROUPS[0].settings.find((s) => s.key === 'TEMPO')!
  it.each([['120.5', 12050], ['9999', 30000], ['-1', 4000], ['', null], ['fast', null]])('reads tempo "%s"', (text, expected) => {
    expect(parseSetting(tempo, text)).toBe(expected)
  })
})
