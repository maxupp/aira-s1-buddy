<script lang="ts">
  import { editor } from '../editor.svelte'
  import { slotName } from '../prm/slots'

  type DirectoryPicker = (options: { id: string; mode: 'readwrite' }) => Promise<FileSystemDirectoryHandle>
  const pickFolder = (window as { showDirectoryPicker?: DirectoryPicker }).showDirectoryPicker

  let written = $state(0)
  let problem = $state('')
  const names = $derived(editor.changed.map(([slot]) => slotName(slot)).join(', '))

  async function save() {
    if (!pickFolder) return
    problem = ''
    try {
      written = await editor.exportChanged(await pickFolder.call(window, { id: 's1-restore', mode: 'readwrite' }))
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      problem = `The patterns were not all saved. ${error instanceof Error ? error.message : error}`
    }
  }
  function restored() {
    editor.confirmRestored()
    written = 0
  }
</script>

{#if editor.changed.length || problem}
  <section aria-labelledby="export-title">
    <h2 id="export-title">Changed: {names}</h2>
    {#if written}
      <p>Saved {written} {written === 1 ? 'pattern' : 'patterns'}. If you saved to the S-1’s drive:</p>
      <ol>
        <li>Eject the drive on your computer.</li>
        <li>Press HOLD on the S-1 and wait for “dOnE”.</li>
        <li>Turn the S-1 off, then on again.</li>
      </ol>
      <button type="button" onclick={restored}>The S-1 shows dOnE</button>
    {:else}
      <p>
        To load these into the S-1, turn it on while holding PLAY, wait for its drive to appear, then save into the drive’s RESTORE
        folder. Restoring replaces these patterns on the synth and leaves the others alone.
      </p>
    {/if}
    {#if pickFolder}
      <button type="button" disabled={!editor.changed.length} onclick={save}>{written ? 'Save again' : 'Save changed patterns'}</button>
    {:else}
      <p>Saving needs Chrome or Edge.</p>
    {/if}
    {#if problem}<p role="alert">{problem}</p>{/if}
  </section>
{/if}

<style>
  section {
    /* Docked, so the first edit does not push the page away under the pointer. */
    position: sticky;
    bottom: 0;
    z-index: 2;
    max-height: 50vh;
    overflow-y: auto;
    padding: 0.7rem 1.1rem;
    border-top: 6px solid var(--signal);
    background: var(--pale);
  }
  h2 {
    margin: 0 0 0.4rem;
    font-size: 1.125rem;
  }
  p,
  ol {
    max-width: 44rem;
    margin: 0 0 0.6rem;
  }
</style>
