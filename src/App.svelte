<script lang="ts">
  import { onMount } from 'svelte'
  import { editor } from './lib/editor.svelte'
  import type { LinkStatus } from './lib/midi/link.svelte'
  import { slotName } from './lib/prm/slots'
  import ExportPanel from './lib/ui/ExportPanel.svelte'
  import Keyboard from './lib/ui/Keyboard.svelte'
  import PatternPads from './lib/ui/PatternPads.svelte'
  import PatternSettings from './lib/ui/PatternSettings.svelte'
  import Section from './lib/ui/Section.svelte'
  import Sequencer from './lib/ui/Sequencer.svelte'
  import WaveCycle from './lib/ui/WaveCycle.svelte'

  const STATUS_TEXT: Record<LinkStatus, string> = {
    idle: 'Waiting for permission to use MIDI.',
    unsupported: 'This browser has no MIDI support. Use Chrome or Edge.',
    denied: 'MIDI is blocked. Allow it in the browser’s site settings, then reload.',
    searching: 'No S-1 found. Connect it by USB and turn it on.',
    connected: 'S-1 connected',
  }
  const CHANNELS = Array.from({ length: 16 }, (_, i) => i + 1)

  let view = $state<'sound' | 'pattern'>('sound')
  const connected = $derived(editor.link.status === 'connected')

  onMount(() => {
    void editor.link.open()
    void editor.reopenBackup()
  })

  function shortcut(event: KeyboardEvent) {
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return
    if ((event.target as HTMLElement).matches('input[type=number]')) return
    event.preventDefault()
    if (event.shiftKey) editor.redo()
    else editor.undo()
  }

  async function openFolder(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget
    const proceed = !editor.hasUnsavedWork || confirm('Opening a backup discards your unsaved pattern changes. Continue?')
    if (proceed) await editor.openBackup([...(input.files ?? [])])
    input.value = ''
  }
</script>

<svelte:window onkeydown={shortcut} onbeforeunload={(event) => editor.hasUnsavedWork && event.preventDefault()} />

<header>
  <h1>S-1 buddy</h1>
  <p class={['status', { connected }]} role="status">{STATUS_TEXT[editor.link.status]}</p>
  <label>
    Synth channel
    <select value={editor.channels.synth} onchange={(e) => editor.setChannel('synth', Number(e.currentTarget.value))}>
      {#each CHANNELS as channel (channel)}<option value={channel}>{channel}</option>{/each}
    </select>
  </label>
  <label>
    Pattern channel
    <select value={editor.channels.program} onchange={(e) => editor.setChannel('program', Number(e.currentTarget.value))}>
      {#each CHANNELS as channel (channel)}<option value={channel}>{channel}</option>{/each}
    </select>
  </label>
</header>

<main>
  <div class="patterns">
    <div class="toolbar">
      <h2>{editor.slot === null ? 'Choose a pattern' : `Pattern ${slotName(editor.slot)}`}</h2>
      <button type="button" disabled={!connected} onclick={() => editor.togglePlay()}>{editor.playing ? 'Stop S-1' : 'Play on S-1'}</button>
      <button type="button" disabled={!editor.canSendSound} onclick={() => editor.sendSound()}>Send sound to S-1</button>
      <label class="file">
        Open backup folder
        <input type="file" webkitdirectory multiple onchange={openFolder} />
      </label>
      {#if editor.patterns.size}<span>{editor.patterns.size} {editor.patterns.size === 1 ? 'pattern' : 'patterns'} loaded</span>{/if}
    </div>
    {#each editor.importProblems as problem (problem)}<p class="problem" role="alert">{problem}</p>{/each}
    <PatternPads />
    <p class="legend">
      {#if editor.slot !== null && !editor.pattern}
        The S-1 can’t send this pattern’s settings over MIDI. Open a backup folder that contains it to fill in the controls.
      {:else}
      <span class="live">Red</span> settings match the synth. <span class="backup">Blue-green</span> ones come from the backup and
      may be out of date. A dash means not known yet: move that control on either side to sync it.
      {/if}
    </p>
  </div>

  <div class="toolbar views">
    <div role="group" aria-label="View">
      <button type="button" aria-pressed={view === 'sound'} onclick={() => (view = 'sound')}>Live sound</button>
      <button type="button" aria-pressed={view === 'pattern'} onclick={() => (view = 'pattern')}>Pattern editor</button>
    </div>
    {#if editor.slot !== null}
      <button type="button" disabled={!editor.canUndo} onclick={() => editor.undo()}>Undo</button>
      <button type="button" disabled={!editor.canRedo} onclick={() => editor.redo()}>Redo</button>
      <button type="button" disabled={!editor.pattern} onclick={() => editor.copyPattern()}>Copy pattern</button>
      <button type="button" disabled={!editor.clipboard} onclick={() => editor.pastePattern()}>Paste pattern</button>
      <button type="button" onclick={() => editor.initPattern()}>Start blank</button>
      <button type="button" disabled={!editor.canRevert} onclick={() => editor.revertPattern()}>Revert</button>
      <button type="button" disabled={!editor.pattern || !editor.hasLiveSound} onclick={() => editor.storeSound()}>Keep live sound in pattern</button>
    {/if}
  </div>

  {#if view === 'sound'}
    <div class="panel">
      <Section id="lfo" title="LFO" />
      <Section id="osc" title="Oscillator" />
      <Section id="filter" title="Filter" />
      <Section id="env" title="Envelope" />
      <Section id="wave" title="Draw and chop"><p class="hint">Edit the drawn wave and chop steps in the pattern editor.</p></Section>
      <Section id="voice" title="Voice" />
      <Section id="fx" title="Effects" />
      <Section id="perform" title="Performance"><div class="keys"><Keyboard /></div></Section>
    </div>
  {:else if editor.pattern}
    <section class="edit"><h2>Draw and chop</h2><WaveCycle pattern={editor.pattern} /></section>
    <section class="edit"><h2>Sequence</h2>{#key editor.slot}<Sequencer pattern={editor.pattern} />{/key}</section>
    <section class="edit"><h2>Pattern settings</h2><PatternSettings pattern={editor.pattern} /></section>
  {:else}
    <p class="edit">
      {editor.slot === null
        ? 'Open a backup folder, then choose a pattern to edit.'
        : 'This pattern isn’t loaded, because the S-1 can’t send patterns over MIDI. Open a backup folder, or start with a blank pattern.'}
    </p>
  {/if}
</main>
<ExportPanel />

<style>
  header,
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem 1.25rem;
  }
  header {
    padding: 0.75rem 1.1rem;
    background: var(--ink);
    color: var(--pale);
  }
  h1 {
    margin: 0;
    font-size: 1.5rem;
  }
  .status {
    flex: 1 1 auto;
    margin: 0;
  }
  .status::before {
    content: '';
    display: inline-block;
    width: 0.65rem;
    height: 0.65rem;
    margin-right: 0.5rem;
    border: 2px solid var(--pale);
    border-radius: 50%;
  }
  .connected::before {
    border-color: var(--ready);
    background: var(--ready);
  }
  .patterns {
    padding: 1rem 1.1rem;
    border-bottom: 2px solid var(--groove);
  }
  .toolbar {
    margin-bottom: 0.75rem;
  }
  .toolbar h2 {
    min-width: 11rem;
    margin: 0;
    font-size: 1.5rem;
  }
  .file {
    position: relative;
    padding: 0.4rem 0.8rem;
    border: 1px solid var(--ink);
    border-radius: 2px;
    background: var(--pale);
    cursor: pointer;
  }
  .file input {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .file:focus-within {
    outline: 3px solid var(--signal);
    outline-offset: 2px;
  }
  .problem {
    margin: 0 0 0.5rem;
    color: #8f1d0d;
    font-weight: 700;
  }
  .legend {
    max-width: 48rem;
    /* Two lines, so switching text does not move the controls below. */
    min-height: 2.8em;
    margin: 0.75rem 0 0;
    font-size: 0.875rem;
  }
  .legend span {
    font-weight: 700;
  }
  .live {
    color: #a3220f;
  }
  .backup {
    color: var(--petrol);
  }
  .views {
    margin: 0;
    padding: 0.75rem 1.1rem;
    border-bottom: 2px solid var(--groove);
  }
  .views [aria-pressed='true'] {
    background: var(--ink);
    color: var(--pale);
  }
  .edit {
    margin: 0;
    padding: 1rem 1.1rem 1.4rem;
    border-bottom: 2px solid var(--groove);
  }
  .edit h2 {
    margin: 0 0 0.75rem;
    font-size: 1.125rem;
  }
  .hint {
    max-width: 16rem;
    margin: 0 0 0.75rem;
  }
  .panel {
    display: flex;
    flex-wrap: wrap;
  }
  .keys {
    min-width: min(30rem, 80vw);
    margin-bottom: 1.1rem;
  }
</style>
