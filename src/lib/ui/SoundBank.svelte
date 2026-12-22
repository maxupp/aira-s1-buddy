<script lang="ts">
  import { editor } from '../editor.svelte'
  import { DEMOS, type DemoId } from '../s1/demos'
  import type { Category } from '../s1/preset'
  import { SOUNDBANK } from '../s1/soundbank'
  import Keyboard from './Keyboard.svelte'

  const COLUMNS: { category: Category; title: string; role: string }[] = [
    { category: 'bass', title: 'Bass', role: 'source' },
    { category: 'lead', title: 'Leads', role: 'filter' },
    { category: 'pad', title: 'Pads', role: 'mod' },
  ]
  const demos = Object.entries(DEMOS) as [DemoId, (typeof DEMOS)[DemoId]][]
  const connected = $derived(editor.link.status === 'connected')
</script>

<div class="bank">
  <div class="demo">
    <button type="button" class="play" aria-pressed={editor.demo.playing} disabled={!connected} onclick={() => editor.toggleDemo()}>
      {editor.demo.playing ? 'Stop demo' : 'Play demo'}
    </button>
    <div class="choices" role="group" aria-label="Demo">
      <button type="button" aria-pressed={editor.demoChoice === null} onclick={() => (editor.demoChoice = null)}>Best fit</button>
      {#each demos as [id, { label }] (id)}
        <button type="button" class={{ current: editor.demoChoice === null && editor.demoId === id }} aria-pressed={editor.demoChoice === id} onclick={() => (editor.demoChoice = id)}>{label}</button>
      {/each}
    </div>
    <p>Choosing a sound replaces the current sound on the S-1. The stored pattern stays as it is.</p>
  </div>

  <div class="columns">
    {#each COLUMNS as { category, title, role } (category)}
      <fieldset disabled={!connected} style:--role="var(--{role})">
        <legend>{title}</legend>
        {#each SOUNDBANK.filter((p) => p.category === category) as preset (preset.name)}
          <label>
            <!-- A click also follows the arrow keys, and works again on the chosen sound to undo tweaks. -->
            <input type="radio" name="preset" value={preset.name} checked={editor.preset === preset} onclick={() => editor.loadPreset(preset)} />
            <strong>{preset.name}</strong>
            <span>{preset.hint}</span>
          </label>
        {/each}
      </fieldset>
    {/each}
  </div>

  <div class="keys"><Keyboard /></div>
</div>

<style>
  .bank {
    display: grid;
    gap: 1px;
    overflow: hidden;
    border-radius: 12px;
    background: var(--line);
  }
  .demo,
  .keys,
  fieldset {
    background: var(--panel);
  }
  .demo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.9rem;
    padding: 0.7rem 0.9rem;
  }
  .play {
    min-width: 6.5rem;
  }
  .play[aria-pressed='true'] {
    background: var(--source);
  }
  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    padding: 2px;
    border-radius: 7px;
    background: var(--well);
  }
  .choices button:not([aria-pressed='true']) {
    background: transparent;
    color: var(--muted);
  }
  .choices .current:not([aria-pressed='true']) {
    color: var(--text);
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }
  p {
    color: var(--muted);
    font-size: 0.8125rem;
  }
  .columns {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1px;
  }
  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0.6rem 0.5rem 0.7rem;
    border: 0;
  }
  legend {
    float: left;
    width: 100%;
    padding: 0 0.4rem 0.35rem;
    color: var(--role);
    font-size: 0.9375rem;
    font-weight: 600;
  }
  label {
    display: grid;
    grid-template-columns: 7.5rem minmax(0, 1fr);
    clear: both;
    align-items: baseline;
    gap: 0.5rem;
    padding: 0.27rem 0.4rem;
    border-radius: 6px;
    font-size: 0.8125rem;
    line-height: 1.3;
    cursor: pointer;
  }
  label:hover {
    background: var(--raised);
  }
  label:has(:checked) {
    background: var(--role);
    color: var(--well);
  }
  label:has(:focus-visible) {
    outline: 2px solid var(--text);
    outline-offset: 1px;
  }
  fieldset:disabled label {
    background: none;
    opacity: 0.5;
    cursor: not-allowed;
  }
  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  strong {
    font-weight: 600;
  }
  label span {
    color: var(--muted);
  }
  label:has(:checked) span {
    color: inherit;
  }
  .keys {
    padding: 0.7rem 0.9rem;
  }
  @media (max-width: 75rem) {
    label {
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
    }
  }
  @media (max-width: 48rem) {
    .columns {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
