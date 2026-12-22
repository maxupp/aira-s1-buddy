import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrmDocument } from '../prm/document'
import { testPattern } from '../prm/fixture'
import { getStep, setStep, type Step } from '../prm/pattern'
import { assignLane, setLaneTick, tieStep, toggleNote } from '../prm/sequence'
import { readSequence, renderStep, stepOffset, type PlaybackEvent } from './playback'
import { Player } from './player.svelte'

/** 120 bpm sixteenths: 125 ms per step. */
const AT_120 = { TEMPO: 12000, SCALE: 1 }
const pattern = (overrides = {}) => testPattern({ ...AT_120, ...overrides })
const change = (doc: PrmDocument, step: number, update: Partial<Step>) => setStep(doc, step, { ...getStep(doc, step), ...update })
const brief = (events: PlaybackEvent[]) => events.map((e) => ('note' in e ? `${e.type} ${e.note} @${Math.round(e.at)}` : `${e.type} ${e.value} @${Math.round(e.at)}`))
const render = (doc: PrmDocument, index: number, held = new Set<number>(), chance = 0) => brief(renderStep(readSequence(doc), index, held, chance))

describe('timing', () => {
  it.each([[0, 250], [1, 125], [2, 62.5], [3, 500 / 3], [4, 250 / 3], [5, 125 / 3]])('step length %i lasts %f ms at 120 bpm', (SCALE, ms) => {
    expect(readSequence(pattern({ SCALE })).stepMs).toBeCloseTo(ms)
  })

  it('shuffles only every second step', () => {
    const sequence = readSequence(pattern({ SHUFFLE: 20 }))
    expect([0, 1, 2, 3].map((i) => stepOffset(sequence, i))).toEqual([0, 25, 0, 25])
  })
})

describe('one step', () => {
  it('plays a note for its gate, transposed', () => {
    const doc = pattern({ TRANSPOSE: 12 })
    toggleNote(doc, 1, 60)
    expect(render(doc, 0)).toEqual(['on 72 @0', 'off 72 @100'])
  })

  it('splits into sub-steps and skips silent parts', () => {
    const doc = pattern()
    toggleNote(doc, 1, 60)
    change(doc, 1, { substep: 5 })
    expect(render(doc, 0)).toEqual(['on 60 @0', 'off 60 @33', 'on 60 @83', 'off 60 @117'])
  })

  it.each([[0.29, 2], [0.3, 0]])('with 30%% probability and chance %f sends %i events', (chance, count) => {
    const doc = pattern()
    toggleNote(doc, 1, 60)
    change(doc, 1, { probability: 3 })
    expect(render(doc, 0, new Set(), chance)).toHaveLength(count)
  })

  it('drops notes transposed out of MIDI range', () => {
    const doc = pattern({ TRANSPOSE: 60 })
    toggleNote(doc, 1, 100)
    expect(render(doc, 0)).toEqual([])
  })

  it('sends motion on its eighth of the step', () => {
    const doc = pattern()
    assignLane(doc, 0, 74)
    setLaneTick(doc, 0, 4, 99)
    setLaneTick(doc, 'bend', 0, -8192)
    expect(render(doc, 0)).toEqual(['bend -8192 @0', 'cc 99 @63'])
  })
})

describe('ties', () => {
  const tied = () => {
    const doc = pattern()
    toggleNote(doc, 1, 60)
    tieStep(doc, 1)
    return doc
  }

  it('holds the note across the step without restarting it', () => {
    const doc = tied()
    const held = new Set<number>()
    expect(render(doc, 0, held)).toEqual(['on 60 @0'])
    expect(render(doc, 1, held)).toEqual(['off 60 @100'])
    expect(held.size).toBe(0)
  })

  it('ends a held note that was edited away', () => {
    expect(render(pattern(), 1, new Set([60]))).toEqual(['off 60 @0'])
  })

  it('does not hold past the end of the pattern', () => {
    const doc = pattern({ LENG: 1 })
    toggleNote(doc, 1, 60)
    toggleNote(doc, 2, 60)
    change(doc, 1, { notes: [{ note: 60, velocity: 100, gate: 100 }, null, null, null] })
    expect(render(doc, 0)).toEqual(['on 60 @0', 'off 60 @125'])
  })
})

describe('player', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('document', { hidden: false })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function setUp(doc: PrmDocument | undefined) {
    const state = { doc, sent: [] as { event: PlaybackEvent; time: number }[], finished: vi.fn() }
    const player = new Player({
      pattern: () => state.doc,
      send: (event, time) => state.sent.push({ event, time }),
      finished: state.finished,
    })
    const ons = () => state.sent.flatMap(({ event, time }) => (event.type === 'on' ? [{ note: event.note, time }] : []))
    return { state, player, ons }
  }

  it('loops at a steady tempo', () => {
    const doc = pattern({ LENG: 2 })
    toggleNote(doc, 1, 60)
    const { player, ons } = setUp(doc)
    player.start()
    vi.advanceTimersByTime(1000)
    player.stop()
    const times = ons().map(({ time }) => time)
    expect(times.length).toBeGreaterThanOrEqual(4)
    times.slice(1).forEach((time, i) => expect(time - times[i]).toBeCloseTo(250))
  })

  it('picks up an edit while playing', () => {
    const doc = pattern({ LENG: 1 })
    toggleNote(doc, 1, 60)
    const { state, player, ons } = setUp(doc)
    player.start()
    const edited = doc.clone()
    toggleNote(edited, 1, 60)
    toggleNote(edited, 1, 72)
    state.doc = edited
    vi.advanceTimersByTime(500)
    player.stop()
    expect(ons().at(-1)?.note).toBe(72)
  })

  it('ends every note after the last one it scheduled', () => {
    const doc = pattern({ LENG: 1 })
    toggleNote(doc, 1, 60)
    const { state, player, ons } = setUp(doc)
    player.start()
    vi.advanceTimersByTime(300)
    player.stop()
    const last = state.sent.at(-1)!
    expect(last.event).toMatchObject({ type: 'off', note: 60 })
    expect(last.time).toBeGreaterThan(ons().at(-1)!.time)
    const count = state.sent.length
    vi.advanceTimersByTime(500)
    expect(state.sent).toHaveLength(count)
    expect(state.finished).toHaveBeenCalledOnce()
  })

  it('reports moved controls with a time after all queued motion', () => {
    const doc = pattern({ LENG: 1 })
    assignLane(doc, 0, 74)
    setLaneTick(doc, 0, 7, 99)
    const { state, player } = setUp(doc)
    player.start()
    player.stop()
    const [moved, bent, time] = state.finished.mock.calls[0]
    expect([[...moved], bent]).toEqual([[74], false])
    expect(time).toBeGreaterThan(Math.max(...state.sent.filter(({ event }) => event.type === 'cc').map((s) => s.time)))
  })

  it('does not start without a pattern', () => {
    const { player } = setUp(undefined)
    player.start()
    expect(player.playing).toBe(false)
  })
})
