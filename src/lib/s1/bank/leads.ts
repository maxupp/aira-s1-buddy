import { chord, CLANG, LEGATO, make, MONO, POLY, pulse, PWM, UNISON, VIBRATO } from './shared'

const lead = make('lead', 'melody')

export const LEADS = [
  lead('Solo saw', 'Bright, singing mono lead', { ...LEGATO, saw: 150, cutoff: 226, resonance: 30, filterEnv: 100, attack: 4, decay: 130, sustain: 190, release: 50, glide: 30, ...VIBRATO, delay: 60, delayTime: '1/8D', mode: 'Unison', ...pulse(36, 200) }),
  lead('Prog glider', 'Hollow, vocal seventies solo', { ...UNISON, ...pulse(190), cutoff: 158, resonance: 150, filterEnv: 100, keyboard: 100, decay: 140, sustain: 180, release: 45, portamento: 'On', glide: 95 }),
  lead('Super stack', 'Trance style detuned saws', { ...UNISON, saw: 105, cutoff: 234, resonance: 15, keyboard: 60, decay: 140, sustain: 230, release: 90, chorus: '3', reverb: 85, delay: 65, delayTime: '1/8D' }),
  lead('Super Saw 1', 'Huge one-note lead', { ...UNISON, ...PWM, width: 215, lfoRate: 110, saw: 50, square: 61, cutoff: 234, resonance: 15, keyboard: 60, decay: 140, sustain: 230, release: 90, chorus: '4', reverb: 130, delay: 65, delayTime: '1/8D' }),
  lead('Super Saw 2', 'The same wall of saws, for chords', { ...POLY, ...PWM, width: 215, lfoRate: 110, saw: 46, square: 54, cutoff: 225, resonance: 15, keyboard: 60, decay: 140, sustain: 240, release: 110, chorus: '4', reverb: 155, reverbTime: 215, delay: 110, delayTime: '1/8D' }, 'chords'),
  lead('Hoover', 'Rave alarm', { ...UNISON, ...PWM, range: '16′', saw: 72, square: 68, sub: 41, subOctave: '−1', lfoRate: 150, cutoff: 216, resonance: 30, attack: 6, decay: 140, sustain: 230, release: 80, portamento: 'On', glide: 75, chorus: '4', reverb: 60 }),
  lead('Hollow reed', 'Clarinet-like square', { ...LEGATO, square: 255, widthFrom: 'Manual', width: 0, cutoff: 163, resonance: 15, filterEnv: 60, keyboard: 120, attack: 18, decay: 120, sustain: 200, release: 45, ...VIBRATO, pitchLfo: 26, reverb: 60 }),
  lead('Theremin', 'Spooky sliding sine', { ...LEGATO, range: '4′', sub: 255, cutoff: 112, keyboard: 235, attack: 45, sustain: 255, release: 75, portamento: 'On', glide: 95, ...VIBRATO, pitchLfo: 46, reverb: 115 }),
  lead('G whistle', 'High West Coast whine', { ...LEGATO, range: '4′', saw: 235, cutoff: 190, resonance: 35, keyboard: 110, attack: 6, sustain: 255, release: 35, portamento: 'On', glide: 60, ...VIBRATO, pitchLfo: 32, reverb: 30, mode: 'Unison' }),
  lead('Pulse hero', 'Thin eight-bit pulse', { ...MONO, square: 255, widthFrom: 'Manual', width: 175, cutoff: 255, decay: 95, sustain: 150, release: 12, ...VIBRATO, pitchLfo: 28 }, 'arpeggio'),
  lead('Poly brass', 'Eighties fanfare', { ...POLY, saw: 132, square: 31, widthFrom: 'Manual', width: 30, cutoff: 140, resonance: 45, filterEnv: 166, keyboard: 60, attack: 44, decay: 140, sustain: 150, release: 60, chorus: '1', reverb: 60 }, 'chords'),
  lead('Wah talker', 'Vowel-like filter opening', { ...MONO, saw: 255, square: 220, ...PWM, width: 120, lfoRate: 70, cutoff: 139, resonance: 150, filterEnv: 172, attack: 52, decay: 115, sustain: 40, release: 45, delay: 50 }),
  lead('Rave stab', 'One key plays a minor chord', { ...MONO, saw: 255, ...chord(3, 7, 12), cutoff: 176, resonance: 140, filterEnv: 190, decay: 66, sustain: 0, release: 40, chorus: '4', reverb: 75, ...pulse(120) }, 'bass'),
  lead('Screamer', 'Resonance pushed to the edge', { ...LEGATO, saw: 115, square: 70, widthFrom: 'Manual', width: 0, sub: 25, cutoff: 162, resonance: 225, filterEnv: 155, keyboard: 70, decay: 125, sustain: 90, release: 40, glide: 30, delay: 80, delayTime: '1/8D' }, 'acid'),
  lead('Fifth stack', 'One key plays a power chord', { ...MONO, saw: 151, ...pulse(59), ...chord(7, 12), cutoff: 200, resonance: 30, filterEnv: 80, decay: 130, sustain: 200, release: 60, chorus: '2', delay: 60, delayTime: '1/8D' }),
  lead('Laser harp', 'Huge, hard and cutting', { ...UNISON, saw: 94, ...pulse(61, 60), cutoff: 200, resonance: 110, filterEnv: 145, attack: 10, decay: 160, sustain: 190, release: 110, chorus: '2', reverb: 110 }),
  lead('Vapour solo', 'Soft, chorused and wobbly', { ...LEGATO, ...pulse(150, 40), saw: 200, cutoff: 172, resonance: 25, filterEnv: 60, attack: 16, sustain: 215, release: 75, glide: 45, ...VIBRATO, pitchLfo: 62, lfoRate: 112, chorus: '4', reverb: 120, delay: 90 }),
  lead('Bright bell', 'Clangs through a full mix', { ...POLY, ...CLANG, range: '4′', ...pulse(200), pitchLfo: 165, cutoff: 200, keyboard: 60, filterEnv: 90, decay: 150, sustain: 0, release: 140, delay: 70, delayTime: '1/8D', reverb: 80 }, 'arpeggio'),
  lead('Angry wasp', 'Freaky: buzzing at audio speed', { ...LEGATO, ...CLANG, saw: 230, ...pulse(130, 120), cutoff: 205, resonance: 110, filterLfo: 200, pitchLfo: 80, sustain: 230, release: 40, glide: 30, delay: 60 }),
  lead('Trill bot', 'Freaky: the pitch flips up and down', { ...MONO, square: 240, widthFrom: 'Manual', width: 90, cutoff: 220, pitchLfo: 110, lfoWave: 'Square', lfoRate: '1/32', lfoRestart: 'On', sustain: 220, release: 20, delay: 45 }),
  lead('Ray gun', 'Freaky: every note is a falling zap', { ...MONO, range: '4′', saw: 218, square: 218, widthFrom: 'Manual', width: 0, cutoff: 243, resonance: 30, pitchLfo: 200, lfoWave: 'Inverted saw', lfoRate: 130, lfoRestart: 'On', decay: 95, sustain: 40, release: 60, delay: 95, delayTime: '1/16D', reverb: 60 }, 'arpeggio'),
  lead('Broken modem', 'Freaky: random pitch and filter', { ...MONO, square: 255, widthFrom: 'LFO', width: 220, noise: 22, cutoff: 171, resonance: 165, filterLfo: 160, pitchLfo: 150, lfoWave: 'Random', lfoRate: '1/16', sustain: 230, release: 25, delay: 85, delayTime: '1/16D' }),
]
