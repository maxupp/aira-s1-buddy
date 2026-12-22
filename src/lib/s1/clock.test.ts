import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ClockSender, TempoMeter, tickMs } from './clock'

const hear = (meter: TempoMeter, bpm: number, ticks: number, from = 0, jitter = 0) => {
  for (let i = 0; i < ticks; i++) meter.hear(from + i * tickMs(bpm) + (i % 2 ? jitter : 0))
}

describe('tempo meter', () => {
  it.each([[40, 0], [125, 0], [125, 2], [300, 0]])('reads %i bpm with %i ms of jitter', (bpm, jitter) => {
    const meter = new TempoMeter()
    hear(meter, bpm, 49, 0, jitter)
    expect(meter.bpm).toBeCloseTo(bpm, 0)
  })

  it('knows nothing after a few ticks', () => {
    const meter = new TempoMeter()
    hear(meter, 125, 10)
    expect(meter.bpm).toBeUndefined()
  })

  it('keeps the tempo through a pause and does not count the pause', () => {
    const meter = new TempoMeter()
    hear(meter, 125, 49)
    hear(meter, 90, 10, 60_000)
    expect(meter.bpm).toBeCloseTo(125, 0)
    hear(meter, 90, 49, 120_000)
    expect(meter.bpm).toBeCloseTo(90, 0)
  })
})

describe('clock sender', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('sends 24 even ticks per beat until stopped', () => {
    const times: number[] = []
    const clock = new ClockSender(() => 120, (time) => times.push(time))
    clock.start()
    vi.advanceTimersByTime(1000)
    clock.stop()
    const sent = times.length
    expect(sent).toBeGreaterThanOrEqual(48)
    expect(sent).toBeLessThanOrEqual(54)
    for (let i = 1; i < sent; i++) expect(times[i] - times[i - 1]).toBeCloseTo(tickMs(120))
    vi.advanceTimersByTime(1000)
    expect(times).toHaveLength(sent)
  })
})
