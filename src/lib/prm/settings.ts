/** Pattern settings that have no MIDI CC, so they only reach the S-1 through a restore. */
import { DELAY_SYNC_TIMES } from '../s1/parameters'

export interface Setting {
  key: string
  label: string
  /** Limits of the stored whole number. */
  min: number
  max: number
  options?: readonly string[]
  /** Stored value divided by this is what people see. */
  divisor?: number
  unit?: string
}

export interface SettingGroup {
  title: string
  settings: Setting[]
}

const LOW_CUTS = ['Flat', '20', '25', '31.5', '40', '50', '63', '80', '100', '125', '160', '200', '250', '315', '400', '500', '630', '800']
const HIGH_CUTS = ['630', '800', '1k', '1.25k', '1.6k', '2k', '2.5k', '3.15k', '4k', '5k', '6.3k', '8k', '10k', '12.5k', 'Flat']
const TILT_TARGETS = ['Off', 'Modulation', 'Cutoff', 'Resonance', 'Pitch bend', 'Pan', 'Expression', 'Delay level', 'Reverb level']

const list = (key: string, label: string, options: readonly string[]): Setting => ({ key, label, options, min: 0, max: options.length - 1 })
const number = (key: string, label: string, min: number, max: number, extra: Partial<Setting> = {}): Setting => ({ key, label, min, max, ...extra })

export const SETTING_GROUPS: readonly SettingGroup[] = [
  {
    title: 'Pattern',
    settings: [
      number('LENG', 'Last step', 1, 64),
      number('TEMPO', 'Tempo', 4000, 30000, { divisor: 100, unit: 'bpm' }),
      list('SCALE', 'Step length', ['1/8', '1/16', '1/32', '1/8T', '1/16T', '1/32T']),
      number('SHUFFLE', 'Shuffle', -90, 90),
      number('TRANSPOSE', 'Transpose', -60, 60, { unit: 'semitones' }),
      number('LEVEL', 'Volume', 0, 127),
    ],
  },
  {
    title: 'Arpeggio',
    settings: [
      list('ARP_TYPE', 'Type', ['Up', 'Down', 'Up and down', 'Up, 2 octaves', 'Down, 2 octaves', 'Up and down, 2 octaves', 'Random', 'Random, 2 octaves']),
      list('ARP_RATE', 'Rate', ['1/4', '1/8', '1/16', '1/32', '1/8T', '1/16T', '1/32T']),
    ],
  },
  {
    title: 'Riser',
    settings: [
      list('RISER_MODE', 'Mode', ['Off', 'Sync', 'Quiver', 'Quiver pan']),
      number('RISER_LEVEL', 'Level', 0, 100),
      number('RISER_RESO', 'Resonance', 0, 100),
      number('RISER_SHAPE', 'Shape, saw to square', 0, 100),
    ],
  },
  {
    title: 'D-Motion',
    settings: [list('DM_ASSIGN_X', 'X tilt controls', TILT_TARGETS), list('DM_ASSIGN_Y', 'Y tilt controls', TILT_TARGETS)],
  },
  {
    title: 'Delay',
    settings: [
      list('TEMPO_SYNC', 'Tempo sync', ['Off', 'On']),
      list('DELAY_TEMPO', 'Time when synced', DELAY_SYNC_TIMES),
      number('DELAY_FEEDBACK', 'Feedback', 0, 255),
      list('DELAY_LOW_CUT', 'Low cut (Hz)', LOW_CUTS),
      list('DELAY_HIGH_CUT', 'High cut (Hz)', HIGH_CUTS),
    ],
  },
  {
    title: 'Reverb',
    settings: [
      list('REVERB_TYPE', 'Type', ['Ambience', 'Room', 'Hall 1', 'Hall 2', 'Plate', 'Spring', 'Modulate']),
      number('REVERB_PRE_DELAY', 'Pre-delay', 0, 100, { unit: 'ms' }),
      number('REVERB_DENSITY', 'Density', 0, 10),
      list('REVERB_LOW_CUT', 'Low cut (Hz)', LOW_CUTS),
      list('REVERB_HIGH_CUT', 'High cut (Hz)', HIGH_CUTS),
    ],
  },
]

/** Turns typed text into a stored value within the limits, or null if it is not a number. */
export function parseSetting({ min, max, divisor = 1 }: Setting, text: string): number | null {
  const value = Number(text)
  if (text.trim() === '' || !Number.isFinite(value)) return null
  return Math.min(max, Math.max(min, Math.round(value * divisor)))
}
