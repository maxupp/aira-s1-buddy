/** Builds a small synthetic pattern in the S-1's layout, so tests need no Roland files. */
import { MOTION_TICKS, STEP_COUNT } from './pattern'

const EMPTY_NOTES = [1, 2, 3, 4].map((n) => `NOTE${n}=-1 VELO${n}=0 LENG${n}=0`).join(' ')
const EMPTY_LANES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `M${n}=-1`).join(' ')

export function patternText(overrides: Record<string, number | string> = {}): string {
  const entries: Record<string, number | string> = {
    LENG: 16, TEMPO: 12000, LFO_RATE: 120, LFO_SYNC: 0, VCF_CUTOFF: 255,
    TEMPO_SYNC: 0, DELAY_TIME: 174, DELAY_TEMPO: 14, CHORD_VOICE2_SW: 1, CHORD_VOICE2_KEY_SHIFT: 12,
    OSC_DRAW_MULT: 7, OSC_DRAW_P1: 46492, OSC_DRAW_P2: 59342, OSC_DRAW_P3: 6400, OSC_DRAW_P4: 19250,
    OSC_DRAW_P5: 19300, OSC_DRAW_P6: 6450, OSC_DRAW_P7: 59136, OSC_DRAW_P8: 46542,
    OSC_CHOP_PWM: 65535, OSC_CHOP_SAW: 65535, OSC_CHOP_SUB: 65535, OSC_CHOP_NOISE: 65535,
    PRM11: 0,
  }
  for (let step = 1; step <= STEP_COUNT; step++) entries[`STEP_NOTE ${step}`] = `${EMPTY_NOTES} SUBSTEP=0 PROB=10`
  for (let step = 1; step <= STEP_COUNT; step++) {
    for (let tick = 1; tick <= MOTION_TICKS; tick++) {
      entries[`STEP_MOTION ${step * 10 + tick}`] = `${EMPTY_LANES} PB=-32768`
    }
  }
  return Object.entries({ ...entries, ...overrides }).map(([key, value]) => `${key}\t= ${value}\n`).join('')
}
