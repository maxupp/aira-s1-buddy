<script lang="ts">
  import { onMount } from 'svelte'
  import { editor } from './lib/editor.svelte'
  import type { LinkStatus } from './lib/midi/link.svelte'
  import { PARAMETERS } from './lib/s1/parameters'
  import DemoControls from './lib/ui/DemoControls.svelte'
  import DiscardDialog from './lib/ui/DiscardDialog.svelte'
  import ExportPanel from './lib/ui/ExportPanel.svelte'
  import PatternPads from './lib/ui/PatternPads.svelte'
  import PatternSettings from './lib/ui/PatternSettings.svelte'
  import Sequencer from './lib/ui/Sequencer.svelte'
  import Sidebar from './lib/ui/Sidebar.svelte'
  import SoundBank from './lib/ui/SoundBank.svelte'
  import SoundPanel from './lib/ui/SoundPanel.svelte'
  import WaveCycle from './lib/ui/WaveCycle.svelte'

  const STATUS_TEXT: Record<LinkStatus, string> = {
    idle: 'Waiting for permission to use MIDI.',
    unsupported: 'This browser has no MIDI support. Use Chrome or Edge.',
    denied: 'MIDI is blocked. Allow it in the browser’s site settings, then reload.',
    searching: 'No S-1 found. Connect it by USB and turn it on.',
    connected: 'S-1 connected',
  }
  const VIEW_KEY = 's1-buddy.view'
  const CHANNELS = Array.from({ length: 16 }, (_, i) => i + 1)

  const VIEWS = [
    { id: 'sound', label: 'Sound' },
    { id: 'bank', label: 'Sound bank' },
    { id: 'pattern', label: 'Pattern' },
  ] as const
  let view = $state((VIEWS.find(({ id }) => id === localStorage.getItem(VIEW_KEY)) ?? VIEWS[0]).id)
  /** Changes when the header wraps. */
  let headerHeight = $state(0)
  const connected = $derived(editor.link.status === 'connected')
  /** A few settings stay unknown even with a backup or the init sound, so those alone are not worth a hint. */
  const mostlyUnknown = $derived(PARAMETERS.filter(({ cc }) => editor.sound.values[cc]).length < PARAMETERS.length / 2)

  function show(next: typeof view) {
    view = next
    // The keys are not shown there, so held notes could not be let go.
    if (next === 'pattern') editor.releaseNotes()
    localStorage.setItem(VIEW_KEY, next)
  }

  onMount(() => {
    void editor.link.open()
    void editor.reopenBackup()
  })

  function shortcut(event: KeyboardEvent) {
    if (editor.leaving) return
    const target = event.target as HTMLElement
    if (event.key === ' ' && !target.matches('button, select, input:not([type=radio]), summary')) {
      event.preventDefault()
      if (connected && !event.repeat) editor.togglePlay()
      return
    }
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z' || target.matches('input')) return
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

<svelte:window onkeydown={shortcut} onbeforeunload={(event) => editor.hasUnsavedWork && event.preventDefault()} onpagehide={() => editor.releaseNotes()} />

<DiscardDialog />

<header bind:offsetHeight={headerHeight}>
  <h1>S-1 buddy</h1>
  <p class={['status', { connected }]} role="status">{STATUS_TEXT[editor.link.status]}</p>
  <div class="views" role="group" aria-label="View">
    {#each VIEWS as { id, label } (id)}
      <button type="button" aria-pressed={view === id} onclick={() => show(id)}>{label}</button>
    {/each}
  </div>
  <DemoControls />
  <div class="tools">
    <button type="button" disabled={!editor.canUndo} onclick={() => editor.undo()}>Undo</button>
    <button type="button" disabled={!editor.canRedo} onclick={() => editor.redo()}>Redo</button>
    <label class="button file">
      Open backup folder
      <input type="file" webkitdirectory multiple onchange={openFolder} />
    </label>
    <button type="button" popovertarget="channels">Channels</button>
    <button type="button" popovertarget="help">Help</button>
  </div>
</header>

<div id="channels" popover>
  <h2>MIDI channels</h2>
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
</div>

<div id="help" popover>
  <h2>Knobs</h2>
  <dl>
    <dt>Drag up or down</dt><dd>Change the value</dd>
    <dt>Shift and drag</dt><dd>Fine control</dd>
    <dt>Double-click</dt><dd>Reset to the init value, marked by the small tick</dd>
    <dt>Click, then scroll</dt><dd>Step through values</dd>
    <dt>Click, then type</dt><dd>Enter an exact value</dd>
  </dl>
  <p>Double-click the name of a switch to reset it. The dots on the envelope and filter curves can be dragged too. The curves show the shape, not exact times or levels.</p>
  <h2>Keyboard</h2>
  <dl>
    <dt>Space</dt><dd>Play or stop the S-1</dd>
    <dt>Hold and slide</dt><dd>Play across the on-screen keys</dd>
    <dt>A to K</dt><dd>Play notes in the Sound and Sound bank views</dd>
    <dt>Arrow keys</dt><dd>Step through the sounds shown after choosing one</dd>
    <dt>Hold keys</dt><dd>Keys keep sounding until pressed again</dd>
    <dt>Comma, period</dt><dd>Octave down or up</dd>
    <dt>⌘Z or Ctrl Z</dt><dd>Undo. Add Shift to redo</dd>
  </dl>
  <h2>Changing a sound</h2>
  <dl>
    <dt>Original, Edited</dt><dd>Switch between the sound you chose and your changes</dd>
    <dt>Mutate</dt><dd>Random changes. Each press starts again from the same sound, until you change or save it</dd>
  </dl>
  <h2>What the rings mean</h2>
  <dl>
    <dt>Filled</dt><dd>Matches the synth</dd>
    <dt>Thin, hollow dot</dt><dd>Read from a backup, may be out of date</dd>
    <dt>Dotted</dt><dd>Not known yet</dd>
  </dl>
  <p>S-1 buddy is free software under the GPL. <a href="https://github.com/maxupp/aira-s1-buddy">Source code on GitHub</a>. Not affiliated with Roland.</p>
</div>

<div class="layout" style:--header="{headerHeight}px">
  <Sidebar />
  <main>
    {#each editor.importProblems as problem (problem)}<p class="problem" role="alert">{problem}</p>{/each}
    {#if view === 'sound'}
      {#if connected && mostlyUnknown}
        <p class="hint">The S-1 can’t send its settings, so dotted controls are unknown. Move one to sync it, open a backup folder, or start from the init sound.</p>
      {/if}
      <SoundPanel />
    {:else if view === 'bank'}
      <SoundBank />
    {:else if editor.pattern}
      <section class="wave"><h2>Draw and chop</h2><WaveCycle pattern={editor.pattern} /></section>
      <section class="sequence"><h2>Sequence</h2>{#key editor.slot}<Sequencer pattern={editor.pattern} />{/key}</section>
      <section><h2>Pattern settings</h2><PatternSettings pattern={editor.pattern} /></section>
    {:else}
      <p class="empty">
        {editor.slot === null
          ? 'Open a backup folder, then choose a pattern below to edit it.'
          : 'This pattern isn’t loaded, because the S-1 can’t send patterns over MIDI. Open a backup folder, or choose Start blank.'}
      </p>
    {/if}
  </main>
</div>

<footer>
  <ExportPanel />
  <PatternPads />
</footer>

<style>
  header {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1.25rem;
    padding: 0.6rem 1rem;
    background: var(--ground);
  }
  h1 {
    font-size: 1.125rem;
    font-weight: 600;
  }
  .status {
    flex: 1 1 0;
    min-width: 11rem;
    color: var(--muted);
    font-size: 0.8125rem;
  }
  .status::before {
    content: '';
    display: inline-block;
    width: 0.5rem;
    height: 0.5rem;
    margin-right: 0.45rem;
    border: 1.5px solid var(--muted);
    border-radius: 50%;
  }
  .connected::before {
    border-color: var(--source);
    background: var(--source);
  }
  .views {
    display: flex;
    gap: 2px;
    padding: 2px;
    border-radius: 8px;
    background: var(--well);
  }
  .views button {
    padding-inline: 1.25rem;
  }
  .views button:not([aria-pressed='true']) {
    background: transparent;
    color: var(--muted);
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.4rem;
  }
  .tools > * {
    white-space: nowrap;
  }
  .file {
    position: relative;
    overflow: hidden;
  }
  .file input {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .file:focus-within {
    outline: 2px solid var(--text);
    outline-offset: 2px;
  }
  .layout {
    display: grid;
    grid-template-columns: 13rem minmax(0, 1fr);
    align-items: start;
    gap: 1rem;
    padding: 0.25rem 1rem 1rem;
  }
  .layout > :global(aside) {
    position: sticky;
    top: calc(var(--header) + 0.25rem);
  }
  main {
    display: grid;
    gap: 0.75rem;
    min-width: 0;
  }
  main section {
    min-width: 0;
    padding: 0.9rem 1.1rem 1.1rem;
    border-radius: 12px;
    background: var(--panel);
  }
  main h2 {
    margin-bottom: 0.75rem;
  }
  .wave,
  .sequence {
    --role: var(--source);
  }
  .problem {
    color: var(--alert);
    font-weight: 600;
  }
  .hint,
  .empty {
    color: var(--muted);
    font-size: 0.875rem;
  }
  .empty {
    padding: 4rem 1rem;
    text-align: center;
  }
  footer {
    position: sticky;
    bottom: 0;
    z-index: 2;
    display: grid;
    gap: 0.5rem;
    padding: 0.6rem 1rem;
    border-top: 1px solid var(--line);
    background: var(--ground);
  }
  [popover] label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 0.6rem;
    font-size: 0.875rem;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.3rem 1rem;
    margin: 0.5rem 0 1rem;
    font-size: 0.8125rem;
  }
  dt {
    font-weight: 600;
  }
  dd {
    margin: 0;
    color: var(--muted);
  }
  #help p {
    margin-bottom: 1rem;
    color: var(--muted);
    font-size: 0.8125rem;
  }
  #help a {
    color: var(--text);
  }
  @media (max-width: 62rem) {
    header {
      position: static;
    }
    .layout {
      grid-template-columns: minmax(0, 1fr);
    }
    .layout > :global(aside) {
      position: static;
    }
  }
</style>
