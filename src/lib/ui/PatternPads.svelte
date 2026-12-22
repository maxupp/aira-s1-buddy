<script lang="ts">
  import { editor } from '../editor.svelte'
  import { BANKS, PATTERNS_PER_BANK, slotName } from '../prm/slots'

  const banks = Array.from({ length: BANKS }, (_, bank) =>
    Array.from({ length: PATTERNS_PER_BANK }, (_, i) => bank * PATTERNS_PER_BANK + i),
  )
  const connected = $derived(editor.link.status === 'connected')
  const changed = $derived(new Set(editor.changed.map(([slot]) => slot)))
</script>

<div class="pads" role="group" aria-label="Patterns">
  {#each banks as slots, bank (bank)}
    <div class="bank">
      {#each slots as slot (slot)}
        <button
          type="button"
          aria-pressed={editor.slot === slot}
          class={{ stored: editor.patterns.has(slot), changed: changed.has(slot) }}
          disabled={!connected && !editor.patterns.has(slot)}
          onclick={() => editor.selectSlot(slot)}>{slotName(slot)}</button
        >
      {/each}
    </div>
  {/each}
</div>

<style>
  .pads {
    display: grid;
    gap: 4px;
  }
  .bank {
    display: grid;
    grid-template-columns: repeat(16, minmax(2.6rem, 1fr));
    gap: 4px;
  }
  button {
    padding: 0.35rem 0;
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
  }
  .stored {
    box-shadow: inset 0 -3px 0 var(--petrol);
  }
  .changed {
    box-shadow: inset 0 -6px 0 var(--signal);
  }
  button[aria-pressed='true'] {
    background: var(--ink);
    color: var(--pale);
    box-shadow: inset 0 3px 0 var(--lamp);
  }
  @media (max-width: 52rem) {
    .bank {
      grid-template-columns: repeat(8, 1fr);
    }
  }
</style>
