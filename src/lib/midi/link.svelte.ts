import { decode, type MidiMessage } from './message'

const S1_PORT = /\bS-1\b/
/** Keeps a full sound dump from flooding the synth. */
const BULK_SPACING_MS = 4

export type LinkStatus = 'idle' | 'unsupported' | 'denied' | 'searching' | 'connected'

function findPort<T extends MIDIPort>(ports: Iterable<T>): T | undefined {
  return [...ports].find((port) => port.state === 'connected' && S1_PORT.test(port.name ?? ''))
}

interface LinkPorts {
  /** From the S-1. */
  receive: (message: MidiMessage, time: number) => void
  /** The S-1 came or went. */
  changed: (connected: boolean) => void
  /** From any other MIDI device, by name. */
  control: (controller: string, message: MidiMessage, time: number) => void
  /** A controller was unplugged. */
  controllerLost: () => void
}

const nameOf = (port: MIDIPort) => port.name ?? 'MIDI controller'

/** Finds the S-1 among the computer's MIDI ports and keeps up with it being unplugged and replugged. */
export class S1Link {
  status = $state<LinkStatus>('idle')
  #access: MIDIAccess | undefined
  #input: MIDIInput | undefined
  #output: MIDIOutput | undefined
  /** Names of the other connected MIDI inputs. */
  controllers = $state.raw<string[]>([])
  #controllerInputs: MIDIInput[] = []
  readonly #ports: LinkPorts

  constructor(ports: LinkPorts) {
    this.#ports = ports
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
      if (input) this.#listen(input, this.#ports.receive)
    }
    this.#attachControllers([...this.#access.inputs.values()])
    const changed = output !== this.#output
    this.#output = output
    this.status = output ? 'connected' : 'searching'
    if (changed) this.#ports.changed(output !== undefined)
  }

  #attachControllers(inputs: MIDIInput[]): void {
    const present = inputs.filter((port) => port.state === 'connected' && !S1_PORT.test(port.name ?? ''))
    const lost = this.#controllerInputs.filter((port) => !present.includes(port))
    const added = present.filter((port) => !this.#controllerInputs.includes(port))
    this.#controllerInputs = present
    if (!lost.length && !added.length) return
    for (const port of lost) port.onmidimessage = null
    for (const port of added) this.#listen(port, (message, time) => this.#ports.control(nameOf(port), message, time))
    this.controllers = [...new Set(present.map(nameOf))]
    if (lost.length) this.#ports.controllerLost()
  }

  #listen(port: MIDIInput, handle: (message: MidiMessage, time: number) => void): void {
    port.onmidimessage = ({ data, timeStamp }) => {
      const message = data && decode(data)
      if (message) handle(message, timeStamp)
    }
  }
}
