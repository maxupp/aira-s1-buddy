<script lang="ts">
  import { editor } from '../editor.svelte'
  import { initValue } from '../s1/init'
  import { CC, CC_MAX, findParameter } from '../s1/parameters'
  import Choice from './Choice.svelte'
  import { formatFor, syncLabels } from './format'
  import Knob from './Knob.svelte'

  interface Props {
    cc: number
    small?: boolean
    /** Has no effect with the current settings, but can still be prepared. */
    idle?: boolean
  }
  let { cc, small = false, idle = false }: Props = $props()

  const LFO_WAVES = [
    'M1 10L10 2V10L19 2V10',
    'M1 2L10 10V2L19 10V2',
    'M1 10L6 2L14 10L19 2',
    'M1 10V2H7V10H13V2H19V10',
    'M1 7H5V3H9V10H13V5H17V8H19',
    'M1 6L3 2L5 9L7 4L9 11L11 3L13 8L15 1L17 10L19 5',
  ]

  const parameter = $derived(findParameter(cc)!)
  const known = $derived(editor.sound.values[cc])
  const disabled = $derived(editor.link.status !== 'connected')
  const list = $derived(syncLabels(cc, editor.sound))
  const reset = () => editor.resetValues([cc])
</script>

<div class={{ idle }}>
  {#if parameter.kind === 'fader'}
    <Knob
      label={parameter.label}
      min={parameter.ccRange?.[0]}
      max={list ? list.length - 1 : parameter.ccRange?.[1]}
      {known}
      initial={initValue(cc, editor.sound)}
      bipolar={parameter.bipolar}
      {small}
      format={formatFor(parameter, editor.sound)}
      {disabled}
      onchange={(value, gesture) => editor.setValue(cc, value, gesture)}
      onreset={reset}
    />
  {:else if parameter.kind === 'switch'}
    <Choice
      label={parameter.label}
      options={['Off', 'On']}
      known={known && { ...known, value: known.value > 0 ? 1 : 0 }}
      {disabled}
      onchange={(index) => editor.setValue(cc, index * CC_MAX)}
      onreset={reset}
    />
  {:else}
    <Choice
      label={parameter.label}
      options={parameter.options ?? []}
      glyphs={cc === CC.lfoWave ? LFO_WAVES : undefined}
      {known}
      {disabled}
      onchange={(index) => editor.setValue(cc, index)}
      onreset={reset}
    />
  {/if}
</div>

<style>
  .idle {
    opacity: 0.5;
  }
  .idle:hover,
  .idle:focus-within {
    opacity: 1;
  }
</style>
