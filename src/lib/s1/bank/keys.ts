import { chord, make, POLY, pulse, RING, RING_OCTAVE, RING_TWO_OCTAVES } from './shared'

const key = make('keys', 'keys')
const PLUCK = { ...POLY, sustain: 0 } as const

export const KEYS = [
  key('Kalimba', 'Thumb piano, pure and round', { ...PLUCK, ...RING, cutoff: RING_OCTAVE, keyboard: 255, decay: 82, release: 85, reverb: 60 }),
  key('Music box', 'Tiny and nostalgic', { ...PLUCK, ...RING, cutoff: RING_TWO_OCTAVES, keyboard: 255, decay: 100, release: 105, reverb: 90, delay: 40 }),
  key('Marimba', 'Warm wooden bars', { ...PLUCK, ...pulse(190), sub: 60, cutoff: 134, filterEnv: 150, keyboard: 190, decay: 68, release: 66, reverb: 45 }),
  key('Vibraphone', 'Mellow, with a slow shimmer', { ...PLUCK, ...pulse(220), cutoff: 122, filterEnv: 80, filterLfo: 60, lfoWave: 'Triangle', lfoRate: 142, keyboard: 210, decay: 165, release: 150, reverb: 75 }),
  key('Harp', 'Soft plucked strings', { ...PLUCK, saw: 220, ...pulse(90), cutoff: 140, filterEnv: 160, keyboard: 120, decay: 118, release: 125, reverb: 100 }),
  key('Harpsichord', 'Bright and wiry', { ...PLUCK, range: '4′', saw: 200, ...pulse(200, 190), cutoff: 215, filterEnv: 100, keyboard: 60, decay: 118, release: 40, reverb: 45 }),
  key('Clav', 'Funky and nasal', { ...PLUCK, ...pulse(255, 185), cutoff: 182, resonance: 60, filterEnv: 172, keyboard: 60, decay: 84, release: 22, saw: 110, sub: 40 }, 'bass'),
  key('Reed piano', 'Gritty electric piano', { ...PLUCK, saw: 120, ...pulse(170), cutoff: 142, resonance: 30, filterEnv: 145, keyboard: 100, decay: 140, release: 60, filterLfo: 25, lfoRate: 140, chorus: '1', reverb: 35 }),
  key('Stage grand', 'Eighties electric grand', { ...PLUCK, saw: 200, ...pulse(150, 90), cutoff: 158, filterEnv: 155, keyboard: 90, decay: 152, release: 70, chorus: '3', reverb: 70 }),
  key('Toy piano', 'Small, tinny, slightly off', { ...PLUCK, range: '4′', ...pulse(210, 120), cutoff: 192, resonance: 90, filterEnv: 90, keyboard: 170, decay: 74, release: 60, reverb: 30, pitchLfo: 18, lfoRate: 130 }),
  key('Nylon', 'Finger-picked guitar', { ...PLUCK, ...pulse(210, 60), saw: 70, cutoff: 136, resonance: 40, filterEnv: 160, keyboard: 120, decay: 100, release: 70, reverb: 55 }),
  key('Muted guitar', 'Palm-muted chug', { ...PLUCK, saw: 240, ...pulse(130, 130), cutoff: 192, resonance: 25, filterEnv: 172, decay: 60, release: 20, delay: 55, delayTime: '1/8', sub: 80 }, 'bass'),
  key('Koto', 'Snappy with a singing tail', { ...PLUCK, saw: 160, ...pulse(200, 170), cutoff: 158, resonance: 100, filterEnv: 180, keyboard: 150, decay: 96, release: 85, reverb: 70 }),
  key('Steel drum', 'Island pans', { ...PLUCK, ...pulse(200), cutoff: 134, resonance: 200, filterEnv: 110, keyboard: 235, decay: 94, release: 80, pitchLfo: 14, lfoRate: 160, reverb: 65 }),
  key('Celeste', 'Delicate and glassy', { ...PLUCK, range: '4′', ...pulse(200), cutoff: 122, filterEnv: 107, keyboard: 220, decay: 122, release: 125, chorus: '1', reverb: 100 }),
  key('Icicles', 'Cold, high and echoing', { ...PLUCK, range: '2′', ...pulse(200, 180), cutoff: 200, resonance: 110, filterEnv: 120, keyboard: 180, decay: 76, release: 85, delay: 115, delayTime: '1/8D', reverb: 130, saw: 160 }, 'arpeggio'),
  key('Dub chord', 'Minor stab into the echo', { ...PLUCK, saw: 230, ...pulse(110), ...chord(3, 7, 10), cutoff: 146, resonance: 70, filterEnv: 145, decay: 72, release: 70, delay: 135, delayTime: '1/8D', reverb: 110, chorus: '2' }, 'backbeat'),
  key('House piano', 'Hands-in-the-air major', { ...PLUCK, saw: 180, ...pulse(200, 40), ...chord(4, 7, 12), cutoff: 178, filterEnv: 140, keyboard: 60, decay: 108, release: 45, reverb: 60 }, 'backbeat'),
  key('Trance pluck', 'Short, wet and bright', { ...POLY, saw: 255, square: 90, widthFrom: 'Manual', width: 60, cutoff: 151, resonance: 45, filterEnv: 194, keyboard: 60, decay: 72, sustain: 0, release: 80, delay: 115, delayTime: '1/8D', reverb: 90, chorus: '2' }, 'arpeggio'),
  key('Soft keys', 'Mellow electric piano', { ...POLY, square: 210, widthFrom: 'Manual', width: 40, sub: 60, subOctave: '−1', cutoff: 151, resonance: 10, filterEnv: 130, keyboard: 100, decay: 150, sustain: 0, release: 95, chorus: '2', reverb: 65 }, 'chords'),
]
