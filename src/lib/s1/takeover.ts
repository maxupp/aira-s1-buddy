/** Lets a knob on a MIDI controller move a control without making the sound jump. */
import { CC, CC_MAX, DELAY_SYNC_TIMES, findParameter, LFO_SYNC_RATES } from './parameters'
import type { Sound } from './sound'

/** Knobs skip values when turned quickly, and rarely stop exactly on one. */
const TOLERANCE = 2

function range(cc: number, sound: Sound): [low: number, high: number] {
  if (cc === CC.lfoRate && sound.values[CC.lfoSync]?.value) return [0, LFO_SYNC_RATES.length - 1]
  if (cc === CC.delayTime && sound.delaySynced) return [0, DELAY_SYNC_TIMES.length - 1]
  return findParameter(cc)?.ccRange ?? [0, CC_MAX]
}

/** What a knob position means for a control, so that the whole turn covers the whole range. */
export function controlValue(cc: number, input: number, sound: Sound): number {
  const parameter = findParameter(cc)
  if (parameter?.options) return Math.floor((input * parameter.options.length) / (CC_MAX + 1))
  if (parameter?.kind === 'switch') return input > CC_MAX / 2 ? CC_MAX : 0
  const [low, high] = range(cc, sound)
  return low + Math.round((input / CC_MAX) * (high - low))
}

/** Whether a knob that moved has reached the control's present value. `from` is where it was, if known. */
export const takesOver = (from: number | undefined, to: number, current: number) =>
  current >= Math.min(from ?? to, to) - TOLERANCE && current <= Math.max(from ?? to, to) + TOLERANCE
