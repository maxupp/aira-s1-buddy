import { describe, expect, it } from 'vitest'
import { envelopePoints, filterPoints, stageWidth } from './curves'

const highest = (points: [number, number][]) => points.reduce((best, point) => (point[1] < best[1] ? point : best))

describe('envelope picture', () => {
  it('fits the frame with every stage at its longest', () => {
    const points = envelopePoints({ attack: 127, decay: 127, sustain: 127, release: 127 }, 300, 100)
    expect(points.at(-1)![0]).toBeCloseTo(300)
  })

  it('goes straight to the peak without attack and holds at the sustain level', () => {
    const points = envelopePoints({ attack: 0, decay: 127, sustain: 0, release: 0 }, 300, 100)
    expect(points[1]).toEqual([0, 0])
    expect(points[2]).toEqual([stageWidth(300), 100])
  })
})

describe('filter picture', () => {
  it('moves right as the cutoff rises', () => {
    const peak = (cutoff: number) => highest(filterPoints(cutoff, 100, 300, 100))[0]
    expect(peak(100)).toBeGreaterThan(peak(40))
  })

  it('peaks higher as resonance rises', () => {
    const peak = (resonance: number) => highest(filterPoints(64, resonance, 300, 100))[1]
    expect(peak(127)).toBeLessThan(peak(60))
  })

  it.each([[0, 0], [0, 127], [127, 0], [127, 127]])('stays inside the frame at %i, %i', (cutoff, resonance) => {
    for (const [, y] of filterPoints(cutoff, resonance, 300, 100)) {
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(100)
    }
  })
})
