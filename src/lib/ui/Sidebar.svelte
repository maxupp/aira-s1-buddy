<script lang="ts">
  import { editor } from '../editor.svelte'
  import { slotName } from '../prm/slots'
  import { findParameter } from '../s1/parameters'
  import { formatFor, SECTION_NAMES } from './format'

  const connected = $derived(editor.link.status === 'connected')
  const shown = $derived.by(() => {
    const parameter = editor.touched === null ? undefined : findParameter(editor.touched)
    const known = parameter && editor.sound.values[parameter.cc]
    if (editor.preset && !parameter) return { name: 'From the sound bank', value: editor.preset.name }
    return parameter && known
      ? { name: `${SECTION_NAMES[parameter.section]}, ${parameter.label.toLowerCase()}`, value: formatFor(parameter, editor.sound)(known.value) }
      : { name: editor.slot === null ? 'No pattern chosen' : 'Pattern', value: editor.slot === null ? '–' : slotName(editor.slot) }
  })
</script>

<aside>
  <div class="readout">
    <strong class={{ long: shown.value.length > 6 }}>{shown.value}</strong>
    <span>{shown.name}</span>
  </div>

  <button type="button" class="transport" aria-pressed={editor.playing} disabled={!connected} onclick={() => editor.togglePlay()}>
    {editor.playing ? 'Stop' : 'Play'}
  </button>

  <div class="group" role="group" aria-labelledby="sound-actions">
    <h2 id="sound-actions">Sound on the S-1</h2>
    <button
      type="button"
      disabled={!connected}
      title="Sends the init sound, so every control here matches the synth. The stored pattern is not changed."
      onclick={() => editor.sendInitSound()}>Init sound</button
    >
    <button type="button" disabled={!editor.canSendSound} title="Sends every value shown here to the synth." onclick={() => editor.sendSound()}>Send sound</button>
    <button
      type="button"
      class="wide"
      disabled={!editor.pattern || !editor.hasLiveSound}
      title="Copies the current sound into the pattern you are editing."
      onclick={() => editor.storeSound()}>Keep in pattern</button
    >
  </div>

  <div class="group" role="group" aria-labelledby="pattern-actions">
    <h2 id="pattern-actions">Pattern in the editor</h2>
    <button type="button" disabled={!editor.pattern} onclick={() => editor.copyPattern()}>Copy</button>
    <button type="button" disabled={!editor.clipboard || editor.slot === null} onclick={() => editor.pastePattern()}>Paste</button>
    <button type="button" disabled={editor.slot === null} onclick={() => editor.initPattern()}>Start blank</button>
    <button type="button" disabled={!editor.canRevert} onclick={() => editor.revertPattern()}>Revert</button>
  </div>
</aside>

<style>
  aside {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }
  .readout {
    display: grid;
    align-content: center;
    min-height: 6.5rem;
    padding: 0.6rem 0.9rem;
    border-radius: 12px;
    background: var(--well);
  }
  strong {
    font-size: 2.75rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
    line-height: 1.1;
    white-space: nowrap;
  }
  .long {
    font-size: 1.5rem;
    white-space: normal;
  }
  .readout span {
    color: var(--muted);
    font-size: 0.8125rem;
  }
  .transport {
    padding: 0.6rem;
    font-size: 1rem;
    font-weight: 600;
  }
  .group {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.4rem;
  }
  .group button {
    padding-inline: 0.4rem;
  }
  .wide {
    grid-column: 1 / -1;
  }
  h2 {
    grid-column: 1 / -1;
    color: var(--muted);
    font-size: 0.8125rem;
    font-weight: 500;
  }
</style>
