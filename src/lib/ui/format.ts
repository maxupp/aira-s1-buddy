import { CC, DELAY_SYNC_TIMES, findParameter, LFO_SYNC_RATES, type Parameter, type SectionId } from '../s1/parameters'
import type { Sound } from '../s1/sound'

export const SECTION_NAMES: Record<SectionId, string> = {
  lfo: 'LFO', osc: 'Oscillator', wave: 'Draw and chop', filter: 'Filter', env: 'Envelope', voice: 'Voice', fx: 'Effects', perform: 'Performance',
}

/** Names a control on its own, away from its section. */
export function controlName(cc: number): string {
  const parameter = findParameter(cc)
  return parameter ? `${SECTION_NAMES[parameter.section]}, ${parameter.label.toLowerCase()}` : `CC ${cc}`
}

/** Synced times are picked from a list, so their control steps through its entries. */
export function syncLabels(cc: number, sound: Sound): readonly string[] | undefined {
  if (cc === CC.lfoRate && sound.values[CC.lfoSync]?.value) return LFO_SYNC_RATES
  if (cc === CC.delayTime && sound.delaySynced) return DELAY_SYNC_TIMES
  return undefined
}

/** How a control's value reads on screen. */
export function formatFor({ cc, kind, options, format }: Parameter, sound: Sound): (value: number) => string {
  const list = syncLabels(cc, sound) ?? options
  if (list) return (value) => list[Math.min(value, list.length - 1)]
  if (kind === 'switch') return (value) => (value > 0 ? 'On' : 'Off')
  return format ?? String
}
