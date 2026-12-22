<script lang="ts">
  import { onMount } from 'svelte'
  import { editor } from './lib/editor.svelte'
  import type { LinkStatus } from './lib/midi/link.svelte'
  import { slotName } from './lib/prm/slots'
  import Keyboard from './lib/ui/Keyboard.svelte'
  import PatternPads from './lib/ui/PatternPads.svelte'
  import Section from './lib/ui/Section.svelte'
  import WaveCycle from './lib/ui/WaveCycle.svelte'

  const STATUS_TEXT: Record<LinkStatus, string> = {
    idle: 'Waiting for permission to use MIDI.',
    unsupported: 'This browser has no MIDI support. Use Chrome or Edge.',
    denied: 'MIDI is blocked. Allow it in the browser’s site settings, then reload.',
    searching: 'No S-1 found. Connect it by USB and turn it on.',
    connected: 'S-1 connected',
  }
  const CHANNELS = Array.from({ length: 16 }, (_, i) => i + 1)

  const connected = $derived(editor.link.status === 'connected')

  onMount(() => void editor.link.open())

  async function openFolder(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget
    await editor.openBackup([...(input.files ?? [])])
    input.value = ''
  }
</script>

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
      <button type="button" disabled={!connected} onclick={() => editor.togglePlay()}>{editor.playing ? 'Stop' : 'Play'}</button>
      <button type="button" disabled={!editor.canSendSound} onclick={() => editor.sendSound()}>Send sound to S-1</button>
      <label class="file">
        Open backup folder
        <input type="file" webkitdirectory multiple onchange={openFolder} />
      </label>
      {#if editor.patterns.size}<span>{editor.patterns.size} patterns loaded</span>{/if}
    </div>
    {#each editor.importProblems as problem (problem)}<p class="problem" role="alert">{problem}</p>{/each}
    <PatternPads />
    <p class="legend">
      <span class="live">Red</span> settings match the synth. <span class="backup">Blue-green</span> ones come from the backup and
      may be out of date. A dash means not known yet: move that control on either side to sync it.
    </p>
  </div>

  <div class="panel">
    <Section id="lfo" title="LFO" />
    <Section id="osc" title="Oscillator" />
    <Section id="filter" title="Filter" />
    <Section id="env" title="Envelope" />
    <Section id="wave" title="Draw and chop"><WaveCycle pattern={editor.pattern} /></Section>
    <Section id="voice" title="Voice" />
    <Section id="fx" title="Effects" />
    <Section id="perform" title="Performance"><div class="keys"><Keyboard /></div></Section>
  </div>
</main>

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
    border: 2px solid var(--lamp);
    border-radius: 50%;
  }
  .connected::before {
    background: var(--lamp);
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
  .panel {
    display: flex;
    flex-wrap: wrap;
  }
  .keys {
    min-width: min(30rem, 80vw);
    margin-bottom: 1.1rem;
  }
</style>
