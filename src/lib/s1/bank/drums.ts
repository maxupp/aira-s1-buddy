/**
 * One drum at a time. Most ignore the key, so that every pad plays the same hit.
 * The envelope moves pitch and volume together, so a deep sweep needs a short decay to sound like a drum and not a laser.
 */
import { chord, make, MONO, pulse, RING } from './shared'

const drum = make('drums', 'kick')
const HIT = { ...MONO, sustain: 0 } as const
const NOISE = { ...HIT, noise: 255, noiseColour: 'White' } as const
/** The envelope only drops the pitch, and the body lasts as long as the key. */
const PUNCH = { ...HIT, ...RING, cutoff: 78, amp: 'Gate' } as const
const decay = (time: number) => ({ decay: time, release: time })

export const DRUMS = [
  drum('Long kick', '808 style boom', { ...HIT, ...RING, cutoff: 78, filterEnv: 36, ...decay(112) }),
  drum('Tight kick', '909 style. Hold longer for more body', { ...PUNCH, filterEnv: 150, ...decay(24), decay: 28, release: 28 }),
  drum('Zap kick', 'Hard click. Hold longer for more body', { ...PUNCH, filterEnv: 218, ...decay(18), cutoff: 90, decay: 17, release: 17, sub: 60, chorus: '1', resonance: 232 }),
  drum('Dirty kick', 'Rough and distorted', { ...PUNCH, sub: 255, ...pulse(200), resonance: 205, cutoff: 92, filterEnv: 190, ...decay(24) }),
  drum('Tight snare', 'Dry and snappy', { ...NOISE, ...pulse(190), ...chord(7), cutoff: 240, ...decay(38), noise: 170 }, 'backbeat'),
  drum('Big snare', 'Eighties hall', { ...NOISE, ...pulse(140), ...chord(7), cutoff: 215, filterEnv: 60, ...decay(52), reverb: 130, noise: 230, range: '16′' }, 'backbeat'),
  drum('Clap', 'Many hands in a room', { ...NOISE, cutoff: 206, resonance: 100, trigger: 'LFO', lfoWave: 'Square', lfoRate: 255, lfoRestart: 'On', decay: 26, release: 62, reverb: 70, mode: 'Unison', noise: 90 }, 'backbeat'),
  drum('Rimshot', 'Tiny and sharp', { ...HIT, ...RING, noise: 30, cutoff: 192, filterEnv: 60, ...decay(16), mode: 'Unison', resonance: 228 }, 'backbeat'),
  drum('Closed hat', 'Short tick', { ...NOISE, cutoff: 250, resonance: 190, ...decay(20), mode: 'Unison', noise: 64 }, 'hats'),
  drum('Open hat', 'Long sizzle', { ...NOISE, cutoff: 250, resonance: 185, ...decay(66), noise: 170 }, 'hats'),
  drum('Shaker', 'Soft start, soft end', { ...NOISE, cutoff: 235, resonance: 150, attack: 28, ...decay(30), noise: 255 }, 'hats'),
  drum('Crash', 'Clanging metal and noise', { ...NOISE, noise: 32, ...pulse(14), ...chord(1, 6, 11), range: '2′', cutoff: 250, resonance: 60, ...decay(165), reverb: 60 }, 'hits'),
  drum('Low tom', 'Round and deep', { ...HIT, ...RING, noise: 20, cutoff: 94, filterEnv: 75, ...decay(64) }),
  drum('High tom', 'The one that answers', { ...HIT, ...RING, noise: 20, cutoff: 128, filterEnv: 85, ...decay(56) }, 'backbeat'),
  drum('Space tom', 'Falling disco drum', { ...HIT, ...RING, noise: 60, cutoff: 108, filterEnv: 160, ...decay(84), reverb: 40 }, 'backbeat'),
  drum('Conga', 'Open hand', { ...HIT, ...RING, cutoff: 134, filterEnv: 50, ...decay(44) }, 'hats'),
  drum('Woodblock', 'Hollow knock', { ...HIT, ...RING, cutoff: 180, filterEnv: 30, ...decay(20), mode: 'Unison', resonance: 240 }, 'hats'),
  drum('Cowbell', 'Two clashing squares', { ...HIT, ...pulse(255), ...chord(7, 0, 7), range: '4′', cutoff: 230, resonance: 110, filterEnv: 50, ...decay(58) }, 'backbeat'),
  drum('Anvil', 'Freaky: hammered metal', { ...HIT, ...pulse(190, 60), ...chord(1, 6, 11), range: '2′', cutoff: 225, resonance: 160, filterEnv: 90, ...decay(82), reverb: 80 }, 'backbeat'),
  drum('Laser snap', 'Freaky: a drum from a space battle', { ...HIT, ...RING, cutoff: 124, filterEnv: 235, ...decay(48), delay: 50 }, 'backbeat'),
]
