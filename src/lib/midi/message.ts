export type MidiMessage =
  | { type: 'cc'; channel: number; cc: number; value: number }
  | { type: 'noteOn'; channel: number; note: number; velocity: number }
  | { type: 'noteOff'; channel: number; note: number }
  | { type: 'bend'; channel: number; value: number }
  | { type: 'program'; channel: number; program: number }
  | { type: 'start' | 'stop' | 'clock' }

const BEND_CENTRE = 8192

const STATUS = { noteOff: 0x80, noteOn: 0x90, cc: 0xb0, program: 0xc0, bend: 0xe0, clock: 0xf8, start: 0xfa, stop: 0xfc } as const

/** Channels are 1-16 throughout the app, as printed on the synth. */
function status(kind: number, channel: number): number {
  if (!Number.isInteger(channel) || channel < 1 || channel > 16) throw new RangeError(`No MIDI channel ${channel}`)
  return kind | (channel - 1)
}

function data(value: number): number {
  if (!Number.isInteger(value) || value < 0 || value > 127) throw new RangeError(`MIDI data must be 0-127, got ${value}`)
  return value
}

export const encode = {
  cc: (channel: number, cc: number, value: number) => [status(STATUS.cc, channel), data(cc), data(value)],
  program: (channel: number, program: number) => [status(STATUS.program, channel), data(program)],
  noteOn: (channel: number, note: number, velocity: number) => [status(STATUS.noteOn, channel), data(note), data(velocity)],
  noteOff: (channel: number, note: number) => [status(STATUS.noteOff, channel), data(note), 0],
  /** -8192..8191, 0 is centred. */
  bend: (channel: number, value: number) => {
    const raw = value + BEND_CENTRE
    return [status(STATUS.bend, channel), data(raw % 128), data(Math.floor(raw / 128))]
  },
  clock: () => [STATUS.clock],
  start: () => [STATUS.start],
  stop: () => [STATUS.stop],
}

/** Web MIDI delivers one complete message per event. Messages the editor does not use give null. */
export function decode(bytes: Uint8Array): MidiMessage | null {
  const [first, a, b] = bytes
  if (first === STATUS.clock) return { type: 'clock' }
  if (first === STATUS.start) return { type: 'start' }
  if (first === STATUS.stop) return { type: 'stop' }
  const channel = (first & 0x0f) + 1
  switch (first & 0xf0) {
    case STATUS.noteOn:
      if (bytes.length < 3) return null
      return b === 0 ? { type: 'noteOff', channel, note: a } : { type: 'noteOn', channel, note: a, velocity: b }
    case STATUS.noteOff:
      return bytes.length < 3 ? null : { type: 'noteOff', channel, note: a }
    case STATUS.bend:
      return bytes.length < 3 ? null : { type: 'bend', channel, value: b * 128 + a - BEND_CENTRE }
    case STATUS.cc:
      return bytes.length < 3 ? null : { type: 'cc', channel, cc: a, value: b }
    case STATUS.program:
      return bytes.length < 2 ? null : { type: 'program', channel, program: a }
    default:
      return null
  }
}
