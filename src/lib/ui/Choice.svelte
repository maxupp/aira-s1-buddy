<script lang="ts">
  import type { KnownValue } from '../s1/sound'

  interface Props {
    label: string
    options: readonly string[]
    known: KnownValue | undefined
    disabled: boolean
    onchange: (index: number) => void
  }
  let { label, options, known, disabled, onchange }: Props = $props()
</script>

<fieldset {disabled} class={{ backup: known?.source === 'backup' }}>
  <legend>{label}</legend>
  <div>
    {#each options as option, i (option)}
      <button type="button" aria-pressed={known?.value === i} onclick={() => onchange(i)}>{option}</button>
    {/each}
  </div>
</fieldset>

<style>
  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
  }
  legend {
    padding: 0 0 0.25rem;
    font-size: 0.8125rem;
  }
  div {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
  }
  button {
    padding: 0.25rem 0.5rem;
    font-size: 0.8125rem;
  }
  button[aria-pressed='true'] {
    background: var(--ink);
    color: var(--pale);
    box-shadow: inset 0 3px 0 var(--lamp);
  }
  .backup button[aria-pressed='true'] {
    background: var(--petrol);
    box-shadow: none;
  }
</style>
