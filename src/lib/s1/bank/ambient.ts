import { make, POLY, pulse, PWM, RING, RING_OCTAVE } from './shared'

const ambient = make('ambient', 'drone')
const SLOW = { ...POLY, attack: 185, sustain: 230, release: 225, reverb: 190, reverbTime: 240 } as const

export const AMBIENT = [
  ambient('Slow dawn', 'High light creeping in', { ...SLOW, range: '4′', saw: 235, cutoff: 110, filterEnv: 190, attack: 235, chorus: '3', delay: 60 }),
  ambient('Deep hull', 'Engine room of a big ship', { ...SLOW, range: '32′', saw: 194, sub: 101, cutoff: 146, resonance: 70, filterLfo: 55, lfoWave: 'Triangle', lfoRate: 8, chorus: '2' }),
  ambient('Glacier', 'Cold and nearly still', { ...SLOW, range: '4′', ...PWM, width: 180, square: 75, cutoff: 150, resonance: 140, filterLfo: 40, lfoRate: 14, keyboard: 170, chorus: '3', delay: 70 }),
  ambient('Frozen choir', 'High voices held in ice', { ...SLOW, ...PWM, range: '4′', width: 100, square: 68, noise: 31, cutoff: 186, resonance: 185, lfoRate: 110, pitchLfo: 14, chorus: '3' }),
  ambient('Undertow', 'Slow pull from below', { ...SLOW, sub: 155, saw: 36, cutoff: 140, filterLfo: 70, pitchLfo: 22, lfoWave: 'Triangle', lfoRate: 10, chorus: '1' }),
  ambient('Northern lights', 'Colours sliding past', { ...SLOW, saw: 109, cutoff: 172, resonance: 165, filterLfo: 105, lfoWave: 'Triangle', lfoRate: 6, keyboard: 60, chorus: '4', delay: 90 }),
  ambient('Cathedral dust', 'Pure tones in a huge room', { ...SLOW, ...RING, cutoff: RING_OCTAVE, keyboard: 255, sustain: 60, decay: 200, reverb: 230, reverbTime: 255, resonance: 210, sub: 60 }),
  ambient('Tape fog', 'Worn, warm and hissing', { ...SLOW, saw: 90, sub: 60, noise: 60, noiseColour: 'Pink', cutoff: 160, pitchLfo: 40, lfoWave: 'Triangle', lfoRate: 52, attack: 150, chorus: '2' }),
  ambient('Halo', 'High, thin glow', { ...SLOW, range: '2′', saw: 255, cutoff: 208, resonance: 20, attack: 170, chorus: '3', delay: 80 }),
  ambient('Moss', 'Soft, damp and close', { ...SLOW, ...PWM, width: 150, lfoRate: 34, square: 130, sub: 70, cutoff: 124, keyboard: 110, attack: 145, reverb: 90, chorus: '1', noise: 26, noiseColour: 'Pink', resonance: 60 }),
  ambient('Empty station', 'Echoes after the last train', { ...SLOW, range: '16′', ...PWM, width: 130, lfoRate: 40, square: 200, cutoff: 146, resonance: 60, filterEnv: 80, attack: 90, sustain: 120, decay: 190, delay: 150, delayTime: '1/4', reverb: 215 }),
  ambient('Mirage', 'Never quite in tune', { ...SLOW, ...pulse(120), cutoff: RING_OCTAVE, resonance: 165, keyboard: 255, pitchLfo: 76, lfoWave: 'Triangle', lfoRate: 26, chorus: '4', delay: 70 }),
  ambient('Sea cave', 'Waves rolling in and out', { ...SLOW, noise: 120, noiseColour: 'Pink', sub: 60, cutoff: 164, resonance: 50, filterLfo: 160, lfoWave: 'Triangle', lfoRate: 0 }),
  ambient('Distant weather', 'Wind behind closed windows', { ...SLOW, noise: 50, noiseColour: 'Pink', cutoff: 142, resonance: 190, filterLfo: 95, lfoWave: 'Triangle', lfoRate: 10 }),
  ambient('Breathing room', 'The walls inhale', { ...SLOW, saw: 200, noise: 31, cutoff: 142, resonance: 40, filterLfo: 130, lfoWave: 'Triangle', lfoRate: 2, chorus: '2' }),
  ambient('Radio static', 'Freaky: searching between stations', { ...SLOW, noise: 38, ...pulse(31, 120), cutoff: 178, resonance: 195, filterLfo: 150, lfoWave: 'Random', lfoRate: 105, attack: 110, delay: 80 }),
  ambient('Satellite', 'Freaky: lonely data from orbit', { ...SLOW, range: '4′', ...pulse(112), cutoff: 180, resonance: 90, pitchLfo: 150, lfoWave: 'Random', lfoRate: 88, attack: 80, delay: 140, delayTime: '1/8D' }),
  ambient('Night insects', 'Freaky: a field full of crickets', { ...SLOW, range: '2′', ...pulse(200, 200), cutoff: 250, trigger: 'LFO', lfoWave: 'Square', lfoRate: 178, attack: 0, decay: 26, sustain: 0, release: 30, delay: 90 }),
  ambient('Old projector', 'Freaky: a film with no picture', { ...SLOW, saw: 255, noise: 160, noiseColour: 'White', cutoff: 158, filterEnv: 130, trigger: 'LFO', lfoWave: 'Square', lfoRate: 160, attack: 0, decay: 40, sustain: 90, release: 90, reverb: 120 }),
  ambient('Event horizon', 'Freaky: falling into something', { ...SLOW, range: '64′', saw: 105, noise: 40, cutoff: 148, resonance: 120, filterLfo: 80, pitchLfo: 60, lfoWave: 'Triangle', lfoRate: 4, chorus: '4' }),
]
