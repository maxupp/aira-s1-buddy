<script lang="ts">
  import { editor } from '../editor.svelte'
  import { initValue } from '../s1/init'
  import { CC, CC_MAX } from '../s1/parameters'
  import { envelopePoints, filterPoints, stageWidth, toPath, type Point } from './curves'
  import { clamp, trackDrag } from './dial'

  let { shape, height }: { shape: 'envelope' | 'filter'; height: number } = $props()

  /** What moving a handle by one pixel right and up does. */
  interface Handle {
    at: Point
    x?: number
    y?: number
  }

  let width = $state(280)
  const PAD = 9
  const inner = $derived({ width: Math.max(1, width - PAD * 2), height: height - PAD * 2 })
  const level = (cc: number) => editor.sound.values[cc]?.value ?? initValue(cc, editor.sound)

  const ccs = $derived(shape === 'filter' ? [CC.cutoff, CC.resonance] : [CC.attack, CC.decay, CC.sustain, CC.release])
  const known = $derived(ccs.every((cc) => editor.sound.values[cc]))
  const confirmed = $derived(ccs.every((cc) => editor.sound.values[cc]?.source === 'live'))
  const disabled = $derived(editor.link.status !== 'connected')

  const points = $derived(
    shape === 'filter'
      ? filterPoints(level(CC.cutoff), level(CC.resonance), inner.width, inner.height)
      : envelopePoints(
          { attack: level(CC.attack), decay: level(CC.decay), sustain: level(CC.sustain), release: level(CC.release) },
          inner.width,
          inner.height,
        ),
  )
  const handles = $derived.by((): Handle[] => {
    if (shape === 'envelope') {
      return [
        { at: points[1], x: CC.attack },
        { at: points[2], x: CC.decay, y: CC.sustain },
        { at: points[4], x: CC.release },
      ]
    }
    const x = (level(CC.cutoff) / CC_MAX) * inner.width
    const [, y] = points[Math.round((level(CC.cutoff) / CC_MAX) * (points.length - 1))]
    return [{ at: [x, y], x: CC.cutoff, y: CC.resonance }]
  })

  function press(event: PointerEvent, { x, y }: Handle) {
    if (disabled) return
    const gesture = Symbol('curve')
    const travel = shape === 'filter' ? inner.width : stageWidth(inner.width)
    const start = { x: x === undefined ? 0 : level(x), y: y === undefined ? 0 : level(y) }
    const moved = (cc: number | undefined, next: number): [number, number][] => {
      const value = clamp(Math.round(next), 0, CC_MAX)
      return cc === undefined || value === editor.sound.values[cc]?.value ? [] : [[cc, value]]
    }
    trackDrag(event, (dx, dy) => {
      const values = [
        ...moved(x, start.x + (dx / travel) * CC_MAX),
        ...moved(y, start.y - (dy / inner.height) * CC_MAX),
      ]
      if (!values.length) return
      editor.setValues(values, gesture)
      editor.touched = values[0][0]
    })
  }
  const reset = ({ x, y }: Handle) => !disabled && editor.resetValues([x, y].filter((cc) => cc !== undefined))
</script>

<!-- The knobs next to it offer the same settings to keyboard and screen reader users. -->
<div class={['curve', { known, confirmed, disabled }]} bind:clientWidth={width} style:height="{height}px" aria-hidden="true">
  <svg {width} {height}>
    <g transform="translate({PAD} {PAD})">
      <path class="fill" d="{toPath(points)}V{inner.height}H0Z" />
      <path class="line" d={toPath(points)} />
      {#each handles as handle, i (i)}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <g class="handle" transform="translate({handle.at})" onpointerdown={(event) => press(event, handle)} ondblclick={() => reset(handle)}>
          <circle class="reach" r="16" />
          <circle class="dot" r="5" />
        </g>
      {/each}
    </g>
  </svg>
</div>

<style>
  .curve {
    min-width: 0;
    overflow: hidden;
    border-radius: 8px;
    background: var(--well);
  }
  svg {
    display: block;
  }
  .fill {
    fill: var(--role);
    opacity: 0.12;
  }
  .line {
    fill: none;
    stroke: var(--role);
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .handle {
    cursor: grab;
    touch-action: none;
  }
  .handle:active {
    cursor: grabbing;
  }
  .reach {
    fill: transparent;
  }
  .handle:hover .reach {
    fill: var(--role);
    opacity: 0.2;
  }
  .dot {
    fill: var(--well);
    stroke: var(--role);
    stroke-width: 2;
  }
  .confirmed .dot {
    fill: var(--role);
  }
  .curve:not(.known) .line {
    stroke: var(--track);
    stroke-dasharray: 2 5;
  }
  .curve:not(.known) .fill {
    opacity: 0;
  }
  .curve:not(.known) .dot {
    stroke: var(--track);
  }
  .disabled {
    opacity: 0.5;
  }
  .disabled .handle {
    cursor: not-allowed;
  }
</style>
