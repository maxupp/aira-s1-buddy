/** One drum at a time. Most ignore the key, so that every pad plays the same hit. */
import { chord, make, MONO, pulse, RING } from './shared'

const drum = make('drums', 'kick')
const HIT = { ...MONO, sustain: 0 } as const
const NOISE = { ...HIT, noise: 255, noiseColour: 'White' } as const

export const DRUMS = [
  drum('Long kick', '808 style boom', { ...HIT, ...RING, cutoff: 78, filterEnv: 184, decay: 112, release: 110 }),
  drum('Tight kick', 'Short club thump', { ...HIT, ...RING, cutoff: 82, filterEnv: 205, decay: 78, release: 60 }),
  drum('Zap kick', 'Hard electronic attack', { ...HIT, ...RING, cutoff: 80, filterEnv: 235, decay: 74, release: 60 }),
  drum('Dirty kick', 'Rough and distorted', { ...HIT, sub: 255, ...pulse(140), noise: 40, cutoff: 98, resonance: 235, filterEnv: 205, decay: 90, release: 60 }),
  drum('Tight snare', 'Dry and snappy', { ...NOISE, sub: 200, cutoff: 228, resonance: 20, filterEnv: 100, decay: 70, release: 60 }, 'backbeat'),
  drum('Big snare', 'Eighties hall', { ...NOISE, sub: 230, cutoff: 200, resonance: 25, filterEnv: 120, decay: 90, release: 95, reverb: 130 }, 'backbeat'),
  drum('Clap', 'Bandy noise in a room', { ...NOISE, cutoff: 182, resonance: 175, filterEnv: 60, attack: 6, decay: 72, release: 75, reverb: 105 }, 'backbeat'),
  drum('Rimshot', 'Tiny and sharp', { ...HIT, ...RING, noise: 40, cutoff: 186, filterEnv: 107, decay: 30, release: 25 }, 'backbeat'),
  drum('Closed hat', 'Short tick', { ...NOISE, cutoff: 250, resonance: 190, decay: 36, release: 25 }, 'hats'),
  drum('Open hat', 'Long sizzle', { ...NOISE, cutoff: 250, resonance: 185, decay: 104, release: 95 }, 'hats'),
  drum('Shaker', 'Soft start, soft end', { ...NOISE, cutoff: 235, resonance: 150, attack: 24, decay: 52, release: 40 }, 'hats'),
  drum('Crash', 'Clanging metal and noise', { ...NOISE, ...pulse(40), ...chord(1, 6, 11), range: '2′', cutoff: 250, resonance: 60, decay: 180, release: 175, reverb: 90, noise: 90 }, 'hits'),
  drum('Low tom', 'Round and deep', { ...HIT, ...RING, noise: 12, cutoff: 98, filterEnv: 120, decay: 100, release: 90 }),
  drum('High tom', 'The one that answers', { ...HIT, ...RING, noise: 12, cutoff: 124, filterEnv: 120, decay: 92, release: 80 }, 'backbeat'),
  drum('Space tom', 'Falling disco drum', { ...HIT, ...RING, noise: 60, cutoff: 108, filterEnv: 194, decay: 118, release: 115, reverb: 40 }, 'backbeat'),
  drum('Conga', 'Open hand', { ...HIT, ...RING, cutoff: 138, filterEnv: 100, decay: 72, release: 65 }, 'hats'),
  drum('Woodblock', 'Hollow knock', { ...HIT, ...RING, cutoff: 172, filterEnv: 80, decay: 40, release: 35 }, 'hats'),
  drum('Cowbell', 'Two clashing squares', { ...HIT, ...pulse(220), ...chord(7), range: '4′', cutoff: 220, resonance: 120, decay: 84, release: 70 }, 'backbeat'),
  drum('Anvil', 'Freaky: hammered metal', { ...HIT, ...pulse(190, 60), ...chord(1, 6, 11), range: '2′', cutoff: 225, resonance: 160, filterEnv: 90, decay: 100, release: 95, reverb: 80 }, 'backbeat'),
  drum('Laser snap', 'Freaky: a drum from a space battle', { ...HIT, ...RING, cutoff: 124, filterEnv: 245, decay: 62, release: 55, delay: 50 }, 'backbeat'),
]
