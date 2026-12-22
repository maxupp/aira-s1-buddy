/** The S-1's init sound, used to reset controls and to bring the synth to a known state without a backup. */
import { blankPatternText } from '../prm/blank'
import { PrmDocument } from '../prm/document'
import { BYTE, CC, CC_CENTRE, CC_MAX, fileToCc, LFO_SYNC_RATES, PARAMETERS, patternToCcs } from './parameters'
import type { Sound } from './sound'

const INIT = PrmDocument.parse(blankPatternText())
/** Controls that the init pattern does not store. */
const NEUTRAL: readonly [cc: number, value: number][] = [
  [CC.modWheel, 0],
  [CC.expression, CC_MAX],
  [CC.hold, 0],
  [CC.pan, CC_CENTRE],
  [CC.transpose, CC_CENTRE],
]
const INIT_VALUES = new Map([...NEUTRAL, ...patternToCcs(INIT)])
const FREE_DELAY_TIME = fileToCc(INIT.getInt('DELAY_TIME'), BYTE)
const SYNCED_LFO_RATE = LFO_SYNC_RATES.indexOf('1/4')

/** Where a control goes when it is reset. Synced times are list positions, so they have their own defaults. */
export function initValue(cc: number, sound: Sound): number {
  if (cc === CC.lfoRate && sound.values[CC.lfoSync]?.value) return SYNCED_LFO_RATE
  if (cc === CC.delayTime && !sound.delaySynced) return FREE_DELAY_TIME
  return INIT_VALUES.get(cc) ?? 0
}

/**
 * Every pattern setting of the init sound. Delay time is left out when `delaySynced` is not known,
 * because MIDI can neither read nor set delay sync and the value means something else in each mode.
 */
export function initSound(delaySynced: boolean | undefined): [cc: number, value: number][] {
  const target: Sound = { values: {}, delaySynced: delaySynced ?? false }
  return PARAMETERS.filter(({ cc, key }) => key && !(cc === CC.delayTime && delaySynced === undefined)).map(({ cc }) => [
    cc,
    initValue(cc, target),
  ])
}
