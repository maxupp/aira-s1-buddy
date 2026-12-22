/** What the editor knows about the S-1's current sound. MIDI cannot ask the S-1 for its settings. */
import type { PrmDocument } from '../prm/document'
import { CC, ccToFile, fileToCc, findParameter, isDelaySynced, patternToCcs, PARAMETERS } from './parameters'

export interface KnownValue {
  value: number
  /** 'live' was sent to or received from the synth; 'backup' comes from a file and may be out of date. */
  source: 'live' | 'backup'
}

export interface Sound {
  values: Record<number, KnownValue | undefined>
  delaySynced: boolean
}

export const unknownSound = (): Sound => ({ values: {}, delaySynced: false })

export function soundFromPattern(doc: PrmDocument): Sound {
  const values: Sound['values'] = {}
  for (const [cc, value] of patternToCcs(doc)) values[cc] = { value, source: 'backup' }
  return { values, delaySynced: isDelaySynced(doc) }
}

/** Fills in what the synth has not confirmed yet from a pattern. */
export function withBackup(sound: Sound, doc: PrmDocument): Sound {
  const live = Object.entries(sound.values).filter(([, known]) => known?.source === 'live')
  const backup = soundFromPattern(doc)
  return { ...backup, values: { ...backup.values, ...Object.fromEntries(live) } }
}

/** Applies a CC that was sent or received. Returns false for CCs the editor does not know. */
export function applyLive(sound: Sound, cc: number, value: number): boolean {
  if (!findParameter(cc)) return false
  sound.values[cc] = { value, source: 'live' }
  return true
}

/** Known pattern settings, for sending. Performance controls stay with the player's hands. */
export function patternValues(sound: Sound): [cc: number, value: number][] {
  return PARAMETERS.flatMap(({ cc, key }): [number, number][] => {
    const known = sound.values[cc]
    return key && known ? [[cc, known.value]] : []
  })
}

/** Copies settings confirmed by the synth into a pattern. Returns how many values changed. */
export function storeLiveSound(sound: Sound, doc: PrmDocument): number {
  let changed = 0
  const store = (key: string, value: number) => {
    if (doc.getInt(key) === value) return
    doc.setInt(key, value)
    changed++
  }
  const lfoSynced = (sound.values[CC.lfoSync]?.value ?? doc.getInt('LFO_SYNC')) > 0
  for (const { cc, key, range } of PARAMETERS) {
    const known = sound.values[cc]
    if (!key || !doc.has(key) || known?.source !== 'live') continue
    if (cc === CC.lfoRate && lfoSynced) store(key, known.value + 1)
    else if (cc === CC.delayTime && sound.delaySynced) store('DELAY_TEMPO', known.value)
    else if (!range) store(key, known.value)
    // The file is finer than MIDI, so keep its value when both mean the same CC.
    else if (fileToCc(doc.getInt(key), range) !== known.value) store(key, ccToFile(known.value, range))
  }
  return changed
}
