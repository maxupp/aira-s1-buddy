/** MIDI clock. Once it receives Start, the S-1 waits for clock from outside, so whoever starts it must keep sending. */
const TICKS_PER_BEAT = 24
const MS_PER_MINUTE = 60_000
/** Two beats, enough to even out jitter. */
const WINDOW = TICKS_PER_BEAT * 2
/** Longer than a tick at the S-1's slowest tempo, so a wider gap means the clock was interrupted. */
const MAX_GAP_MS = 100
const TIMER_MS = 25
const LOOKAHEAD_MS = 100
/** Browsers slow timers in background tabs down to one per second. */
const HIDDEN_LOOKAHEAD_MS = 1500

export const tickMs = (bpm: number) => MS_PER_MINUTE / (bpm * TICKS_PER_BEAT)

/** Works out the tempo of a clock from the times its ticks arrive. */
export class TempoMeter {
  #times: number[] = []
  #bpm: number | undefined

  /** Undefined until enough ticks were heard. Keeps the last tempo when the clock pauses. */
  get bpm(): number | undefined {
    return this.#bpm
  }

  hear(time: number): void {
    const last = this.#times.at(-1)
    if (last !== undefined && time - last > MAX_GAP_MS) this.#times = []
    this.#times = [...this.#times, time].slice(-WINDOW - 1)
    if (this.#times.length <= TICKS_PER_BEAT) return
    const average = (time - this.#times[0]) / (this.#times.length - 1)
    this.#bpm = Math.round((MS_PER_MINUTE / (average * TICKS_PER_BEAT)) * 10) / 10
  }

  clear(): void {
    this.#times = []
    this.#bpm = undefined
  }
}

/** Sends clock ticks ahead of time, so that a busy page does not make the tempo wobble. */
export class ClockSender {
  readonly #bpm: () => number
  readonly #tick: (time: number) => void
  #timer: ReturnType<typeof setInterval> | undefined
  #next = 0

  constructor(bpm: () => number, tick: (time: number) => void) {
    this.#bpm = bpm
    this.#tick = tick
  }

  start(): void {
    this.stop()
    this.#next = performance.now() + 1
    this.#timer = setInterval(() => this.#fill(), TIMER_MS)
    this.#fill()
  }

  stop(): void {
    clearInterval(this.#timer)
    this.#timer = undefined
  }

  #fill(): void {
    const hidden = typeof document !== 'undefined' && document.hidden
    const horizon = performance.now() + (hidden ? HIDDEN_LOOKAHEAD_MS : LOOKAHEAD_MS)
    for (; this.#next < horizon; this.#next += tickMs(this.#bpm())) this.#tick(this.#next)
  }
}
