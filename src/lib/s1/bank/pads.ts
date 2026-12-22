import { chord, make, MONO, POLY, pulse, PWM, RING_OCTAVE } from './shared'

const pad = make('pad', 'chords')

export const PADS = [
  pad('Juno strings', 'Classic chorused ensemble', { ...POLY, ...PWM, saw: 73, square: 59, sub: 22, lfoRate: 60, cutoff: 194, resonance: 8, keyboard: 80, attack: 120, decay: 150, sustain: 220, release: 165, chorus: '2', reverb: 90 }),
  pad('Slow pulse', 'Drifting pulse width', { ...POLY, ...PWM, width: 170, square: 82, lfoRate: 36, cutoff: 185, resonance: 15, keyboard: 70, attack: 135, sustain: 255, release: 180, chorus: '1', reverb: 100 }),
  pad('Warm blanket', 'Soft, dark and round', { ...POLY, sub: 102, ...pulse(40), cutoff: 142, keyboard: 100, attack: 140, sustain: 235, release: 185, chorus: '1', reverb: 60 }),
  pad('Rainy city', 'Sci-fi brass swell', { ...POLY, range: '16′', saw: 136, square: 43, widthFrom: 'Manual', width: 30, cutoff: 139, resonance: 28, filterEnv: 167, keyboard: 60, attack: 125, decay: 190, sustain: 130, release: 200, pitchLfo: 22, lfoRate: 128, chorus: '1', reverb: 175, reverbTime: 235 }),
  pad('String machine', 'Thin, phasing seventies strings', { ...POLY, range: '4′', saw: 120, cutoff: 216, resonance: 5, keyboard: 60, attack: 95, sustain: 255, release: 145, pitchLfo: 18, lfoRate: 130, chorus: '4', reverb: 75 }),
  pad('Glass', 'Clear and shimmering', { ...POLY, range: '4′', square: 120, widthFrom: 'Manual', width: 120, cutoff: 171, resonance: 95, filterEnv: 90, keyboard: 180, attack: 85, decay: 170, sustain: 130, release: 200, chorus: '3', reverb: 150, delay: 60 }),
  pad('Vapour choir', 'Breathy “aah”', { ...POLY, ...PWM, width: 110, square: 92, noise: 16, noiseColour: 'Pink', lfoRate: 120, cutoff: 172, resonance: 188, attack: 125, sustain: 235, release: 175, pitchLfo: 18, chorus: '2', reverb: 150 }),
  pad('Long sweep', 'Resonant filter opening slowly', { ...POLY, saw: 114, square: 57, ...PWM, width: 120, lfoRate: 45, cutoff: 121, resonance: 120, filterEnv: 194, attack: 195, decay: 200, sustain: 110, release: 200, chorus: '2', reverb: 110 }),
  pad('Church organ', 'Steady and wide', { ...POLY, square: 42, widthFrom: 'Manual', width: 0, sub: 32, subOctave: '−1', saw: 15, cutoff: 205, keyboard: 60, attack: 14, sustain: 255, release: 70, chorus: '1', reverb: 165, reverbTime: 235 }),
  pad('Bell haze', 'Struck, then dissolving', { ...POLY, range: '2′', square: 255, widthFrom: 'Manual', width: 200, cutoff: 146, resonance: 110, filterEnv: 130, keyboard: 200, attack: 0, decay: 185, sustain: 0, release: 200, delay: 110, delayTime: '1/8D', reverb: 175, chorus: '2' }, 'arpeggio'),
  pad('Night bus', 'Low drone with passing lights', { ...POLY, range: '16′', saw: 150, sub: 90, cutoff: 152, resonance: 165, filterLfo: 115, lfoWave: 'Triangle', lfoRate: 34, attack: 150, sustain: 255, release: 200, reverb: 140 }),
  pad('Trance gate', 'Chopped in rhythm', { ...POLY, saw: 183, cutoff: 151, resonance: 35, filterLfo: 215, lfoWave: 'Square', lfoRate: '1/8', lfoRestart: 'On', attack: 10, sustain: 255, release: 90, chorus: '3', reverb: 85, delay: 70, delayTime: '1/8D' }),
  pad('Warped tape', 'Seasick pitch drift', { ...POLY, saw: 71, square: 71, widthFrom: 'Manual', width: 50, cutoff: 158, resonance: 15, noise: 4, noiseColour: 'Pink', pitchLfo: 52, lfoWave: 'Triangle', lfoRate: 72, attack: 70, decay: 160, sustain: 190, release: 150, chorus: '2', reverb: 110, sub: 60 }),
  pad('Silk', 'Light and breathy', { ...POLY, ...PWM, range: '4′', square: 68, noise: 21, noiseColour: 'White', lfoRate: 50, cutoff: 214, attack: 110, sustain: 235, release: 170, chorus: '3', reverb: 140 }),
  pad('Fifth haze', 'One key plays open fifths', { ...MONO, saw: 163, ...pulse(65), ...chord(-5, 7, 12), cutoff: 172, resonance: 25, attack: 120, sustain: 235, release: 185, chorus: '2', reverb: 130 }, 'melody'),
  pad('Hollow moon', 'Whistling and mysterious', { ...POLY, ...pulse(50), cutoff: RING_OCTAVE, resonance: 175, keyboard: 255, attack: 90, sustain: 235, release: 180, filterLfo: 30, lfoWave: 'Triangle', lfoRate: 60, reverb: 170 }),
  pad('Neon skyline', 'Wide synthwave glow', { ...POLY, ...PWM, range: '8′', square: 110, saw: 90, lfoRate: 74, cutoff: 160, resonance: 60, filterEnv: 130, attack: 70, decay: 175, sustain: 170, release: 160, chorus: '4', reverb: 160 }),
  pad('Velvet curtain', 'Closes slowly after each chord', { ...POLY, saw: 149, sub: 54, cutoff: 132, resonance: 40, filterEnv: 190, attack: 20, decay: 215, sustain: 40, release: 200, chorus: '2', reverb: 120 }),
  pad('Sour milk', 'Freaky: slowly going off', { ...POLY, saw: 84, ...pulse(74, 90), cutoff: 176, resonance: 90, pitchLfo: 85, filterLfo: 70, lfoWave: 'Random', lfoRate: 62, attack: 85, sustain: 235, release: 160, chorus: '4', reverb: 120 }),
  pad('Solar wind', 'Freaky: noise tuned by the keys', { ...POLY, noise: 28, noiseColour: 'White', saw: 0, cutoff: 107, resonance: 205, filterLfo: 30, keyboard: 255, lfoRate: 30, attack: 145, sustain: 255, release: 205, chorus: '3', reverb: 180, reverbTime: 240 }),
]
