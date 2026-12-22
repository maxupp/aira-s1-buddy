/** Original recreations of familiar sounds, set up from what the S-1's values were measured to do. */
import { AMBIENT } from './bank/ambient'
import { BASS } from './bank/bass'
import { DRUMS } from './bank/drums'
import { EFFECTS } from './bank/effects'
import { IMITATIONS } from './bank/imitations'
import { KEYS } from './bank/keys'
import { LEADS } from './bank/leads'
import { MOVING } from './bank/moving'
import { PADS } from './bank/pads'
import type { Category, Preset } from './preset'

export const CATEGORIES: readonly { id: Category; label: string }[] = [
  { id: 'bass', label: 'Bass' },
  { id: 'lead', label: 'Leads' },
  { id: 'pad', label: 'Pads' },
  { id: 'keys', label: 'Plucks and keys' },
  { id: 'ambient', label: 'Ambient' },
  { id: 'drums', label: 'Drums' },
  { id: 'moving', label: 'Self-playing' },
  { id: 'effects', label: 'Effects' },
  { id: 'imitations', label: 'Imitations' },
]

export const SOUNDBANK: readonly Preset[] = [...BASS, ...LEADS, ...PADS, ...KEYS, ...AMBIENT, ...DRUMS, ...MOVING, ...EFFECTS, ...IMITATIONS]
