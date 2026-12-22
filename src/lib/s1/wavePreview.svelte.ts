/** Thin Web Audio wiring for the approximate draw/chop preview. The sound-making logic is in preview.ts. */
import { generateCycle, type PreviewSpec } from './preview'

/** A3: low enough to hear the drawn shape, high enough to carry the chop steps. */
const BASE_FREQ = 220
const LEVEL = 0.18
/** A short fade keeps buffer swaps and start/stop free of clicks. */
const FADE = 0.012

interface Voice {
  source: AudioBufferSourceNode
  gain: GainNode
}

/** Loops one generated cycle as a sustained note; call render() to swap in edited draw/chop. */
export class WavePreview {
  playing = $state(false)
  #ctx: AudioContext | undefined
  #master: GainNode | undefined
  #voice: Voice | undefined

  async start(): Promise<void> {
    if (this.playing) return
    const ctx = this.#context()
    await ctx.resume()
    this.#ramp(this.#master!.gain, LEVEL)
    this.playing = true
  }

  /** Replace the looping waveform with one built from the current spec. No-op while stopped. */
  render(spec: PreviewSpec): void {
    if (!this.playing || !this.#ctx || !this.#master) return
    const ctx = this.#ctx
    const data = generateCycle(spec)
    const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate)
    buffer.getChannelData(0).set(data)
    const source = new AudioBufferSourceNode(ctx, {
      buffer,
      loop: true,
      playbackRate: (BASE_FREQ * data.length) / ctx.sampleRate,
    })
    const gain = new GainNode(ctx, { gain: 0 })
    source.connect(gain).connect(this.#master)
    source.start()
    this.#ramp(gain.gain, 1)
    this.#retire()
    this.#voice = { source, gain }
  }

  stop(): void {
    this.playing = false
    if (!this.#ctx || !this.#master) return
    this.#ramp(this.#master.gain, 0)
    this.#retire()
  }

  #ramp(param: AudioParam, target: number): void {
    const now = this.#ctx!.currentTime
    param.cancelScheduledValues(now)
    param.setValueAtTime(param.value, now)
    param.linearRampToValueAtTime(target, now + FADE)
  }

  /** Fade out and stop the voice that is playing, so swaps and stops do not click. */
  #retire(): void {
    const voice = this.#voice
    if (!voice) return
    this.#ramp(voice.gain.gain, 0)
    voice.source.stop(this.#ctx!.currentTime + FADE * 2)
    this.#voice = undefined
  }

  #context(): AudioContext {
    if (!this.#ctx) {
      this.#ctx = new AudioContext()
      this.#master = new GainNode(this.#ctx, { gain: 0 })
      this.#master.connect(this.#ctx.destination)
    }
    return this.#ctx
  }
}
