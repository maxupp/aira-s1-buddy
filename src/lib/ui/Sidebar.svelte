<script lang="ts">
  import { editor } from '../editor.svelte'
  import { slotName } from '../prm/slots'
  import { findParameter } from '../s1/parameters'
  import { controlName, formatFor } from './format'

  let name = $state('')
  let message = $state('')
  const replaces = $derived(editor.collection.find(name) !== undefined)

  function save(event: SubmitEvent) {
    event.preventDefault()
    try {
      editor.saveSound(name)
      message = `Saved ${name.trim()} in My sounds.`
      name = ''
    } catch (error) {
      console.error('The sound could not be saved', error)
      message = 'Not saved. The browser is blocking storage, or it is full.'
    }
  }

  const connected = $derived(editor.link.status === 'connected')
  const { controllers } = editor
  /** Leads through assigning a knob. */
  const assignStep = $derived.by(() => {
    const { target, latest } = controllers
    if (target !== null) return { name: 'Now move a knob or fader on your controller', value: controlName(target) }
    return { name: latest ? `CC ${latest.cc} moves it. Choose another, or finish` : 'The one your knob should move', value: latest ? controlName(latest.target) : 'Choose a control' }
  })
  const shown = $derived.by(() => {
    if (controllers.assigning) return assignStep
    if (editor.waiting) {
      const { cc, turn } = editor.waiting
      return { name: `Turn your knob ${turn} to here to take over`, value: formatFor(findParameter(cc)!, editor.sound)(editor.sound.values[cc]?.value ?? 0) }
    }
    const parameter = editor.touched === null ? undefined : findParameter(editor.touched)
    const known = parameter && editor.sound.values[parameter.cc]
    if (editor.preset && !parameter) return { name: (editor.preset.category === 'own' ? 'From My sounds' : 'From the sound bank') + (editor.edited ? ', edited' : ''), value: editor.preset.name }
    return parameter && known
      ? { name: controlName(parameter.cc), value: formatFor(parameter, editor.sound)(known.value) }
      : { name: editor.slot === null ? 'No pattern chosen' : 'Pattern', value: editor.slot === null ? '–' : slotName(editor.slot) }
  })
</script>

<aside>
  <div class="readout">
    <strong class={{ long: shown.value.length > 6 }}>{shown.value}</strong>
    <span>{shown.name}</span>
  </div>

  {#if controllers.assigning}
    <button type="button" onclick={() => controllers.stopAssigning()}>Finish assigning</button>
  {/if}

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
    <div class="wide edits" role="group" aria-label="Your changes">
      <button type="button" aria-pressed={editor.comparing || !editor.edited} disabled={!connected || !editor.canCompare} title="Plays the sound as you chose it. Your changes are kept." onclick={() => editor.hearOriginal(true)}>Original</button>
      <button type="button" aria-pressed={editor.edited && !editor.comparing} disabled={!connected || !editor.canCompare} title="Plays the sound with your changes." onclick={() => editor.hearOriginal(false)}>Edited</button>
      <button
        type="button"
        class="wide"
        disabled={!editor.canMutate}
        title="Changes this sound at random. Press again for another try. Undo goes back."
        onclick={() => editor.mutateSound()}>Mutate</button
      >
    </div>
    <button
      type="button"
      class="wide"
      disabled={!editor.pattern || !editor.hasLiveSound || editor.comparing}
      title="Copies the current sound into the pattern you are editing."
      onclick={() => editor.storeSound()}>Keep in pattern</button
    >
    <form class="wide" onsubmit={save}>
      <input type="text" bind:value={name} oninput={() => (message = '')} maxlength="24" placeholder="Name this sound" aria-label="Name for this sound" disabled={!editor.canSaveSound} />
      <button disabled={!editor.canSaveSound || !name.trim()} title="Keeps the current sound in the sound bank, under My sounds.">{replaces ? 'Replace' : 'Save'}</button>
    </form>
    <p class="wide" role="status">{message}</p>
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
  .edits {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3px;
    padding: 3px;
    border-radius: 9px;
    background: var(--well);
  }
  .edits [aria-pressed='false'] {
    background: transparent;
    color: var(--muted);
  }
  form {
    display: flex;
    gap: 0.4rem;
  }
  form input {
    flex: 1;
  }
  p {
    color: var(--muted);
    font-size: 0.8125rem;
  }
  p:empty {
    display: none;
  }
  h2 {
    grid-column: 1 / -1;
    color: var(--muted);
    font-size: 0.8125rem;
    font-weight: 500;
  }
</style>
