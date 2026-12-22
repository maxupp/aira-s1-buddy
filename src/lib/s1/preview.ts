/**
 * Approximate, in-browser audio preview of the drawn wave and chop.
 *
 * This is deliberately NOT a model of the S-1's oscillator. It sounds the 16-point
 * drawn wave (one cycle, see getDraw/setDraw) through a gate built from the four chop
 * grids, so draw and chop edits can be auditioned without a drive-mode restore.
 * Draw multiply repeats the drawn cycle. Chop overtone and comb are read for display
 * but are not synthesised, and the Off draw switch is auditioned as Slope.
 */
import type { PrmDocument } from '../prm/document'
import { CHOP_SOURCES, CYCLE_STEPS, DRAW_LIMIT, getChop, getDraw } from '../prm/pattern'

/** Samples in one generated base cycle. Enough headroom for multiply up to 32. */
export const CYCLE_SAMPLES = 2048

export const DRAW_MODES = ['off', 'step', 'slope'] as const
export type DrawMode = (typeof DRAW_MODES)[number]

/** Draw multiply and chop comb share the S-1's 1.0-32.0 multiplier, stored as 7-255. */
const MULT_FILE_MIN = 7
const MULT_FILE_MAX = 255
const MULT_MIN = 1
const MULT_MAX = 32
const OVERTONE_DISPLAY_MAX = 200

export interface PreviewSpec {
  /** 16 drawn points, -100..100. */
  points: number[]
  mode: DrawMode
  /** Drawn-cycle repetitions per base cycle, 1..32. */
  multiply: number
  /** 16 per-step gains, 0..1, averaged across the chop sources. */
  gate: number[]
  /** 0..200 as the S-1 shows it. Surfaced for the UI; not synthesised. */
  overtone: number
  /** 1..32. Surfaced for the UI; not synthesised. */
  comb: number
}

/** Stored 1.0-32.0 multiplier to its displayed value. */
function multiplyValue(file: number): number {
  const clamped = Math.min(MULT_FILE_MAX, Math.max(MULT_FILE_MIN, file))
  return MULT_MIN + ((clamped - MULT_FILE_MIN) / (MULT_FILE_MAX - MULT_FILE_MIN)) * (MULT_MAX - MULT_MIN)
}

/** One gain per step: the share of the four chop sources that let the step sound. */
export function combineChop(grids: readonly (readonly boolean[])[]): number[] {
  return Array.from({ length: CYCLE_STEPS }, (_, step) => {
    const sounding = grids.reduce((sum, grid) => sum + (grid[step] ? 1 : 0), 0)
    return grids.length === 0 ? 0 : sounding / grids.length
  })
}

export function readPreview(doc: PrmDocument): PreviewSpec {
  return {
    points: getDraw(doc),
    mode: DRAW_MODES[doc.getInt('OSC_DRAW_SW')] ?? 'off',
    multiply: multiplyValue(doc.getInt('OSC_DRAW_MULT')),
    gate: combineChop(CHOP_SOURCES.map(({ key }) => getChop(doc, key))),
    overtone: Math.min(OVERTONE_DISPLAY_MAX, doc.getInt('OSC_CHOP_OVERTONE')),
    comb: multiplyValue(doc.getInt('OSC_CHOP_COMB')),
  }
}

/** The drawn value at a phase in [0, 1): sample-and-hold for Step, linear otherwise. */
function drawSample(points: number[], mode: DrawMode, phase: number): number {
  const scaled = phase * CYCLE_STEPS
  const index = Math.floor(scaled) % CYCLE_STEPS
  if (mode === 'step') return points[index] / DRAW_LIMIT
  const frac = scaled - Math.floor(scaled)
  const next = points[(index + 1) % CYCLE_STEPS]
  return (points[index] + (next - points[index]) * frac) / DRAW_LIMIT
}

/** One base cycle of mono samples in [-1, 1], ready to loop. */
export function generateCycle(spec: PreviewSpec, samples: number = CYCLE_SAMPLES): Float32Array {
  const out = new Float32Array(samples)
  for (let n = 0; n < samples; n++) {
    const phase = n / samples
    const drawPhase = (phase * spec.multiply) % 1
    const gateStep = Math.min(CYCLE_STEPS - 1, Math.floor(phase * CYCLE_STEPS))
    out[n] = drawSample(spec.points, spec.mode, drawPhase) * spec.gate[gateStep]
  }
  return out
}
