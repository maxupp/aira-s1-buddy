<script lang="ts">
  import type { KnownValue } from '../s1/sound'

  interface Props {
    label: string
    options: readonly string[]
    /** Drawn instead of the option names: one path per option in a 20 by 12 box. */
    glyphs?: readonly string[]
    known: KnownValue | undefined
    disabled: boolean
    onchange: (index: number) => void
    onreset: () => void
  }
  let { label, options, glyphs, known, disabled, onchange, onreset }: Props = $props()
</script>

<fieldset {disabled} class={{ file: known?.source === 'backup', glyphs }}>
  <legend ondblclick={() => !disabled && onreset()}>{label}</legend>
  <div>
    {#each options as option, i (option)}
      <button
        type="button"
        aria-pressed={known?.value === i}
        aria-label={glyphs ? option : undefined}
        title={glyphs ? option : undefined}
        onclick={() => onchange(i)}
      >
        {#if glyphs}<svg viewBox="0 0 20 12" aria-hidden="true"><path d={glyphs[i]} /></svg>{:else}{option}{/if}
      </button>
    {/each}
  </div>
</fieldset>

<style>
  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    padding: 0 0 0.25rem;
    color: var(--muted);
    font-size: 0.75rem;
    user-select: none;
  }
  div {
    display: inline-flex;
    gap: 2px;
    padding: 2px;
    border-radius: 7px;
    background: var(--well);
  }
  .glyphs div {
    display: inline-grid;
    grid-template-columns: repeat(3, auto);
  }
  button {
    padding: 0.2rem 0.5rem;
    border-radius: 5px;
    background: transparent;
    color: var(--muted);
    font-size: 0.75rem;
    white-space: nowrap;
  }
  button:hover:enabled {
    color: var(--text);
  }
  button[aria-pressed='true'],
  button[aria-pressed='true']:hover:enabled {
    border-color: var(--role);
    background: var(--role);
    color: var(--well);
  }
  .file button[aria-pressed='true'],
  .file button[aria-pressed='true']:hover:enabled {
    background: transparent;
    color: var(--role);
  }
  svg {
    display: block;
    width: 1.4rem;
    height: 0.85rem;
  }
  path {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
</style>
