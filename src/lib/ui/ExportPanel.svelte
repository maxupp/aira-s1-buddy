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
    <div class="bar">
      <h2 id="export-title">Changed: {names}</h2>
      {#if pickFolder}
        <button type="button" disabled={!editor.changed.length} onclick={save}>{written ? 'Save again' : 'Save changed patterns'}</button>
      {:else}
        <span>Saving needs Chrome or Edge.</span>
      {/if}
      {#if written}<button type="button" onclick={restored}>The S-1 shows dOnE</button>{/if}
    </div>
    {#if written}
      <p>Saved {written} {written === 1 ? 'pattern' : 'patterns'}. If you saved to the S-1’s drive:</p>
      <ol>
        <li>Eject the drive on your computer.</li>
        <li>Press HOLD on the S-1 and wait for “dOnE”.</li>
        <li>Turn the S-1 off, then on again.</li>
      </ol>
    {:else}
      <details>
        <summary>How to load these into the S-1</summary>
        <p>
          Turn the S-1 on while holding PLAY, wait for its drive to appear, then save into the drive’s RESTORE folder. Restoring
          replaces these patterns on the synth and leaves the others alone.
        </p>
      </details>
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
    padding: 0.4rem 1.1rem;
    border-top: 6px solid var(--signal);
    background: var(--pale);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 1rem;
  }
  summary {
    font-size: 0.875rem;
    cursor: pointer;
  }
  h2 {
    margin: 0;
    font-size: 1.125rem;
  }
  p,
  ol {
    max-width: 44rem;
    margin: 0.4rem 0;
  }
</style>
