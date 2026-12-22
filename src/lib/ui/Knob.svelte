<script lang="ts">
  import type { KnownValue } from '../s1/sound'
  import { clamp, dialArc, dialPoint, DRAG_TRAVEL, fraction, parseTyped, trackDrag } from './dial'

  interface Props {
    label: string
    min?: number
    max?: number
    known: KnownValue | undefined
    /** Where a double-click takes the control. */
    initial: number
    bipolar?: boolean
    small?: boolean
    format: (value: number) => string
    disabled: boolean
    onchange: (value: number, gesture: symbol) => void
    onreset: () => void
  }
  let { label, min = 0, max = 127, known, initial, bipolar = false, small = false, format, disabled, onchange, onreset }: Props = $props()

  const RADIUS = 21
  const LARGE_STEP = 10
  /** Wheel distance that counts as one step. */
  const WHEEL_STEP = 12

  const value = $derived(known ? clamp(known.value, min, max) : null)
  const text = $derived(known ? format(known.value) : '–')
  const at = $derived(value === null ? 0 : fraction(value, min, max))
  const origin = $derived(bipolar ? 0.5 : 0)
  const mark = $derived([dialPoint(fraction(initial, min, max), 25.5), dialPoint(fraction(initial, min, max), 27.5)])

  let gesture = Symbol('knob')
  let wheel = 0
  let typed = $state<string | null>(null)
  let dial = $state<HTMLElement>()

  function set(next: number) {
    const target = clamp(Math.round(next), min, max)
    if (target !== known?.value) onchange(target, gesture)
  }

  function press(event: PointerEvent) {
    if (disabled) return
    gesture = Symbol('knob')
    const start = value ?? initial
    trackDrag(event, (_, dy) => set(start - (dy / DRAG_TRAVEL) * (max - min)))
  }

  function scroll(event: WheelEvent) {
    // Only once chosen, so that scrolling the page never changes the sound.
    if (disabled || document.activeElement !== dial) return
    event.preventDefault()
    wheel -= event.deltaY || event.deltaX
    const steps = Math.trunc(wheel / WHEEL_STEP)
    wheel -= steps * WHEEL_STEP
    if (steps) set((value ?? initial) + steps)
  }

  function keydown(event: KeyboardEvent) {
    if (disabled || event.metaKey || event.ctrlKey || event.altKey) return
    const current = value ?? initial
    const targets: Record<string, number> = {
      ArrowUp: current + 1,
      ArrowRight: current + 1,
      ArrowDown: current - 1,
      ArrowLeft: current - 1,
      PageUp: current + LARGE_STEP,
      PageDown: current - LARGE_STEP,
      Home: min,
      End: max,
    }
    if (event.key in targets) set(targets[event.key])
    else if (event.key === 'Delete' || event.key === 'Backspace') onreset()
    else if (event.key === 'Enter') typed = ''
    else if (/^[\d+-]$/.test(event.key)) typed = event.key
    else return
    event.preventDefault()
  }

  function commit() {
    const next = typed === null ? null : parseTyped(typed, min, max, format)
    typed = null
    gesture = Symbol('knob')
    if (next !== null) set(next)
  }

  function typing(event: KeyboardEvent) {
    event.stopPropagation()
    if (event.key === 'Escape') typed = null
    else if (event.key === 'Enter') commit()
    else return
    dial?.focus()
  }

  const focus = (input: HTMLInputElement) => input.focus()
</script>

<div class={['knob', { small, disabled, unknown: !known, file: known?.source === 'backup' }]}>
  <div
    class="dial"
    bind:this={dial}
    role="slider"
    tabindex={disabled ? -1 : 0}
    aria-label={label}
    aria-disabled={disabled}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={value ?? initial}
    aria-valuetext={known ? text : 'Not known yet'}
    onpointerdown={press}
    ondblclick={() => !disabled && onreset()}
    onfocus={() => (gesture = Symbol('knob'))}
    onwheel={scroll}
    onkeydown={keydown}
  >
    <svg viewBox="-29 -29 58 58" aria-hidden="true">
      <path class="track" d={dialArc(0, 1, RADIUS)} />
      <path class="initial" d="M{mark[0]}L{mark[1]}" />
      {#if value !== null}
        {#if at !== origin}<path class="value" d={dialArc(origin, at, RADIUS)} />{/if}
        <circle class="pointer" cx={dialPoint(at, RADIUS)[0]} cy={dialPoint(at, RADIUS)[1]} r="4" />
      {/if}
    </svg>
    {#if typed === null}<output class={{ long: text.length > 4 }}>{text}</output>{/if}
  </div>
  {#if typed !== null}
    <input type="text" aria-label="{label} value" bind:value={typed} {@attach focus} onkeydown={typing} onblur={commit} />
  {/if}
  <span>{label}</span>
</div>

<style>
  .knob {
    --size: 4rem;
    position: relative;
    display: grid;
    justify-items: center;
    align-content: start;
    width: 4.5rem;
    font-size: 0.8125rem;
    line-height: 1.15;
    text-align: center;
  }
  .small {
    --size: 3.1rem;
    width: 4rem;
    font-size: 0.75rem;
  }
  .dial {
    display: grid;
    place-items: center;
    width: var(--size);
    height: var(--size);
    border-radius: 50%;
    cursor: ns-resize;
    touch-action: none;
    user-select: none;
  }
  .dial > * {
    grid-area: 1 / 1;
  }
  .dial:focus-visible {
    outline-offset: -1px;
  }
  svg {
    width: 100%;
    height: 100%;
  }
  path {
    fill: none;
    stroke-width: 4;
    stroke-linecap: round;
  }
  .track {
    stroke: var(--line);
  }
  .dial:hover .track {
    stroke: var(--track);
  }
  .value {
    stroke: var(--role);
  }
  .pointer {
    fill: var(--role);
    stroke: var(--panel);
    stroke-width: 1.5;
  }
  .initial {
    stroke: var(--muted);
    stroke-width: 1.5;
  }
  /* From a file: hollow, because the synth has not confirmed it. */
  .file .value {
    stroke-width: 1.5;
  }
  .file .pointer {
    fill: var(--panel);
    stroke: var(--role);
    stroke-width: 2;
  }
  .unknown .track {
    stroke-width: 2;
    stroke-dasharray: 0.5 5;
    stroke: var(--track);
  }
  .disabled .dial {
    cursor: not-allowed;
    opacity: 0.5;
  }
  output {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    pointer-events: none;
  }
  .long {
    font-size: 0.625rem;
  }
  .unknown output {
    color: var(--muted);
  }
  span {
    color: var(--muted);
  }
  .knob:hover span,
  .knob:focus-within span {
    color: var(--text);
  }
  input {
    position: absolute;
    top: calc(var(--size) / 2 - 0.8rem);
    width: 3.4rem;
    height: 1.6rem;
    padding: 0 0.2rem;
    border: 1px solid var(--role);
    border-radius: 4px;
    background: var(--well);
    color: var(--text);
    font: inherit;
    text-align: center;
  }
</style>
