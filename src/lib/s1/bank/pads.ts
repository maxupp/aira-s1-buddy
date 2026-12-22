import { chord, make, MONO, POLY, pulse, PWM } from './shared'

const pad = make('pad', 'chords')

export const PADS = [
  pad('Juno strings', 'Classic chorused ensemble', { ...POLY, ...PWM, saw: 130, square: 105, sub: 40, lfoRate: 60, cutoff: 194, resonance: 8, keyboard: 80, attack: 120, decay: 150, sustain: 220, release: 165, chorus: '2', reverb: 90 }),
  pad('Slow pulse', 'Drifting pulse width', { ...POLY, ...PWM, width: 170, square: 150, lfoRate: 36, cutoff: 185, resonance: 15, keyboard: 70, attack: 135, sustain: 255, release: 180, chorus: '1', reverb: 100 }),
  pad('Warm blanket', 'Soft, dark and round', { ...POLY, saw: 230, sub: 130, subOctave: '−1', cutoff: 162, resonance: 5, filterEnv: 60, keyboard: 70, attack: 140, decay: 160, sustain: 220, release: 185, chorus: '1', reverb: 95 }),
  pad('Rainy city', 'Sci-fi brass swell', { ...POLY, range: '16′', saw: 255, square: 80, widthFrom: 'Manual', width: 30, cutoff: 139, resonance: 28, filterEnv: 167, keyboard: 60, attack: 125, decay: 190, sustain: 130, release: 200, pitchLfo: 22, lfoRate: 140, chorus: '1', reverb: 175, reverbTime: 235 }),
  pad('String machine', 'Thin, phasing seventies strings', { ...POLY, range: '4′', saw: 255, cutoff: 216, resonance: 5, keyboard: 60, attack: 95, sustain: 255, release: 145, pitchLfo: 18, lfoRate: 150, chorus: '4', reverb: 75 }),
  pad('Glass', 'Clear and shimmering', { ...POLY, range: '4′', square: 200, widthFrom: 'Manual', width: 120, cutoff: 171, resonance: 95, filterEnv: 90, keyboard: 180, attack: 85, decay: 170, sustain: 130, release: 200, chorus: '3', reverb: 150, delay: 60 }),
  pad('Vapour choir', 'Breathy and vowel-like', { ...POLY, ...PWM, width: 110, square: 210, noise: 22, noiseColour: 'Pink', lfoRate: 130, cutoff: 158, resonance: 125, keyboard: 150, attack: 125, sustain: 235, release: 175, pitchLfo: 18, chorus: '2', reverb: 150 }),
  pad('Long sweep', 'Resonant filter opening slowly', { ...POLY, saw: 240, square: 120, ...PWM, width: 120, lfoRate: 45, cutoff: 121, resonance: 120, filterEnv: 194, attack: 195, decay: 200, sustain: 110, release: 200, chorus: '2', reverb: 110 }),
  pad('Church organ', 'Steady and wide', { ...POLY, square: 85, widthFrom: 'Manual', width: 0, sub: 65, subOctave: '−1', saw: 30, cutoff: 205, keyboard: 60, attack: 14, sustain: 255, release: 70, chorus: '1', reverb: 165, reverbTime: 235 }),
  pad('Bell haze', 'Struck, then dissolving', { ...POLY, range: '2′', square: 190, widthFrom: 'Manual', width: 200, cutoff: 135, resonance: 110, filterEnv: 130, keyboard: 200, attack: 0, decay: 185, sustain: 0, release: 200, delay: 110, delayTime: '1/8D', reverb: 175, chorus: '2' }, 'arpeggio'),
  pad('Night bus', 'Low, murky drone', { ...POLY, range: '16′', saw: 200, sub: 200, noise: 14, noiseColour: 'Pink', cutoff: 150, resonance: 60, filterLfo: 60, lfoRate: 22, attack: 150, sustain: 255, release: 200, chorus: '2', reverb: 140 }),
  pad('Trance gate', 'Chopped in rhythm', { ...POLY, saw: 255, cutoff: 151, resonance: 35, filterLfo: 215, lfoWave: 'Square', lfoRate: '1/8', lfoRestart: 'On', attack: 10, sustain: 255, release: 90, chorus: '3', reverb: 85, delay: 70, delayTime: '1/8D' }),
  pad('Warped tape', 'Seasick pitch drift', { ...POLY, saw: 170, square: 170, widthFrom: 'Manual', width: 50, cutoff: 185, resonance: 15, noise: 10, noiseColour: 'Pink', pitchLfo: 36, lfoWave: 'Triangle', lfoRate: 72, attack: 70, decay: 160, sustain: 190, release: 150, chorus: '2', reverb: 110 }),
  pad('Silk', 'Light, smooth and airy', { ...POLY, ...PWM, range: '4′', square: 150, saw: 60, lfoRate: 50, cutoff: 184, attack: 110, sustain: 235, release: 170, chorus: '3', reverb: 120 }),
  pad('Fifth haze', 'One key plays open fifths', { ...MONO, saw: 200, ...pulse(80), ...chord(-5, 7, 12), cutoff: 172, resonance: 25, attack: 120, sustain: 235, release: 185, chorus: '2', reverb: 130 }, 'melody'),
  pad('Hollow moon', 'Woody and mysterious', { ...POLY, ...pulse(220), cutoff: 146, resonance: 60, keyboard: 100, attack: 115, sustain: 235, release: 180, pitchLfo: 18, lfoRate: 120, chorus: '1', reverb: 150 }),
  pad('Neon skyline', 'Wide synthwave brass', { ...POLY, saw: 230, ...pulse(90, 40), cutoff: 158, resonance: 20, filterEnv: 145, attack: 70, decay: 175, sustain: 170, release: 160, chorus: '3', reverb: 130 }),
  pad('Velvet curtain', 'Closes slowly after each chord', { ...POLY, saw: 220, sub: 80, cutoff: 132, resonance: 40, filterEnv: 190, attack: 20, decay: 215, sustain: 40, release: 200, chorus: '2', reverb: 120 }),
  pad('Sour milk', 'Freaky: slowly going off', { ...POLY, saw: 170, ...pulse(150, 90), cutoff: 176, resonance: 90, pitchLfo: 85, filterLfo: 70, lfoWave: 'Random', lfoRate: 62, attack: 85, sustain: 235, release: 160, chorus: '4', reverb: 120 }),
  pad('Solar wind', 'Freaky: noise tuned by the keys', { ...POLY, noise: 130, noiseColour: 'White', saw: 0, cutoff: 107, resonance: 205, filterLfo: 30, keyboard: 255, lfoRate: 30, attack: 145, sustain: 255, release: 205, chorus: '3', reverb: 180, reverbTime: 240 }),
]
