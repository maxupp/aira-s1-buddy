import { describe, expect, it } from 'vitest'
import { testPattern } from '../prm/fixture'
import { setChop, setDraw } from '../prm/pattern'
import { combineChop, CYCLE_SAMPLES, generateCycle, readPreview, type PreviewSpec } from './preview'

const OPEN = Array.from({ length: 16 }, () => true)
const flat = (overrides: Partial<PreviewSpec> = {}): PreviewSpec => ({
  points: Array.from({ length: 16 }, () => 0),
  mode: 'slope',
  multiply: 1,
  gate: Array.from({ length: 16 }, () => 1),
  overtone: 100,
  comb: 1,
  ...overrides,
})
/** The sample at the exact start of chop step n. */
const atStep = (wave: Float32Array, step: number) => wave[(step * wave.length) / 16]

describe('combineChop', () => {
  it('is the share of sources that let a step sound', () => {
    const grids = [
      [true, false, true, false],
      [true, true, false, false],
      [true, false, false, false],
      [false, false, false, false],
    ].map((row) => [...row, ...Array(12).fill(false)])
    expect(combineChop(grids).slice(0, 4)).toEqual([0.75, 0.25, 0.25, 0])
  })

  it('is silent with no sources', () => {
    expect(combineChop([])).toEqual(Array(16).fill(0))
  })
})

describe('generateCycle draw shape', () => {
  it('holds each point across its step in Step mode', () => {
    const points = Array.from({ length: 16 }, (_, i) => i - 8)
    const wave = generateCycle(flat({ mode: 'step', points }))
    points.forEach((point, step) => {
      const mid = Math.floor((step + 0.5) * (wave.length / 16))
      expect(wave[mid]).toBeCloseTo(point / 100)
    })
  })

  it('ramps between points in Slope mode', () => {
    const wave = generateCycle(flat({ mode: 'slope', points: [0, 100, ...Array(14).fill(0)] }))
    // Halfway through step 0, the ramp from point 0 to point 1 sits at the midpoint.
    expect(wave[Math.floor(wave.length / 32)]).toBeCloseTo(0.5, 2)
  })

  it('auditions Off like Slope', () => {
    const points = Array.from({ length: 16 }, (_, i) => (i % 2 ? 60 : -60))
    const off = generateCycle(flat({ mode: 'off', points }))
    const slope = generateCycle(flat({ mode: 'slope', points }))
    expect([...off]).toEqual([...slope])
  })
})

describe('generateCycle multiply', () => {
  it('repeats the drawn cycle', () => {
    const points = [100, ...Array(15).fill(0)]
    // One raised step per drawn cycle, so the raised region recurs once per multiply.
    const risingEdges = (wave: Float32Array) =>
      [...wave].filter((s, i) => s > 0.5 && (wave[(i - 1 + wave.length) % wave.length] ?? 0) <= 0.5).length
    expect(risingEdges(generateCycle(flat({ mode: 'step', points })))).toBe(1)
    expect(risingEdges(generateCycle(flat({ mode: 'step', points, multiply: 3 })))).toBe(3)
  })
})

describe('generateCycle chop gating', () => {
  it('silences the steps the gate cuts', () => {
    const points = Array.from({ length: 16 }, () => 100)
    const gate = Array.from({ length: 16 }, (_, i) => (i % 2 ? 0 : 1))
    const wave = generateCycle(flat({ mode: 'step', points, gate }))
    for (let step = 0; step < 16; step++) {
      expect(Math.abs(atStep(wave, step))).toBeCloseTo(step % 2 ? 0 : 1)
    }
  })

  it('scales a step by a partial gate', () => {
    const wave = generateCycle(flat({ mode: 'step', points: Array(16).fill(100), gate: [0.5, ...Array(15).fill(1)] }))
    expect(atStep(wave, 0)).toBeCloseTo(0.5)
  })

  it('is the requested length', () => {
    expect(generateCycle(flat()).length).toBe(CYCLE_SAMPLES)
    expect(generateCycle(flat(), 256).length).toBe(256)
  })
})

describe('readPreview', () => {
  it('reads draw, mode, multiply and the chop gate from a pattern', () => {
    const doc = testPattern({ OSC_DRAW_SW: 2, OSC_DRAW_MULT: 7, OSC_CHOP_OVERTONE: 150 })
    setDraw(doc, Array.from({ length: 16 }, (_, i) => i - 8))
    setChop(doc, 'OSC_CHOP_PWM', OPEN)
    setChop(doc, 'OSC_CHOP_SAW', Array(16).fill(false))
    setChop(doc, 'OSC_CHOP_SUB', Array(16).fill(false))
    setChop(doc, 'OSC_CHOP_NOISE', Array(16).fill(false))

    const spec = readPreview(doc)
    expect(spec.mode).toBe('slope')
    expect(spec.multiply).toBeCloseTo(1)
    expect(spec.overtone).toBe(150)
    expect(spec.gate).toEqual(Array(16).fill(0.25))
    expect(spec.points[0]).toBe(-8)
  })

  it('maps the top of the multiply range to 32', () => {
    expect(readPreview(testPattern({ OSC_DRAW_MULT: 255 })).multiply).toBeCloseTo(32)
  })

  it('clamps overtone to the displayed 0-200', () => {
    expect(readPreview(testPattern({ OSC_CHOP_OVERTONE: 255 })).overtone).toBe(200)
  })
})
