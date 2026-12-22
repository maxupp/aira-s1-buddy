<script lang="ts">
  import { editor } from '../editor.svelte'

  let dialog: HTMLDialogElement

  /** The browser reports closing late, when the next question may already be open. */
  function closed() {
    if (!dialog.open) editor.stay()
  }

  $effect(() => {
    if (editor.leaving) dialog.showModal()
    else dialog.close()
  })
</script>

<dialog bind:this={dialog} aria-labelledby="discard-title" onclose={closed}>
  <h2 id="discard-title">Discard your changes to {editor.preset?.name ?? 'this sound'}?</h2>
  <div>
    <button type="button" onclick={() => editor.stay()}>Cancel</button>
    <button type="button" class="discard" onclick={() => editor.discardAndLeave()}>Discard</button>
  </div>
</dialog>

<style>
  dialog {
    max-width: min(24rem, calc(100vw - 2rem));
    padding: 1.1rem 1.25rem;
    border: 1px solid var(--track);
    border-radius: 10px;
    background: var(--panel);
    color: var(--text);
    box-shadow: 0 1rem 3rem #0008;
  }
  dialog::backdrop {
    background: #0006;
  }
  div {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 1rem;
  }
  .discard {
    background: var(--alert);
    color: var(--well);
  }
</style>
