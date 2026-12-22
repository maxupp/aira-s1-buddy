<script lang="ts">
  import { editor } from '../editor.svelte'
  import { CC, CC_MAX, DELAY_SYNC_TIMES, LFO_SYNC_RATES, type Parameter } from '../s1/parameters'
  import Choice from './Choice.svelte'
  import Fader from './Fader.svelte'

  let { parameter }: { parameter: Parameter } = $props()

  const known = $derived(editor.sound.values[parameter.cc])
  const disabled = $derived(editor.link.status !== 'connected')
  /** Synced times are picked from a list, so the fader steps through its entries. */
  const syncLabels = $derived.by(() => {
    if (parameter.cc === CC.lfoRate && editor.sound.values[CC.lfoSync]?.value) return LFO_SYNC_RATES
    if (parameter.cc === CC.delayTime && editor.sound.delaySynced) return DELAY_SYNC_TIMES
    return undefined
  })
  const send = (value: number) => editor.setValue(parameter.cc, value)
  const format = (value: number) =>
    syncLabels ? syncLabels[Math.min(value, syncLabels.length - 1)] : (parameter.format?.(value) ?? String(value))
</script>

{#if parameter.kind === 'fader'}
  <Fader
    label={parameter.label}
    min={parameter.ccRange?.[0]}
    max={syncLabels ? syncLabels.length - 1 : parameter.ccRange?.[1]}
    {known}
    {format}
    {disabled}
    onchange={send}
  />
{:else if parameter.kind === 'switch'}
  <Choice
    label={parameter.label}
    options={['Off', 'On']}
    known={known && { ...known, value: known.value > 0 ? 1 : 0 }}
    {disabled}
    onchange={(index) => send(index * CC_MAX)}
  />
{:else}
  <Choice label={parameter.label} options={parameter.options ?? []} {known} {disabled} onchange={send} />
{/if}
