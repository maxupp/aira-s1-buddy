import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { testPattern } from './prm/fixture'
import { slotFileName } from './prm/slots'
import { PARAMETERS } from './s1/parameters'
import { SOUNDBANK } from './s1/soundbank'

const CUTOFF = 74
const RESONANCE = 71

/** A fresh editor connected to a stand-in for the synth. */
async function connect(storage = new Map<string, string>()) {
  vi.resetModules()
  const sent: number[][] = []
  const times: (number | undefined)[] = []
  const port = (name: string) => ({ name, state: 'connected', onmidimessage: null as ((event: { data: Uint8Array; timeStamp: number }) => void) | null })
  const input = port('S-1 MIDI IN')
  const output = { name: 'S-1 MIDI OUT', state: 'connected', send: (bytes: number[], time?: number) => { sent.push(bytes); times.push(time) } }
  const controller = port('Keys 25')
  const access = { inputs: new Map([['in', input], ['keys', controller]]), outputs: new Map([['out', output]]), onstatechange: null as (() => void) | null }
  vi.stubGlobal('navigator', { requestMIDIAccess: async () => access })
  vi.stubGlobal('document', { hidden: false })
  vi.stubGlobal('localStorage', { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) })
  const { editor } = await import('./editor.svelte')
  await editor.link.open()
  const receiveAt = (timeStamp: number, ...bytes: number[]) => input.onmidimessage?.({ data: Uint8Array.from(bytes), timeStamp })
  const receive = (...bytes: number[]) => receiveAt(0, ...bytes)
  const unplug = () => {
    output.state = 'disconnected'
    access.onstatechange?.()
  }
  const turnAt = (timeStamp: number, ...bytes: number[]) => controller.onmidimessage?.({ data: Uint8Array.from(bytes), timeStamp })
  const play = (...bytes: number[]) => turnAt(0, ...bytes)
  const unplugController = () => {
    controller.state = 'disconnected'
    access.onstatechange?.()
  }
  return { editor, sent, times, receive, receiveAt, unplug, play, turnAt, unplugController }
}

describe('sound changes', () => {
  let s1: Awaited<ReturnType<typeof connect>>
  beforeEach(async () => {
    s1 = await connect()
  })
  const value = (cc: number) => s1.editor.sound.values[cc]?.value

  it('sends the init sound without touching the loaded pattern', async () => {
    const text = testPattern({ VCF_CUTOFF: 0 }).toString()
    await s1.editor.openBackup([new File([text], slotFileName(0))])
    s1.editor.selectSlot(0)
    s1.sent.length = 0
    s1.editor.sendInitSound()
    expect(s1.sent).toHaveLength(PARAMETERS.filter((p) => p.key).length)
    expect(s1.sent).toContainEqual([0xb2, CUTOFF, 127])
    expect(s1.editor.sound.values[CUTOFF]).toEqual({ value: 127, source: 'live' })
    expect(s1.editor.pattern?.toString()).toBe(text)
    expect(s1.editor.changed).toEqual([])
  })

  it('undoes one drag as one change, on the synth too', () => {
    s1.receive(0xb2, CUTOFF, 100)
    const drag = Symbol()
    for (const next of [90, 80, 70]) s1.editor.setValue(CUTOFF, next, drag)
    s1.editor.undo()
    expect(value(CUTOFF)).toBe(100)
    expect(s1.sent.at(-1)).toEqual([0xb2, CUTOFF, 100])
    expect(s1.editor.canUndo).toBe(false)
    s1.editor.redo()
    expect(value(CUTOFF)).toBe(70)
  })

  it('cannot undo to a value it never knew', () => {
    const drag = Symbol()
    for (const next of [90, 80]) s1.editor.setValue(CUTOFF, next, drag)
    expect(s1.editor.canUndo).toBe(false)
  })

  it('undoes a group reset in one go', () => {
    s1.receive(0xb2, CUTOFF, 10)
    s1.receive(0xb2, RESONANCE, 20)
    s1.editor.resetValues([CUTOFF, RESONANCE])
    expect([value(CUTOFF), value(RESONANCE)]).toEqual([127, 0])
    s1.editor.undo()
    expect([value(CUTOFF), value(RESONANCE)]).toEqual([10, 20])
  })

  it.each([
    ['another pattern is chosen', () => s1.receive(0xcf, 5)],
    ['the synth is unplugged', () => s1.unplug()],
  ])('drops sound history when %s', (_, leave) => {
    s1.receive(0xb2, CUTOFF, 10)
    s1.editor.setValue(CUTOFF, 20)
    expect(s1.editor.canUndo).toBe(true)
    leave()
    expect(s1.editor.canUndo).toBe(false)
  })

  it('follows the control moved last, on either side', () => {
    s1.receive(0xb2, CUTOFF, 10)
    expect(s1.editor.touched).toBe(CUTOFF)
    s1.editor.setValue(RESONANCE, 5)
    expect(s1.editor.touched).toBe(RESONANCE)
  })
})

it('shows the restored sound after undoing a blank pattern', async () => {
  const { editor } = await connect()
  await editor.openBackup([new File([testPattern({ VCF_CUTOFF: 0 }).toString()], slotFileName(0))])
  editor.selectSlot(0)
  editor.initPattern()
  expect(editor.sound.values[CUTOFF]?.value).toBe(127)
  editor.undo()
  expect(editor.sound.values[CUTOFF]?.value).toBe(0)
})

describe('an edited sound', () => {
  const [first, second] = SOUNDBANK
  let s1: Awaited<ReturnType<typeof connect>>
  beforeEach(async () => {
    s1 = await connect()
    s1.editor.loadPreset(first)
  })
  const cutoff = () => s1.editor.sound.values[CUTOFF]?.value
  const tweak = () => {
    const original = cutoff()
    s1.editor.setValue(CUTOFF, 33)
    return original
  }

  it('is one that differs from the sound that was chosen', () => {
    expect(s1.editor.edited).toBe(false)
    const original = tweak()
    expect(s1.editor.edited).toBe(true)
    s1.editor.setValue(CUTOFF, original!)
    expect(s1.editor.edited).toBe(false)
  })

  it('counts knobs turned on the synth, but not performance controls', () => {
    s1.receive(0xb2, 1, 90)
    expect(s1.editor.edited).toBe(false)
    s1.receive(0xb2, CUTOFF, 33)
    expect(s1.editor.edited).toBe(true)
  })

  it.each([
    ['another sound', () => s1.editor.loadPreset(second)],
    ['the init sound', () => s1.editor.sendInitSound()],
    ['another pattern', () => s1.editor.selectSlot(3)],
  ])('asks before %s replaces it', (_, leave) => {
    tweak()
    const count = s1.sent.length
    leave()
    expect(s1.sent).toHaveLength(count)
    expect(s1.editor.leaving).not.toBeNull()
    s1.editor.stay()
    expect([cutoff(), s1.editor.preset, s1.editor.leaving]).toEqual([33, first, null])
    leave()
    s1.editor.discardAndLeave()
    expect(s1.sent.length).toBeGreaterThan(count)
    expect(s1.editor.edited).toBe(false)
    expect(s1.editor.leaving).toBeNull()
  })

  it('is replaced without asking once it is saved', () => {
    tweak()
    s1.editor.saveSound('Mine')
    s1.editor.loadPreset(second)
    expect(s1.editor.preset).toBe(second)
  })

  it('can be compared with the original, on the synth too', () => {
    const original = tweak()
    s1.editor.hearOriginal(true)
    expect(s1.sent.at(-1)).toEqual([0xb2, CUTOFF, original])
    expect([cutoff(), s1.editor.edited, s1.editor.canSaveSound]).toEqual([original, true, false])
    s1.editor.hearOriginal(false)
    expect(s1.sent.at(-1)).toEqual([0xb2, CUTOFF, 33])
    expect(s1.editor.comparing).toBe(false)
  })

  it('stays within reach of undo when the original is changed instead', () => {
    tweak()
    s1.editor.hearOriginal(true)
    s1.editor.setValue(RESONANCE, 44)
    expect(s1.editor.comparing).toBe(false)
    s1.editor.undo()
    s1.editor.undo()
    expect(cutoff()).toBe(33)
  })

  it('comes back whole when undoing a switch made while hearing the original', () => {
    tweak()
    s1.editor.hearOriginal(true)
    s1.editor.loadPreset(second)
    s1.editor.discardAndLeave()
    s1.editor.undo()
    expect([cutoff(), s1.editor.preset, s1.editor.edited]).toEqual([33, first, true])
  })

  it('cannot be compared when the original is unknown', async () => {
    const { editor } = await connect()
    editor.setValue(CUTOFF, 33)
    expect([editor.edited, editor.canCompare]).toEqual([true, false])
  })

  it('gives way without asking when it was only mutated, and undo brings it back', () => {
    s1.editor.mutateSound()
    const mutated = JSON.stringify(s1.editor.sound.values)
    s1.editor.hearOriginal(true)
    s1.editor.loadPreset(second)
    expect([s1.editor.leaving, s1.editor.preset]).toEqual([null, second])
    s1.editor.undo()
    expect(JSON.stringify(s1.editor.sound.values)).toBe(mutated)
  })

  it.each([
    ['tweaked before it was mutated', () => (tweak(), s1.editor.mutateSound())],
    ['tweaked after it was mutated', () => (s1.editor.mutateSound(), tweak())],
  ])('still asks when it was %s', (_, change) => {
    change()
    s1.editor.loadPreset(second)
    expect(s1.editor.leaving).not.toBeNull()
  })

  it('asks before another pattern replaces a mutation, because undo cannot bring it back', () => {
    s1.editor.mutateSound()
    s1.editor.selectSlot(3)
    expect(s1.editor.leaving).not.toBeNull()
  })

  it('tries mutations of the same sound, each undone on its own', () => {
    const before = JSON.stringify(s1.editor.sound.values)
    const everything = () => 0
    s1.editor.mutateSound(everything)
    const once = JSON.stringify(s1.editor.sound.values)
    expect(once).not.toBe(before)
    s1.editor.mutateSound(() => 0.4)
    s1.editor.mutateSound(everything)
    expect(JSON.stringify(s1.editor.sound.values)).toBe(once)
    for (let i = 0; i < 3; i++) s1.editor.undo()
    expect(JSON.stringify(s1.editor.sound.values)).toBe(before)
    expect(s1.editor.edited).toBe(false)
  })
})

describe('keys', () => {
  const [ON, OFF, NOTE] = [0x92, 0x82, 60]

  it('sound while pressed', async () => {
    const { editor, sent } = await connect()
    editor.pressKey(NOTE)
    editor.liftKey(NOTE)
    expect(sent.map(([status]) => status)).toEqual([ON, OFF])
  })

  it('keep sounding with hold on, until pressed again or hold goes off', async () => {
    const { editor, sent } = await connect()
    editor.toggleHold()
    for (const note of [NOTE, NOTE + 4]) {
      editor.pressKey(note)
      editor.liftKey(note)
    }
    expect([...editor.held]).toEqual([NOTE, NOTE + 4])
    editor.pressKey(NOTE)
    expect([...editor.held]).toEqual([NOTE + 4])
    editor.toggleHold()
    expect(editor.held.size).toBe(0)
    expect(sent.at(-1)?.slice(0, 2)).toEqual([OFF, NOTE + 4])
  })
})

describe('a MIDI controller', () => {
  const KNOB = 21
  const NAME = 'Keys 25'
  let s1: Awaited<ReturnType<typeof connect>>
  let storage: Map<string, string>
  beforeEach(async () => {
    storage = new Map()
    s1 = await connect(storage)
  })
  const cutoff = () => s1.editor.sound.values[CUTOFF]?.value
  const assign = (target: number, cc = KNOB) => {
    s1.editor.controllers.startAssigning()
    s1.editor.controllers.choose(target)
    s1.play(0xb0, cc, 64)
    s1.editor.controllers.stopAssigning()
  }
  const turn = (...positions: number[]) => positions.forEach((position) => s1.play(0xb0, KNOB, position))

  it('is told apart from the S-1', () => {
    expect(s1.editor.link.controllers).toEqual([NAME])
  })

  it.each([
    ['notes with their velocity', [[0x90, 60, 33], [0x80, 60, 0]], [[0x92, 60, 33], [0x82, 60, 0]]],
    ['a note on without velocity as its end', [[0x95, 60, 33], [0x95, 60, 0]], [[0x92, 60, 33], [0x82, 60, 0]]],
    ['pitch bend', [[0xe0, 5, 100]], [[0xe2, 5, 100]]],
    ['mod wheel and sustain pedal', [[0xb0, 1, 9], [0xb0, 64, 127]], [[0xb2, 1, 9], [0xb2, 64, 127]]],
    ['nothing for unassigned knobs, clock and program changes', [[0xb0, CUTOFF, 9], [0xf8], [0xfa], [0xc0, 3]], []],
  ])('passes on %s, on the channel of the S-1', (_, played, expected) => {
    for (const bytes of played) s1.play(...bytes)
    expect(s1.sent).toEqual(expected)
    expect(s1.editor.playing).toBe(false)
  })

  it('moves an assigned control as one edit', () => {
    s1.editor.loadPreset(SOUNDBANK[0])
    const original = cutoff()!
    assign(CUTOFF)
    expect(cutoff()).toBe(original)
    turn(original, original + 3, original + 9)
    expect(cutoff()).toBe(original + 9)
    expect(s1.editor.edited).toBe(true)
    s1.editor.undo()
    expect(cutoff()).toBe(original)
  })

  it('starts a new edit after a rest', () => {
    s1.receive(0xb2, CUTOFF, 50)
    assign(CUTOFF)
    s1.turnAt(0, 0xb0, KNOB, 51)
    s1.turnAt(5000, 0xb0, KNOB, 60)
    s1.editor.undo()
    expect(cutoff()).toBe(51)
  })

  it('waits until the knob reaches the value, again after another sound is chosen', () => {
    s1.receive(0xb2, CUTOFF, 100)
    assign(CUTOFF)
    turn(10, 40)
    expect([cutoff(), s1.editor.waiting]).toEqual([100, { cc: CUTOFF, turn: 'up' }])
    turn(103, 70)
    expect([cutoff(), s1.editor.waiting]).toEqual([70, null])
    s1.receive(0xb2, CUTOFF, 20)
    turn(75)
    expect([cutoff(), s1.editor.waiting]).toEqual([20, { cc: CUTOFF, turn: 'down' }])
  })

  it('remembers assignments, with one knob for each control', async () => {
    assign(CUTOFF)
    assign(CUTOFF, KNOB + 1)
    assign(RESONANCE, KNOB)
    const { editor } = await connect(storage)
    expect(editor.controllers.assignments).toEqual([
      { controller: NAME, channel: 1, cc: KNOB + 1, target: CUTOFF },
      { controller: NAME, channel: 1, cc: KNOB, target: RESONANCE },
    ])
    editor.controllers.remove({ controller: NAME, channel: 1, cc: KNOB })
    expect(editor.controllers.assignments).toHaveLength(1)
  })

  it('can be switched off', () => {
    s1.editor.controllers.setOn(NAME, false)
    s1.play(0x90, 60, 33)
    expect(s1.sent).toEqual([])
  })

  it('leaves no note hanging when it is unplugged', () => {
    s1.play(0x90, 60, 33)
    s1.unplugController()
    expect(s1.sent.at(-1)).toEqual([0x82, 60, 0])
    expect(s1.editor.link.controllers).toEqual([])
  })

  it('does not mistake notes played on the S-1 for its transport', () => {
    s1.editor.togglePlay()
    s1.receive(0x92, 60, 100)
    expect(s1.editor.playing).toBe(true)
    s1.editor.togglePlay()
  })
})

describe('playing on the S-1', () => {
  const START = 0xfa
  const STOP = 0xfc
  const CLOCK = 0xf8
  const MS_PER_TICK_AT_1_BPM = 2500
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  /** The tempo of the clock sent while playing. */
  function playedBpm({ editor, sent, times }: Awaited<ReturnType<typeof connect>>): number {
    sent.length = times.length = 0
    editor.togglePlay()
    const ticks = times.filter((_, i) => sent[i][0] === CLOCK) as number[]
    editor.togglePlay()
    return MS_PER_TICK_AT_1_BPM / (ticks[1] - ticks[0])
  }

  it('starts, keeps sending clock, and ends both together', async () => {
    const { editor, sent } = await connect()
    editor.togglePlay()
    vi.advanceTimersByTime(1000)
    expect(sent[0]).toEqual([START])
    expect(sent.filter(([status]) => status === CLOCK).length).toBeGreaterThan(40)
    editor.togglePlay()
    vi.advanceTimersByTime(1000)
    expect(sent.at(-1)).toEqual([STOP])
  })

  it('uses the tempo of the pattern until the S-1 is heard', async () => {
    const s1 = await connect()
    await s1.editor.openBackup([new File([testPattern({ TEMPO: 9000 }).toString()], slotFileName(0))])
    s1.editor.selectSlot(0)
    expect(playedBpm(s1)).toBeCloseTo(90)
    for (let i = 0; i <= 48; i++) s1.receiveAt((i * MS_PER_TICK_AT_1_BPM) / 125, CLOCK)
    expect(playedBpm(s1)).toBeCloseTo(125)
  })

  it.each([
    ['the S-1 stops', (s1: Awaited<ReturnType<typeof connect>>) => s1.receive(STOP)],
    ['the S-1 is unplugged', (s1: Awaited<ReturnType<typeof connect>>) => s1.unplug()],
  ])('stops the clock when %s', async (_, end) => {
    const s1 = await connect()
    s1.editor.togglePlay()
    end(s1)
    const count = s1.sent.length
    vi.advanceTimersByTime(1000)
    expect(s1.sent).toHaveLength(count)
    expect(s1.editor.playing).toBe(false)
  })
})

describe('sound bank', () => {
  it('saves a tweaked sound and brings it back', async () => {
    const { editor } = await connect()
    editor.loadPreset(SOUNDBANK[0])
    editor.setValue(CUTOFF, 33)
    editor.saveSound(' Mine ')
    const [saved] = editor.collection.sounds
    expect(saved.name).toBe('Mine')
    editor.sendInitSound()
    editor.loadPreset(saved)
    expect(editor.sound.values[CUTOFF]?.value).toBe(33)
  })

  it('does not save a sound it only partly knows', async () => {
    const { editor } = await connect()
    editor.setValue(CUTOFF, 33)
    expect(editor.canSaveSound).toBe(false)
    editor.saveSound('Mine')
    expect(editor.collection.sounds).toEqual([])
  })

  const NOTE_ON = 0x92
  const [first, second] = SOUNDBANK
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('sends a sound, and undo returns to the one before', async () => {
    const { editor } = await connect()
    editor.loadPreset(first)
    const before = JSON.stringify(editor.sound.values)
    editor.loadPreset(second)
    expect(editor.preset).toBe(second)
    expect(JSON.stringify(editor.sound.values)).not.toBe(before)
    editor.undo()
    expect(JSON.stringify(editor.sound.values)).toBe(before)
    expect(editor.preset).toBe(first)
    expect(editor.edited).toBe(false)
  })

  it('keeps the demo running while sounds change, then ends every note', async () => {
    const { editor, sent } = await connect()
    editor.toggleDemo()
    vi.advanceTimersByTime(1000)
    editor.loadPreset(second)
    vi.advanceTimersByTime(1000)
    expect(editor.demo.playing).toBe(true)
    expect(editor.demoId).toBe(second.demo)
    editor.toggleDemo()
    const started = new Set(sent.filter(([status]) => status === NOTE_ON).map(([, note]) => note))
    const ended = new Set(sent.filter(([status]) => status === NOTE_ON - 0x10).map(([, note]) => note))
    expect(started.size).toBeGreaterThan(2)
    expect(ended).toEqual(started)
  })

  it.each([
    ['the S-1 plays', (e: Awaited<ReturnType<typeof connect>>) => e.editor.togglePlay()],
    ['the S-1 is unplugged', (e: Awaited<ReturnType<typeof connect>>) => e.unplug()],
  ])('stops the demo when %s', async (_, interrupt) => {
    const s1 = await connect()
    s1.editor.toggleDemo()
    interrupt(s1)
    expect(s1.editor.demo.playing).toBe(false)
  })
})
