<script lang="ts">
  import { editor } from '../editor.svelte'
  import type { PrmDocument } from '../prm/document'
  import { CHOP_SOURCES, DRAW_LIMIT, getChop, getDraw, setChop, setDraw, type ChopKey } from '../prm/pattern'
  import DragBars from './DragBars.svelte'

  let { pattern }: { pattern: PrmDocument } = $props()

  const points = $derived(getDraw(pattern))
  const rows = $derived(CHOP_SOURCES.map(({ key, label }) => ({ key, label, steps: getChop(pattern, key) })))

  function paint(changes: [number, number | null][], gesture: symbol) {
    editor.edit((doc) => {
      const next = getDraw(doc)
      for (const [index, value] of changes) next[index] = value ?? 0
      setDraw(doc, next)
    }, gesture)
  }

  /** Dragging across a row gives every step the state the first one was switched to. */
  let chopDrag: { key: ChopKey; on: boolean; gesture: symbol } | null = null
  function setStep(key: ChopKey, step: number, on: boolean, gesture?: symbol) {
    editor.edit((doc) => setChop(doc, key, getChop(doc, key).with(step, on)), gesture)
  }
  function press(event: PointerEvent, key: ChopKey, step: number, on: boolean) {
    if (event.button !== 0) return
    ;(event.target as HTMLElement).releasePointerCapture(event.pointerId)
    chopDrag = { key, on: !on, gesture: Symbol('chop') }
    setStep(key, step, !on, chopDrag.gesture)
  }
  function enter(key: ChopKey, step: number) {
    if (chopDrag?.key === key) setStep(key, step, chopDrag.on, chopDrag.gesture)
  }
</script>

<svelte:window onpointerup={() => (chopDrag = null)} />

<div class="cycle">
  <span>Drawn wave</span>
  <DragBars label="Drawn wave" values={points} min={-DRAW_LIMIT} max={DRAW_LIMIT} onpaint={paint} />
  {#each rows as { key, label, steps } (key)}
    <span>{label} chop</span>
    <div class="chop" role="group" aria-label="{label} chop">
      {#each steps as on, i (i)}
        <button
          type="button"
          aria-pressed={on}
          aria-label="Step {i + 1}"
          onpointerdown={(event) => press(event, key, i, on)}
          onpointerenter={() => enter(key, i)}
          onclick={(event) => event.detail === 0 && setStep(key, i, !on)}
        ></button>
      {/each}
    </div>
  {/each}
</div>

<style>
  .cycle {
    display: grid;
    grid-template-columns: auto minmax(12rem, 1fr);
    align-items: center;
    gap: 4px 0.75rem;
    font-size: 0.8125rem;
  }
  .chop {
    display: grid;
    grid-template-columns: repeat(16, 1fr);
    height: 1.6rem;
    touch-action: none;
  }
  button {
    margin: 0 5%;
    padding: 0;
    border-radius: 0;
    background: transparent;
  }
  button[aria-pressed='true'] {
    background: var(--ink);
  }
</style>
