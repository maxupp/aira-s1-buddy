import { S1Link } from './midi/link.svelte'
import { encode, type MidiMessage } from './midi/message'
import { PrmDocument } from './prm/document'
import { slotFromFileName } from './prm/slots'
import { applyLive, patternValues, soundFromPattern, unknownSound } from './s1/sound'

const SETTINGS_KEY = 's1-buddy.settings'
const DEFAULT_CHANNELS = { synth: 3, program: 16 }
const VELOCITY = 100

function loadChannels(): typeof DEFAULT_CHANNELS {
  const valid = (n: unknown): n is number => Number.isInteger(n) && Number(n) >= 1 && Number(n) <= 16
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}')
    return {
      synth: valid(saved.synth) ? saved.synth : DEFAULT_CHANNELS.synth,
      program: valid(saved.program) ? saved.program : DEFAULT_CHANNELS.program,
    }
  } catch (error) {
    console.warn('Saved settings could not be read, using defaults', error)
    return { ...DEFAULT_CHANNELS }
  }
}

class Editor {
  readonly link = new S1Link((message) => this.#receive(message), () => this.#forgetSound())
  channels = $state(loadChannels())
  sound = $state(unknownSound())
  slot = $state<number | null>(null)
  playing = $state(false)
  patterns = $state.raw(new Map<number, PrmDocument>())
  importProblems = $state<string[]>([])
  readonly #held = new Set<number>()

  get pattern(): PrmDocument | undefined {
    return this.slot === null ? undefined : this.patterns.get(this.slot)
  }

  get canSendSound(): boolean {
    return this.link.status === 'connected' && patternValues(this.sound).length > 0
  }

  setChannel(kind: keyof typeof DEFAULT_CHANNELS, channel: number): void {
    this.releaseNotes()
    this.channels[kind] = channel
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.channels))
  }

  setValue(cc: number, value: number): void {
    if (this.link.status !== 'connected') return
    this.link.send(encode.cc(this.channels.synth, cc, value))
    applyLive(this.sound, cc, value)
  }

  selectSlot(slot: number): void {
    this.link.send(encode.program(this.channels.program, slot))
    this.#showSlot(slot)
  }

  /** Overwrites the synth's current sound settings with the ones shown. */
  sendSound(): void {
    const values = patternValues(this.sound)
    this.link.sendSpaced(values.map(([cc, value]) => encode.cc(this.channels.synth, cc, value)))
    for (const [cc, value] of values) applyLive(this.sound, cc, value)
  }

  togglePlay(): void {
    this.link.send(this.playing ? encode.stop() : encode.start())
    this.playing = !this.playing
  }

  noteOn(note: number): void {
    if (this.#held.has(note)) return
    this.#held.add(note)
    this.link.send(encode.noteOn(this.channels.synth, note, VELOCITY))
  }

  noteOff(note: number): void {
    if (this.#held.delete(note)) this.link.send(encode.noteOff(this.channels.synth, note))
  }

  releaseNotes(): void {
    for (const note of [...this.#held]) this.noteOff(note)
  }

  async openBackup(files: Iterable<File>): Promise<void> {
    const patterns = new Map<number, PrmDocument>()
    const problems: string[] = []
    for (const file of files) {
      const slot = slotFromFileName(file.name)
      if (slot === null) continue
      try {
        const doc = PrmDocument.parse(await file.text())
        soundFromPattern(doc)
        patterns.set(slot, doc)
      } catch (error) {
        problems.push(`${file.name}: ${error instanceof Error ? error.message : error}`)
      }
    }
    if (patterns.size === 0 && problems.length === 0) {
      problems.push('No S-1 patterns in that folder. Choose the BACKUP folder copied from the synth.')
    }
    this.importProblems = problems
    if (patterns.size === 0) return
    this.patterns = patterns
    if (this.slot !== null && Object.keys(this.sound.values).length === 0) this.#showSlot(this.slot)
  }

  #receive(message: MidiMessage): void {
    switch (message.type) {
      case 'cc':
        if (message.channel === this.channels.synth) applyLive(this.sound, message.cc, message.value)
        break
      case 'program':
        if (message.channel === this.channels.program && message.program < 64) this.#showSlot(message.program)
        break
      default:
        this.playing = message.type === 'start'
    }
  }

  #showSlot(slot: number): void {
    this.slot = slot
    this.sound = this.pattern ? soundFromPattern(this.pattern) : unknownSound()
  }

  /** The synth may have changed while it was away, so nothing shown can be trusted. */
  #forgetSound(): void {
    this.#held.clear()
    this.playing = false
    this.slot = null
    this.sound = unknownSound()
  }
}

export const editor = new Editor()
