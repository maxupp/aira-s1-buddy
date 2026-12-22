<script lang="ts">
  import { untrack } from 'svelte'
  import { editor } from '../editor.svelte'
  import { BANKS, PATTERNS_PER_BANK, slotName } from '../prm/slots'

  const bankOf = (slot: number) => Math.floor(slot / PATTERNS_PER_BANK)
  let bank = $state(untrack(() => bankOf(editor.slot ?? 0)))
  const slots = $derived(Array.from({ length: PATTERNS_PER_BANK }, (_, i) => bank * PATTERNS_PER_BANK + i))
  const connected = $derived(editor.link.status === 'connected')
  const changed = $derived(new Set(editor.changed.map(([slot]) => slot)))
  const changedBanks = $derived(new Set([...changed].map(bankOf)))

  // Follow the pattern wherever it was chosen, including on the synth.
  $effect(() => {
    if (editor.slot !== null) bank = bankOf(editor.slot)
  })
</script>

<div class="patterns">
  <div class="banks" role="group" aria-label="Bank">
    {#each { length: BANKS }, i (i)}
      <button type="button" class={{ changed: changedBanks.has(i) }} aria-label="Bank {i + 1}" aria-pressed={bank === i} onclick={() => (bank = i)}>{i + 1}</button>
    {/each}
  </div>
  <div class="pads" role="group" aria-label="Patterns in bank {bank + 1}">
    {#each slots as slot, i (slot)}
      <button
        type="button"
        aria-pressed={editor.slot === slot}
        aria-label="Pattern {slotName(slot)}{changed.has(slot) ? ', changed' : ''}"
        class={{ loaded: editor.patterns.has(slot), changed: changed.has(slot) }}
        disabled={!connected && !editor.patterns.has(slot)}
        onclick={() => editor.selectSlot(slot)}>{i + 1}</button
      >
    {/each}
  </div>
</div>

<style>
  .patterns {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 1.25rem;
  }
  .banks,
  .pads {
    display: grid;
    grid-auto-flow: column;
    gap: 4px;
  }
  .pads {
    grid-template-columns: repeat(16, minmax(0, 1fr));
    grid-auto-flow: row;
  }
  button {
    position: relative;
    padding: 0.45rem 0;
    background: var(--panel);
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  .banks button {
    width: 2.25rem;
  }
  .loaded {
    background: var(--raised);
    color: var(--text);
  }
  button[aria-pressed='true'] {
    background: var(--text);
    color: var(--well);
  }
  .changed::after {
    content: '';
    position: absolute;
    top: 4px;
    right: 4px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--filter);
    box-shadow: 0 0 0 1px var(--well);
  }
  @media (max-width: 62rem) {
    .patterns {
      grid-template-columns: minmax(0, 1fr);
      gap: 4px;
    }
    .banks {
      justify-content: start;
    }
    .pads {
      grid-template-columns: repeat(8, minmax(0, 1fr));
    }
  }
</style>
