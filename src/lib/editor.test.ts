import { beforeEach, describe, expect, it, vi } from 'vitest'
import { testPattern } from './prm/fixture'
import { slotFileName } from './prm/slots'
import { PARAMETERS } from './s1/parameters'

const CUTOFF = 74
const RESONANCE = 71

/** A fresh editor connected to a stand-in for the synth. */
async function connect() {
  vi.resetModules()
  const sent: number[][] = []
  const input = { name: 'S-1 MIDI IN', state: 'connected', onmidimessage: null as ((event: { data: Uint8Array }) => void) | null }
  const output = { name: 'S-1 MIDI OUT', state: 'connected', send: (bytes: number[]) => sent.push(bytes) }
  const access = { inputs: new Map([['in', input]]), outputs: new Map([['out', output]]), onstatechange: null as (() => void) | null }
  vi.stubGlobal('navigator', { requestMIDIAccess: async () => access })
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
  const { editor } = await import('./editor.svelte')
  await editor.link.open()
  const receive = (...bytes: number[]) => input.onmidimessage?.({ data: Uint8Array.from(bytes) })
  const unplug = () => {
    output.state = 'disconnected'
    access.onstatechange?.()
  }
  return { editor, sent, receive, unplug }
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
