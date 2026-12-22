<script lang="ts">
  import { onDestroy } from 'svelte'
  import { editor } from '../editor.svelte'
  import { blankPatternText } from '../prm/blank'
  import { PrmDocument } from '../prm/document'
  import { CHOP_SOURCES, DRAW_LIMIT, getChop, getDraw, setChop, setDraw, type ChopKey } from '../prm/pattern'
  import { readPreview } from '../s1/preview'
  import { WavePreview } from '../s1/wavePreview.svelte'
  import DragBars from './DragBars.svelte'

  let { pattern }: { pattern: PrmDocument } = $props()

  const INIT = PrmDocument.parse(blankPatternText())
  const resetWave = () => editor.edit((doc) => setDraw(doc, getDraw(INIT)))
  const resetChop = () =>
    editor.edit((doc) => {
      for (const { key } of CHOP_SOURCES) setChop(doc, key, getChop(INIT, key))
    })

  const points = $derived(getDraw(pattern))
  const rows = $derived(CHOP_SOURCES.map(({ key, label }) => ({ key, label, steps: getChop(pattern, key) })))

  const preview = new WavePreview()
  const spec = $derived(readPreview(pattern))

  // While previewing, feed every edit straight into the looping oscillator.
  $effect(() => {
    if (preview.playing) preview.render(spec)
  })
  onDestroy(() => preview.stop())

  function togglePreview() {
    if (preview.playing) preview.stop()
    else preview.start()
  }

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
  <div class="preview">
    <button type="button" class="play" aria-pressed={preview.playing} onclick={togglePreview}>
      {preview.playing ? 'Stop preview' : 'Preview draw and chop'}
    </button>
    <button type="button" onclick={resetWave}>Reset wave</button>
    <button type="button" onclick={resetChop}>Reset chop</button>
    <p>Approximate preview, not the exact S-1 sound. It sounds the drawn wave through the chop steps; overtone, comb and the Draw Off switch are not modelled.</p>
  </div>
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
    gap: 5px 0.9rem;
    font-size: 0.8125rem;
  }
  .cycle > span {
    color: var(--muted);
  }
  .preview {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 0.6rem;
    margin-bottom: 0.4rem;
  }
  .preview p {
    flex: 1 1 14rem;
    color: var(--muted);
  }
  .play[aria-pressed='true'] {
    background: var(--source);
  }
  .chop {
    display: grid;
    grid-template-columns: repeat(16, 1fr);
    height: 1.6rem;
    touch-action: none;
  }
  .chop button {
    margin: 0 5%;
    padding: 0;
    border-radius: 4px;
    background: var(--well);
  }
  .chop button[aria-pressed='true'] {
    background: var(--role);
  }
</style>
