/** What the editor knows about the S-1's current sound. MIDI cannot ask the S-1 for its settings. */
import type { PrmDocument } from '../prm/document'
import { findParameter, isDelaySynced, patternToCcs, PARAMETERS } from './parameters'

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
