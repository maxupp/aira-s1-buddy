<script lang="ts">
  import { untrack } from 'svelte'
  import { editor } from '../editor.svelte'
  import type { PrmDocument } from '../prm/document'
  import { getStep, MOTION_LANES, setStep, MOTION_TICKS, STEP_COUNT, SUBSTEP_PATTERNS, type Step } from '../prm/pattern'
  import {
    assignLane, clearLane, clearNotes, clearStep, doubleLength, getLane, insertStep, joinSpans, laneCc, noteSpan, patternLength, readStep,
    setLaneTick, tieStep, toggleNote, widenDown, widenUp, writeStep, type Lane, type StepContent,
  } from '../prm/sequence'
  import { PARAMETERS } from '../s1/parameters'
  import { SECTION_NAMES } from './format'
  import { isSharp, noteName } from './notes'
  import DragBars from './DragBars.svelte'

  let { pattern }: { pattern: PrmDocument } = $props()

  const PAGE = 16
  const BEND_LIMITS = { min: -8192, max: 8191 }
  const motionTargets = PARAMETERS.filter((p) => p.key)

  let page = $state(0)
  let selected = $state(1)
  /** Only grows while a pattern is open, so rows do not vanish under the pointer. */
  let opened = $state.raw(untrack(() => noteSpan(pattern)))
  let lane = $state<Lane>(0)
  let copied = $state.raw<StepContent | null>(null)
  let message = $state('')

  const length = $derived(patternLength(pattern))
  const columns = $derived(Array.from({ length: PAGE }, (_, i) => page * PAGE + i + 1))
  const steps = $derived(columns.map((step) => getStep(pattern, step)))
  const span = $derived(joinSpans(opened, noteSpan(pattern)))
  const rows = $derived(Array.from({ length: span.high - span.low + 1 }, (_, i) => span.high - i))
  const current = $derived(getStep(pattern, selected))
  const cc = $derived(lane === 'bend' ? null : laneCc(pattern, lane))
  const laneRange = $derived(lane === 'bend' ? BEND_LIMITS : { min: 0, max: 127 })
  const laneStart = $derived(page * PAGE * MOTION_TICKS)
  const laneValues = $derived(getLane(pattern, lane).slice(laneStart, laneStart + PAGE * MOTION_TICKS))
  const usedCcs = $derived(Array.from({ length: MOTION_LANES }, (_, i) => laneCc(pattern, i)))

  function select(step: number) {
    selected = step
    message = ''
  }
  function toggle(step: number, note: number) {
    select(step)
    editor.edit((doc) => {
      if (!toggleNote(doc, step, note)) message = 'A step holds four notes at most. Remove one first.'
    })
  }
  function change(update: (step: Step) => Step) {
    editor.edit((doc) => setStep(doc, selected, update(getStep(doc, selected))))
  }
  function changeNote(slot: number, field: 'velocity' | 'gate', input: HTMLInputElement) {
    const value = Math.round(Math.min(Number(input.max), Math.max(1, input.valueAsNumber || 1)))
    change((step) => ({ ...step, notes: step.notes.map((n, i) => (n && i === slot ? { ...n, [field]: value } : n)) }))
    input.value = String(value)
  }
  function tie() {
    editor.edit((doc) => {
      if (!tieStep(doc, selected)) message = 'To tie, this step needs a note and the next step must be empty.'
    })
  }
  function assign(next: number) {
    editor.edit((doc) => {
      if (lane !== 'bend') assignLane(doc, lane, next < 0 ? null : next)
    })
  }
  function paintLane(changes: [number, number | null][], gesture: symbol) {
    editor.edit((doc) => {
      for (const [index, value] of changes) setLaneTick(doc, lane, laneStart + index, value)
    }, gesture)
  }
</script>

<div class="bar">
  <button type="button" aria-pressed={editor.player.playing} class="play" disabled={editor.link.status !== 'connected'} onclick={() => editor.togglePreview()}>
    {editor.player.playing ? 'Stop edits' : 'Play edits'}
  </button>
  <div class="pages" role="group" aria-label="Steps shown">
    {#each { length: STEP_COUNT / PAGE }, i (i)}
      <button type="button" aria-pressed={page === i} onclick={() => { page = i; select(i * PAGE + 1) }}>{i * PAGE + 1}–{(i + 1) * PAGE}</button>
    {/each}
  </div>
  <button type="button" disabled={span.low === 0} onclick={() => (opened = widenDown(span))}>Add octave below</button>
  <button type="button" disabled={span.high === 127} onclick={() => (opened = widenUp(span))}>Add octave above</button>
  <button type="button" onclick={() => editor.edit(doubleLength)} disabled={length === STEP_COUNT}>Double length</button>
  <button type="button" onclick={() => editor.edit(clearNotes)}>Clear all notes</button>
</div>

<div class="scroll">
  <div class="roll" role="group" aria-label="Notes">
    <span>Step</span>
    {#each columns as step, i (step)}
      <button type="button" class={['number', { outside: step > length, filled: steps[i].notes.some(Boolean), now: editor.player.position === step }]} aria-pressed={selected === step} onclick={() => select(step)}>{step}</button>
    {/each}
    {#each rows as note (note)}
      <span class={{ c: note % 12 === 0 }}>{noteName(note)}</span>
      {#each columns as step, i (step)}
        <button
          type="button"
          class={{ sharp: isSharp(note), beat: i % 4 === 0, outside: step > length, now: editor.player.position === step }}
          aria-label="{noteName(note)}, step {step}"
          aria-pressed={steps[i].notes.some((n) => n?.note === note)}
          onclick={() => toggle(step, note)}
        ></button>
      {/each}
    {/each}
  </div>
</div>

<div class="step">
  <h3>Step {selected}</h3>
  <div class="bar">
    <label>Probability
      <select value={current.probability} onchange={(e) => change((s) => ({ ...s, probability: Number(e.currentTarget.value) }))}>
        {#each { length: 11 }, i (i)}<option value={i}>{i * 10}%</option>{/each}
      </select>
    </label>
    <label>Sub-steps
      <select value={current.substep} onchange={(e) => change((s) => ({ ...s, substep: Number(e.currentTarget.value) }))}>
        {#each SUBSTEP_PATTERNS as shape, i (shape)}<option value={i}>{shape.replaceAll('o', '●').replaceAll('_', '○')}</option>{/each}
      </select>
    </label>
    <button type="button" onclick={tie}>Tie to next step</button>
    <button type="button" onclick={() => (copied = readStep(pattern, selected))}>Copy step</button>
    <button type="button" disabled={!copied} onclick={() => editor.edit((doc) => copied && writeStep(doc, selected, copied))}>Paste step</button>
    <button type="button" onclick={() => editor.edit((doc) => insertStep(doc, selected))}>Insert empty step</button>
    <button type="button" onclick={() => editor.edit((doc) => clearStep(doc, selected))}>Clear step</button>
  </div>
  {#if message}<p role="status">{message}</p>{/if}
  {#each current.notes as slot, i (i)}
    {#if slot}
      <div class="bar">
        <strong>{noteName(slot.note)}</strong>
        <label>Velocity <input type="number" min="1" max="127" value={slot.velocity} onchange={(e) => changeNote(i, 'velocity', e.currentTarget)} /></label>
        <label>Gate % <input type="number" min="1" max="100" value={slot.gate} onchange={(e) => changeNote(i, 'gate', e.currentTarget)} /></label>
        <button type="button" onclick={() => toggle(selected, slot.note)}>Remove</button>
      </div>
    {/if}
  {/each}
</div>

<h3>Motion</h3>
<div class="bar">
  <label>Lane
    <select value={String(lane)} onchange={(e) => (lane = e.currentTarget.value === 'bend' ? 'bend' : Number(e.currentTarget.value))}>
      {#each { length: MOTION_LANES }, i (i)}<option value={String(i)}>{i + 1}</option>{/each}
      <option value="bend">Pitch bend</option>
    </select>
  </label>
  {#if lane !== 'bend'}
    <label>Controls
      <select value={cc ?? -1} onchange={(e) => assign(Number(e.currentTarget.value))}>
        <option value={-1}>Nothing</option>
        {#each motionTargets as target (target.cc)}
          <option value={target.cc} disabled={target.cc !== cc && usedCcs.includes(target.cc)}>{SECTION_NAMES[target.section]}: {target.label}</option>
        {/each}
      </select>
    </label>
  {/if}
  <button type="button" onclick={() => editor.edit((doc) => clearLane(doc, lane))}>Clear lane</button>
  <span>Drag to draw. Right-drag to erase.</span>
</div>
{#if lane === 'bend' || cc !== null}
  <DragBars label="Motion" values={laneValues} {...laneRange} group={MOTION_TICKS} erasable onpaint={paintLane} />
{:else}
  <p>Choose what this lane controls to start drawing.</p>
{/if}

<style>
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.75rem;
    margin-bottom: 0.6rem;
    font-size: 0.8125rem;
  }
  .play[aria-pressed='true'] {
    background: var(--source);
  }
  .pages {
    display: flex;
    gap: 2px;
    padding: 2px;
    border-radius: 7px;
    background: var(--well);
  }
  .pages button:not([aria-pressed='true']) {
    background: transparent;
    color: var(--muted);
  }
  h3 {
    margin: 1rem 0 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
  }
  p {
    margin: 0 0 0.6rem;
    color: var(--muted);
    font-size: 0.875rem;
  }
  label {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
  label,
  .bar > span {
    color: var(--muted);
  }
  label > * {
    color: var(--text);
  }
  input {
    width: 4.5rem;
  }
  strong {
    min-width: 2.5rem;
  }
  .scroll {
    overflow-x: auto;
    border-radius: 8px;
    background: var(--well);
  }
  .roll {
    display: grid;
    grid-template-columns: 2.6rem repeat(16, minmax(1.6rem, 1fr));
    min-width: 30rem;
    font-size: 0.6875rem;
    line-height: 0.95rem;
  }
  .roll span {
    padding-left: 0.5rem;
    color: var(--muted);
  }
  .roll .c {
    color: var(--text);
    font-weight: 600;
  }
  .roll button {
    height: 0.95rem;
    padding: 0;
    border: 0;
    border-right: 1px solid var(--well);
    border-bottom: 1px solid var(--well);
    border-radius: 0;
    background: #323847;
    font-size: 0.75rem;
    line-height: 1;
  }
  .roll .sharp {
    background: var(--panel);
  }
  .roll .beat {
    border-left: 2px solid var(--track);
  }
  .roll .outside {
    opacity: 0.4;
  }
  .roll button:hover {
    background: var(--track);
  }
  .roll .now {
    background: #4b4a5f;
  }
  .roll button[aria-pressed='true'] {
    border-radius: 3px;
    background: var(--source);
  }
  .roll .number {
    height: 1.6rem;
    background: transparent;
    color: var(--muted);
  }
  .roll .filled {
    box-shadow: inset 0 -2px 0 var(--source);
    color: var(--text);
  }
  .roll .number[aria-pressed='true'] {
    background: var(--text);
    color: var(--well);
  }
  .roll .number.now {
    background: var(--mod);
    color: var(--well);
  }
</style>
