import { decode, type MidiMessage } from './message'

const S1_PORT = /\bS-1\b/
/** Keeps a full sound dump from flooding the synth. */
const BULK_SPACING_MS = 4

export type LinkStatus = 'idle' | 'unsupported' | 'denied' | 'searching' | 'connected'

function findPort<T extends MIDIPort>(ports: Iterable<T>): T | undefined {
  return [...ports].find((port) => port.state === 'connected' && S1_PORT.test(port.name ?? ''))
}

/** Finds the S-1 among the computer's MIDI ports and keeps up with it being unplugged and replugged. */
export class S1Link {
  status = $state<LinkStatus>('idle')
  #access: MIDIAccess | undefined
  #input: MIDIInput | undefined
  #output: MIDIOutput | undefined
  readonly #onMessage: (message: MidiMessage, time: number) => void
  readonly #onChange: (connected: boolean) => void

  constructor(onMessage: (message: MidiMessage, time: number) => void, onChange: (connected: boolean) => void) {
    this.#onMessage = onMessage
    this.#onChange = onChange
  }

  async open(): Promise<void> {
    if (!navigator.requestMIDIAccess) {
      this.status = 'unsupported'
      return
    }
    try {
      this.#access = await navigator.requestMIDIAccess()
    } catch (error) {
      console.error('MIDI access was refused', error)
      this.status = 'denied'
      return
    }
    this.#access.onstatechange = () => this.#attach()
    this.#attach()
  }

  /** `time` is on the performance.now() clock; without it the message goes out at once. */
  send(bytes: number[], time?: number): void {
    this.#output?.send(bytes, time)
  }

  sendSpaced(messages: number[][]): void {
    const start = performance.now()
    messages.forEach((bytes, i) => this.#output?.send(bytes, start + i * BULK_SPACING_MS))
  }

  #attach(): void {
    if (!this.#access) return
    const input = findPort(this.#access.inputs.values())
    const output = findPort(this.#access.outputs.values())
    if (input !== this.#input) {
      if (this.#input) this.#input.onmidimessage = null
      this.#input = input
      if (input) {
        input.onmidimessage = ({ data, timeStamp }) => {
          const message = data && decode(data)
          if (message) this.#onMessage(message, timeStamp)
        }
      }
    }
    const changed = output !== this.#output
    this.#output = output
    this.status = output ? 'connected' : 'searching'
    if (changed) this.#onChange(output !== undefined)
  }
}
