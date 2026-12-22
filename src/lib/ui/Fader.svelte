<script lang="ts">
  import type { KnownValue } from '../s1/sound'

  interface Props {
    label: string
    min?: number
    max?: number
    known: KnownValue | undefined
    format: (value: number) => string
    disabled: boolean
    onchange: (value: number) => void
  }
  let { label, min = 0, max = 127, known, format, disabled, onchange }: Props = $props()

  const position = $derived(known?.value ?? Math.round((min + max) / 2))
  const text = $derived(known ? format(known.value) : '–')
</script>

<label class={['fader', { unknown: !known, backup: known?.source === 'backup' }]}>
  <output>{text}</output>
  <input
    type="range"
    {min}
    {max}
    value={position}
    {disabled}
    aria-valuetext={known ? text : 'Not known yet'}
    oninput={(event) => onchange(event.currentTarget.valueAsNumber)}
  />
  <span>{label}</span>
</label>

<style>
  .fader {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 0.35rem;
    width: 3.6rem;
    font-size: 0.8125rem;
    line-height: 1.15;
    text-align: center;
  }
  output {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .backup output {
    color: var(--petrol);
  }
  input {
    appearance: none;
    writing-mode: vertical-lr;
    direction: rtl;
    width: 1.75rem;
    height: 7rem;
    margin: 0;
    background: linear-gradient(var(--ink), var(--ink)) center / 4px 100% no-repeat;
    cursor: grab;
    touch-action: none;
  }
  input:active {
    cursor: grabbing;
  }
  input:disabled {
    cursor: not-allowed;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    box-sizing: border-box;
    width: 1.75rem;
    height: 0.9rem;
    border: 2px solid var(--ink);
    border-radius: 2px;
    background: linear-gradient(var(--lamp), var(--lamp)) center / 100% 2px no-repeat var(--pale);
  }
  input::-moz-range-thumb {
    box-sizing: border-box;
    width: 1.75rem;
    height: 0.9rem;
    border: 2px solid var(--ink);
    border-radius: 2px;
    background: linear-gradient(var(--lamp), var(--lamp)) center / 100% 2px no-repeat var(--pale);
  }
  .backup input::-webkit-slider-thumb {
    background: var(--petrol);
  }
  .backup input::-moz-range-thumb {
    background: var(--petrol);
  }
  .unknown input::-webkit-slider-thumb {
    border-style: dashed;
    background: var(--plate);
  }
  .unknown input::-moz-range-thumb {
    border-style: dashed;
    background: var(--plate);
  }
</style>
