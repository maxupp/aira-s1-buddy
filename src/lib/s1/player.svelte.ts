import type { PrmDocument } from '../prm/document'
import { readSequence, renderStep, stepOffset, type PlaybackEvent, type Sequence } from './playback'

const TICK_MS = 25
/** Short enough for edits to be heard at once, long enough to survive a busy page. */
const LOOKAHEAD_MS = 120
/** Browsers slow timers in background tabs down to one per second. */
const HIDDEN_LOOKAHEAD_MS = 1500
const START_DELAY_MS = 60

export interface PlayerPorts {
  pattern: () => PrmDocument | undefined
  /** `time` is on the performance.now() clock. */
  send: (event: PlaybackEvent, time: number) => void
  /** Playback stopped. `time` is just after the last event that was already on its way. */
  finished: (movedCcs: ReadonlySet<number>, bent: boolean, time: number) => void
}

/** Plays the pattern being edited, reading it again at every step so changes are heard straight away. */
export class Player {
  playing = $state(false)
  /** The step being heard, from 1. */
  position = $state<number | null>(null)
  readonly #ports: PlayerPorts
  #timer: ReturnType<typeof setInterval> | undefined
  #markers = new Set<ReturnType<typeof setTimeout>>()
  #source: PrmDocument | undefined
  #sequence: Sequence | undefined
  #index = 0
  #stepTime = 0
  #sentUntil = 0
  #held = new Set<number>()
  #notes = new Set<number>()
  #movedCcs = new Set<number>()
  #bent = false

  constructor(ports: PlayerPorts) {
    this.#ports = ports
  }

  start(): void {
    if (this.playing || !this.#ports.pattern()) return
    this.playing = true
    this.#index = 0
    this.#stepTime = performance.now() + START_DELAY_MS
    this.#sentUntil = 0
    this.#timer = setInterval(() => this.#fill(), TICK_MS)
    this.#fill()
  }

  stop(): void {
    if (!this.playing) return
    clearInterval(this.#timer)
    for (const marker of this.#markers) clearTimeout(marker)
    this.#markers.clear()
    this.playing = false
    this.position = null
    // Notes already handed to the MIDI system may still start, so end them now and once more afterwards.
    const now = performance.now()
    const quiet = Math.max(now, this.#sentUntil) + 1
    for (const time of [now, quiet]) {
      for (const note of this.#notes) this.#ports.send({ type: 'off', note, at: 0 }, time)
    }
    this.#ports.finished(new Set(this.#movedCcs), this.#bent, quiet)
    this.#held.clear()
    this.#notes.clear()
    this.#movedCcs.clear()
    this.#bent = false
  }

  #fill(): void {
    const horizon = performance.now() + (document.hidden ? HIDDEN_LOOKAHEAD_MS : LOOKAHEAD_MS)
    while (this.playing && this.#stepTime < horizon) this.#scheduleStep()
  }

  #scheduleStep(): void {
    const doc = this.#ports.pattern()
    if (!doc) {
      this.stop()
      return
    }
    if (doc !== this.#source || !this.#sequence) {
      this.#source = doc
      this.#sequence = readSequence(doc)
    }
    const sequence = this.#sequence
    const index = this.#index < sequence.steps.length ? this.#index : 0
    const time = this.#stepTime + stepOffset(sequence, index)
    for (const event of renderStep(sequence, index, this.#held, Math.random())) {
      if (event.type === 'on') this.#notes.add(event.note)
      if (event.type === 'cc') this.#movedCcs.add(event.cc)
      if (event.type === 'bend') this.#bent = true
      this.#ports.send(event, time + event.at)
      this.#sentUntil = Math.max(this.#sentUntil, time + event.at)
    }
    this.#mark(index + 1, time)
    this.#index = index + 1
    this.#stepTime += sequence.stepMs
  }

  #mark(step: number, time: number): void {
    const marker = setTimeout(() => {
      this.#markers.delete(marker)
      this.position = step
    }, Math.max(0, time - performance.now()))
    this.#markers.add(marker)
  }
}
