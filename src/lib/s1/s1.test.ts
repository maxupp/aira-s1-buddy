import { describe, expect, it } from 'vitest'
import { decode, encode } from '../midi/message'
import { testPattern as parse } from '../prm/fixture'
import { ccToFile, fileToCc, findParameter, PARAMETERS, patternToCcs } from './parameters'
import { applyLive, patternValues, soundFromPattern, storeLiveSound, unknownSound, withBackup } from './sound'

const shown = (cc: number, value: number) => findParameter(cc)?.format?.(value)

describe('parameter table', () => {
  it('uses each CC and each file key once', () => {
    const ccs = PARAMETERS.map((p) => p.cc)
    const keys = PARAMETERS.flatMap((p) => p.key ?? [])
    expect(new Set(ccs).size).toBe(ccs.length)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('returns to the same CC after a trip through the file scale', () => {
    for (const { range, ccRange = [0, 127], kind } of PARAMETERS) {
      if (!range || kind === 'switch') continue
      for (let cc = ccRange[0]; cc <= ccRange[1]; cc++) expect(fileToCc(ccToFile(cc, range), range)).toBe(cc)
    }
  })

  it.each([
    ['draw multiply, lowest', 102, 3, '1.0'],
    ['draw multiply, highest', 102, 127, '32.0'],
    ['overtone is capped', 103, 127, '200'],
    ['pan centre', 10, 64, 'C'],
    ['pan left', 10, 0, 'L64'],
    ['transpose', 77, 76, '+12'],
  ])('displays %s as the synth does', (_, cc, value, text) => {
    expect(shown(cc, value)).toBe(text)
  })
})

describe('pattern to CC', () => {
  it.each([
    ['a full-range byte', { VCF_CUTOFF: 255 }, 74, 127],
    ['a flag', { CHORD_VOICE2_SW: 1 }, 81, 127],
    ['a signed shift', { CHORD_VOICE2_KEY_SHIFT: -12 }, 85, 52],
    ['the lowest multiplier', { OSC_DRAW_MULT: 7 }, 102, 3],
    ['free LFO rate', { LFO_SYNC: 0, LFO_RATE: 255 }, 3, 127],
    ['synced LFO rate, counted from 1', { LFO_SYNC: 1, LFO_RATE: 26 }, 3, 25],
    ['synced delay time', { TEMPO_SYNC: 1, DELAY_TEMPO: 14 }, 90, 14],
  ])('converts %s', (_, overrides, cc, expected) => {
    expect(patternToCcs(parse(overrides)).get(cc)).toBe(expected)
  })
})

describe('sound state', () => {
  it('starts with nothing known, so nothing is sent', () => {
    expect(patternValues(unknownSound())).toEqual([])
  })

  it('marks file values as backup until the synth confirms them', () => {
    const sound = soundFromPattern(parse())
    expect(sound.values[74]).toEqual({ value: 127, source: 'backup' })
    applyLive(sound, 74, 10)
    expect(sound.values[74]).toEqual({ value: 10, source: 'live' })
  })

  it('fills the gaps from a backup but keeps what the synth confirmed', () => {
    const sound = unknownSound()
    applyLive(sound, 74, 10)
    const filled = withBackup(sound, parse())
    expect(filled.values[74]).toEqual({ value: 10, source: 'live' })
    expect(filled.values[3]).toEqual({ value: 60, source: 'backup' })
  })

  it('never includes hold, mod wheel or expression when sending a sound', () => {
    const sound = unknownSound()
    for (const cc of [1, 11, 64, 74]) applyLive(sound, cc, 5)
    expect(patternValues(sound)).toEqual([[74, 5]])
  })

  it('ignores unrelated CCs', () => {
    const sound = unknownSound()
    expect(applyLive(sound, 119, 1)).toBe(false)
    expect(sound.values).toEqual({})
  })
})

describe('storing the live sound', () => {
  it('changes nothing when only backup values are known', () => {
    const doc = parse()
    const before = doc.toString()
    expect(storeLiveSound(soundFromPattern(doc), doc)).toBe(0)
    expect(doc.toString()).toBe(before)
  })

  it.each([
    ['a byte', {}, 74, 64, 'VCF_CUTOFF', 129],
    ['a finer file value that already matches', { VCF_CUTOFF: 101 }, 74, 50, 'VCF_CUTOFF', 101],
    ['a synced LFO rate', { LFO_SYNC: 1 }, 3, 25, 'LFO_RATE', 26],
    ['a synced delay time', { TEMPO_SYNC: 1 }, 90, 4, 'DELAY_TEMPO', 4],
    ['a switch', {}, 81, 0, 'CHORD_VOICE2_SW', 0],
    ['a chord shift', {}, 85, 60, 'CHORD_VOICE2_KEY_SHIFT', -4],
  ])('stores %s', (_, overrides, cc, value, key, expected) => {
    const doc = parse(overrides)
    const sound = soundFromPattern(doc)
    applyLive(sound, cc, value)
    storeLiveSound(sound, doc)
    expect(doc.getInt(key)).toBe(expected)
  })
})

describe('MIDI messages', () => {
  it('encodes channels as printed on the synth', () => {
    expect(encode.cc(3, 74, 127)).toEqual([0xb2, 74, 127])
    expect(encode.program(16, 63)).toEqual([0xcf, 63])
    expect(encode.noteOff(1, 60)).toEqual([0x80, 60, 0])
  })

  it.each([[-8192, 0, 0], [0, 0, 64], [8191, 127, 127]])('encodes pitch bend %i', (value, low, high) => {
    expect(encode.bend(3, value)).toEqual([0xe2, low, high])
  })

  it.each([() => encode.bend(1, 8192), () => encode.cc(0, 1, 1), () => encode.cc(17, 1, 1), () => encode.cc(1, 128, 1), () => encode.noteOn(1, 60, 1.5)])(
    'rejects out-of-range values', (send) => expect(send).toThrow(RangeError),
  )

  it.each([
    ['control change', [0xb2, 74, 9], { type: 'cc', channel: 3, cc: 74, value: 9 }],
    ['program change', [0xcf, 5], { type: 'program', channel: 16, program: 5 }],
    ['start', [0xfa], { type: 'start' }],
    ['clock', [0xf8], { type: 'clock' }],
    ['a truncated message', [0xb2, 74], null],
    ['nothing', [], null],
  ])('decodes %s', (_, bytes, expected) => {
    expect(decode(Uint8Array.from(bytes))).toEqual(expected)
  })
})
