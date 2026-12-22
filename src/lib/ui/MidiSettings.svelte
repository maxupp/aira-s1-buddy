<script lang="ts">
  import { editor } from '../editor.svelte'
  import { controlName } from './format'

  let { onassign }: { onassign: () => void } = $props()

  const CHANNELS = Array.from({ length: 16 }, (_, i) => i + 1)
  const { controllers, link } = editor
</script>

<h2>Controllers</h2>
{#each link.controllers as name (name)}
  <label>
    {name}
    <input type="checkbox" checked={controllers.isOn(name)} onchange={(e) => controllers.setOn(name, e.currentTarget.checked)} />
  </label>
{:else}
  <p>None found. Connect a MIDI keyboard or controller, and it plays the S-1 through this app.</p>
{/each}
<button type="button" class="assign" disabled={!link.controllers.length} onclick={onassign}>Assign knobs</button>
{#if controllers.assignments.length}
  <ul>
    {#each controllers.assignments as knob (JSON.stringify(knob))}
      <li>
        <span><strong>{controlName(knob.target)}</strong> CC {knob.cc} on channel {knob.channel}, {knob.controller}</span>
        <button type="button" aria-label="Remove {controlName(knob.target)}" onclick={() => controllers.remove(knob)}>Remove</button>
      </li>
    {/each}
  </ul>
{/if}

<h2>S-1 channels</h2>
<label>
  Synth
  <select value={editor.channels.synth} onchange={(e) => editor.setChannel('synth', Number(e.currentTarget.value))}>
    {#each CHANNELS as channel (channel)}<option value={channel}>{channel}</option>{/each}
  </select>
</label>
<label>
  Pattern changes
  <select value={editor.channels.program} onchange={(e) => editor.setChannel('program', Number(e.currentTarget.value))}>
    {#each CHANNELS as channel (channel)}<option value={channel}>{channel}</option>{/each}
  </select>
</label>

<style>
  label,
  li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.6rem;
    font-size: 0.875rem;
  }
  input {
    width: 1rem;
    height: 1rem;
    accent-color: var(--source);
  }
  p,
  li {
    color: var(--muted);
    font-size: 0.8125rem;
  }
  p {
    margin-top: 0.5rem;
  }
  strong {
    display: block;
    color: var(--text);
    font-weight: 600;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .assign {
    margin-top: 0.75rem;
  }
  h2:last-of-type {
    margin-top: 1.25rem;
  }
</style>
