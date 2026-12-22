import { chord, CLANG, make, POLY, pulse, RING, RING_OCTAVE, RING_THREE_OCTAVES, RING_TWO_OCTAVES } from './shared'

const key = make('keys', 'keys')
const PLUCK = { ...POLY, sustain: 0 } as const

export const KEYS = [
  key('Kalimba', 'Thumb piano with a tick', { ...PLUCK, ...RING, noise: 60, resonance: 222, cutoff: RING_OCTAVE, keyboard: 255, decay: 72, release: 72, reverb: 40 }),
  key('Music box', 'Tiny, high and nostalgic', { ...PLUCK, ...RING, resonance: 207, cutoff: RING_THREE_OCTAVES, keyboard: 255, decay: 104, release: 108, reverb: 130, delay: 60 }),
  key('Marimba', 'Wooden bars with a high overtone', { ...PLUCK, range: '4′', sub: 255, resonance: 170, cutoff: RING_TWO_OCTAVES, keyboard: 255, decay: 60, release: 58, reverb: 45, ...pulse(170) }),
  key('Vibraphone', 'Metal bars with a slow shimmer', { ...PLUCK, range: '4′', sub: 210, ...pulse(40), resonance: 150, cutoff: RING_TWO_OCTAVES, keyboard: 255, filterLfo: 95, lfoWave: 'Triangle', lfoRate: 118, decay: 200, release: 175, reverb: 110 }),
  key('Harp', 'Soft plucked strings', { ...PLUCK, saw: 220, square: 90, widthFrom: 'Envelope', width: 160, cutoff: 140, filterEnv: 160, keyboard: 120, decay: 130, release: 125, reverb: 100 }),
  key('Harpsichord', 'Bright and wiry', { ...PLUCK, range: '4′', saw: 153, ...pulse(153, 190), cutoff: 215, filterEnv: 100, keyboard: 60, decay: 118, release: 40, reverb: 45 }),
  key('Clav', 'Funky and nasal', { ...PLUCK, ...pulse(255, 165), cutoff: 214, resonance: 50, filterEnv: 60, decay: 82, sustain: 30, release: 12, saw: 180 }, 'bass'),
  key('Reed piano', 'Gritty, barking electric piano', { ...PLUCK, square: 230, widthFrom: 'Envelope', width: 200, cutoff: 150, resonance: 70, filterEnv: 130, keyboard: 100, decay: 160, release: 60, filterLfo: 45, lfoWave: 'Triangle', lfoRate: 128 }),
  key('Stage grand', 'Glassy eighties electric grand', { ...PLUCK, range: '4′', sub: 170, ...pulse(90, 190), saw: 60, cutoff: 196, filterEnv: 80, keyboard: 60, decay: 180, release: 75, chorus: '3', reverb: 80 }),
  key('Toy piano', 'Small, tinny and clanging', { ...PLUCK, ...CLANG, range: '2′', ...pulse(230), pitchLfo: 120, cutoff: 198, keyboard: 60, decay: 70, release: 64, reverb: 30 }),
  key('Nylon', 'Finger-picked guitar', { ...PLUCK, square: 255, widthFrom: 'Envelope', width: 140, cutoff: 118, resonance: 95, filterEnv: 172, keyboard: 190, decay: 92, release: 84, reverb: 45 }),
  key('Muted guitar', 'Palm-muted chug', { ...PLUCK, saw: 255, ...pulse(255, 130), cutoff: 228, resonance: 25, filterEnv: 172, decay: 42, release: 18, delay: 55, delayTime: '1/8', sub: 160 }, 'bass'),
  key('Koto', 'Snappy, with a singing overtone', { ...PLUCK, ...pulse(230, 205), cutoff: 150, resonance: 195, filterEnv: 150, keyboard: 210, decay: 104, release: 90, reverb: 70 }),
  key('Steel drum', 'Island pans', { ...PLUCK, ...CLANG, ...pulse(200), pitchLfo: 90, cutoff: 134, resonance: 200, filterEnv: 110, keyboard: 235, decay: 88, release: 80, reverb: 65 }),
  key('Celeste', 'Delicate and glassy', { ...PLUCK, range: '2′', sub: 145, cutoff: 150, filterEnv: 80, keyboard: 220, decay: 118, release: 125, chorus: '1', reverb: 130 }),
  key('Icicles', 'Cold, high and echoing', { ...PLUCK, range: '2′', ...pulse(255, 180), cutoff: 200, resonance: 110, filterEnv: 120, keyboard: 180, decay: 76, release: 85, delay: 115, delayTime: '1/8D', reverb: 130, saw: 255 }, 'arpeggio'),
  key('Dub chord', 'Dark minor stab into the echo', { ...PLUCK, ...pulse(255), ...chord(3, 7, 10), cutoff: 154, resonance: 165, filterEnv: 120, decay: 62, release: 60, delay: 150, delayTime: '1/8D', reverb: 130 }, 'backbeat'),
  key('House piano', 'Hands-in-the-air major', { ...PLUCK, ...pulse(130, 110), sub: 40, ...chord(4, 7, 12), cutoff: 206, filterEnv: 60, decay: 112, release: 38, reverb: 45 }, 'backbeat'),
  key('Trance pluck', 'Short, wet and bright', { ...POLY, saw: 255, square: 200, widthFrom: 'Envelope', width: 210, cutoff: 172, resonance: 45, filterEnv: 194, keyboard: 60, decay: 72, sustain: 0, release: 80, delay: 115, delayTime: '1/8D', reverb: 90, chorus: '2' }, 'arpeggio'),
  key('Soft keys', 'Mellow electric piano', { ...PLUCK, range: '4′', sub: 112, ...pulse(15), cutoff: 140, filterEnv: 60, keyboard: 150, decay: 172, release: 95, chorus: '2', reverb: 65 }, 'chords'),
]
