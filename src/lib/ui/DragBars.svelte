<script lang="ts">
  type Value = number | null
  interface Props {
    label: string
    values: readonly Value[]
    min: number
    max: number
    /** Columns between the stronger vertical guide lines. */
    group?: number
    /** Whether bars can be removed, by dragging with the right button or pressing Delete. */
    erasable?: boolean
    onpaint: (changes: [index: number, value: Value][], gesture: symbol) => void
  }
  let { label, values, min, max, group = 4, erasable = false, onpaint }: Props = $props()

  const HEIGHT = 100
  const KEY_STEPS = 40
  const base = $derived(Math.max(min, Math.min(0, max)))
  const toY = (value: number) => ((max - value) / (max - min)) * HEIGHT
  const guides = $derived(Array.from({ length: Math.ceil(values.length / group) }, (_, i) => i * group))

  let last: { index: number; value: number } | null = null
  let gesture = Symbol('drag')
  let erasing = false
  let cursor = $state(0)

  function locate(event: PointerEvent & { currentTarget: SVGSVGElement }) {
    const box = event.currentTarget.getBoundingClientRect()
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    return {
      index: Math.min(values.length - 1, Math.floor(clamp((event.clientX - box.left) / box.width) * values.length)),
      value: Math.round(max - clamp((event.clientY - box.top) / box.height) * (max - min)),
    }
  }

  /** Fast drags skip columns, so the gap since the last event is filled in a straight line. */
  function paint(event: PointerEvent & { currentTarget: SVGSVGElement }) {
    const point = locate(event)
    const from = last ?? point
    const distance = Math.abs(point.index - from.index)
    const changes = Array.from({ length: distance + 1 }, (_, i): [number, Value] => {
      const t = distance ? i / distance : 1
      const index = Math.round(from.index + (point.index - from.index) * t)
      return [index, erasing ? null : Math.round(from.value + (point.value - from.value) * t)]
    })
    last = point
    cursor = point.index
    onpaint(changes, gesture)
  }

  function start(event: PointerEvent & { currentTarget: SVGSVGElement }) {
    erasing = event.button === 2
    if (erasing && !erasable) return
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture = Symbol('drag')
    last = null
    paint(event)
  }

  function move(event: PointerEvent & { currentTarget: SVGSVGElement }) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) paint(event)
  }

  function keydown(event: KeyboardEvent) {
    const amount = Math.max(1, Math.round((max - min) / KEY_STEPS))
    const current = values[cursor] ?? base
    const set = (value: Value) => onpaint([[cursor, value]], Symbol('key'))
    if (event.key === 'ArrowLeft') cursor = Math.max(0, cursor - 1)
    else if (event.key === 'ArrowRight') cursor = Math.min(values.length - 1, cursor + 1)
    else if (event.key === 'ArrowUp') set(Math.min(max, current + amount))
    else if (event.key === 'ArrowDown') set(Math.max(min, current - amount))
    else if (event.key === 'Delete' && erasable) set(null)
    else return
    event.preventDefault()
  }
</script>

<svg
  viewBox="0 0 {values.length} {HEIGHT}"
  preserveAspectRatio="none"
  role="slider"
  tabindex="0"
  aria-label="{label}, position {cursor + 1} of {values.length}"
  aria-valuemin={min}
  aria-valuemax={max}
  aria-valuenow={values[cursor] ?? base}
  aria-valuetext={values[cursor] === null ? 'Empty' : String(values[cursor])}
  onpointerdown={start}
  onpointermove={move}
  oncontextmenu={(event) => event.preventDefault()}
  onkeydown={keydown}
>
  {#each guides as x (x)}<line x1={x} x2={x} y1="0" y2={HEIGHT} />{/each}
  <line x1="0" x2={values.length} y1={toY(base)} y2={toY(base)} />
  <rect class="cursor" x={cursor} y="0" width="1" height={HEIGHT} />
  {#each values as value, i (i)}
    {#if value !== null}
      <rect x={i + 0.05} width="0.9" y={Math.min(toY(value), toY(base)) - 0.75} height={Math.abs(toY(value) - toY(base)) + 1.5} />
    {/if}
  {/each}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 9rem;
    border-radius: 8px;
    background: var(--well);
    cursor: crosshair;
    touch-action: none;
  }
  line {
    stroke: var(--line);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }
  rect {
    fill: var(--role);
  }
  .cursor {
    fill: none;
  }
  svg:focus-visible .cursor {
    fill: var(--raised);
  }
</style>
