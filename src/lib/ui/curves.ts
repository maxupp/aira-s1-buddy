/** Schematic pictures of the envelope and filter. They show the shape of the settings, not measured times or levels. */
import { CC_MAX } from '../s1/parameters'

export type Point = [x: number, y: number]

const SUSTAIN_SHARE = 0.16
const FILTER_OCTAVES = 9
const FLOOR_DB = -36
const CEILING_DB = 24
const MAX_Q = 12

export interface Envelope {
  attack: number
  decay: number
  sustain: number
  release: number
}

/** Width that one full-length envelope stage takes up. */
export const stageWidth = (width: number) => (width * (1 - SUSTAIN_SHARE)) / 3

/** Start, peak, end of decay, end of sustain, end of release. */
export function envelopePoints({ attack, decay, sustain, release }: Envelope, width: number, height: number): Point[] {
  const stage = (cc: number) => (cc / CC_MAX) * stageWidth(width)
  const level = height * (1 - sustain / CC_MAX)
  const peak = stage(attack)
  const settled = peak + stage(decay)
  const released = settled + width * SUSTAIN_SHARE
  return [[0, height], [peak, 0], [settled, level], [released, level], [released + stage(release), height]]
}

/** A resonant low-pass response, left to right in octaves. */
export function filterPoints(cutoff: number, resonance: number, width: number, height: number, count = 96): Point[] {
  const q = Math.SQRT1_2 * (MAX_Q / Math.SQRT1_2) ** (resonance / CC_MAX)
  return Array.from({ length: count + 1 }, (_, i): Point => {
    const x = i / count
    const w = 2 ** ((x - cutoff / CC_MAX) * FILTER_OCTAVES)
    const gain = 1 / (Math.hypot(1 - w * w, w / q) * Math.sqrt(1 + w ** 4))
    const db = Math.min(CEILING_DB, Math.max(FLOOR_DB, 20 * Math.log10(gain)))
    return [x * width, height * (1 - (db - FLOOR_DB) / (CEILING_DB - FLOOR_DB))]
  })
}

export const toPath = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
