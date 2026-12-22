import { CLANG, LEGATO, make, MONO, POLY, pulse, PWM, RING, RING_OCTAVE, UNISON, VIBRATO } from './shared'

const like = make('imitations', 'melody')

export const IMITATIONS = [
  like('Flute', 'Airy, with gentle vibrato', { ...LEGATO, ...pulse(230), noise: 40, cutoff: 112, resonance: 30, filterEnv: 60, keyboard: 215, attack: 48, sustain: 235, release: 55, ...VIBRATO, pitchLfo: 28, reverb: 90 }),
  like('Pan pipes', 'Breath first, then the note', { ...LEGATO, ...pulse(249), noise: 150, cutoff: 110, resonance: 150, filterEnv: 80, keyboard: 230, attack: 26, decay: 100, sustain: 190, release: 70, reverb: 120 }),
  like('Whistler', 'Someone walking home', { ...LEGATO, ...RING, noise: 20, cutoff: RING_OCTAVE, keyboard: 255, attack: 40, sustain: 160, release: 50, portamento: 'On', glide: 40, ...VIBRATO, reverb: 100, resonance: 218 }),
  like('Oboe', 'Nasal and plaintive', { ...LEGATO, ...pulse(255, 215), cutoff: 196, resonance: 170, attack: 40, sustain: 235, release: 45, ...VIBRATO, pitchLfo: 22, reverb: 80 }),
  like('Harmonica', 'Campfire blues, hands cupped', { ...POLY, ...pulse(255, 150), saw: 170, cutoff: 178, resonance: 125, attack: 36, sustain: 235, release: 35, filterLfo: 120, lfoWave: 'Triangle', lfoRate: 122, reverb: 50 }),
  like('Accordion', 'Two reeds slightly apart', { ...POLY, saw: 125, ...PWM, width: 80, square: 125, lfoRate: 140, cutoff: 200, attack: 40, sustain: 255, release: 30, chorus: '4', reverb: 40 }, 'keys'),
  like('Violin', 'Solo, with feeling', { ...LEGATO, saw: 255, cutoff: 204, resonance: 150, keyboard: 0, filterEnv: 30, attack: 62, sustain: 235, release: 60, glide: 28, ...VIBRATO, pitchLfo: 40, reverb: 110, ...pulse(60, 60), chorus: '1' }),
  like('Cello', 'Low, woody strings', { ...LEGATO, range: '16′', saw: 255, ...pulse(255, 60), cutoff: 174, resonance: 70, filterEnv: 60, attack: 66, sustain: 235, release: 70, glide: 30, ...VIBRATO, pitchLfo: 34, reverb: 100 }),
  like('Trumpet', 'Bright, with a brassy bite', { ...LEGATO, saw: 0, ...pulse(255, 130), cutoff: 142, resonance: 10, filterEnv: 168, keyboard: 80, attack: 34, decay: 120, sustain: 170, release: 35, ...VIBRATO, pitchLfo: 20, reverb: 80 }),
  like('Tuba', 'Oom without the pah', { ...MONO, range: '16′', saw: 255, sub: 200, cutoff: 132, filterEnv: 140, attack: 48, decay: 120, sustain: 170, release: 45, reverb: 60 }, 'bass'),
  like('Bagpipes', 'Drone and all', { ...POLY, ...pulse(142, 180), saw: 77, mode: 'Chord', voice2: true, shift2: -12, voice3: true, shift3: -5, voice4: false, cutoff: 214, resonance: 60, attack: 20, sustain: 255, release: 20, reverb: 60 }),
  like('Sitar', 'Buzzing, bending strings', { ...POLY, ...CLANG, saw: 230, ...pulse(150, 200), pitchLfo: 60, filterLfo: 150, cutoff: 170, resonance: 175, filterEnv: 120, keyboard: 110, decay: 165, sustain: 0, release: 120, reverb: 60 }),
  like('Didgeridoo', 'Growling, breathing drone', { ...MONO, range: '32′', saw: 255, ...pulse(180, 60), noise: 20, cutoff: 146, resonance: 165, filterLfo: 110, lfoWave: 'Triangle', lfoRate: 88, attack: 40, sustain: 255, release: 60, reverb: 70 }, 'hits'),
  like('Choir voice', 'One singer going “aah”', { ...LEGATO, ...PWM, width: 90, square: 230, noise: 10, cutoff: 176, resonance: 195, attack: 70, sustain: 240, release: 90, glide: 40, lfoRate: 128, pitchLfo: 34, reverb: 150, sub: 60 }),
  like('Cat', 'Freaky: miaow', { ...MONO, range: '4′', ...pulse(255, 130), saw: 115, cutoff: 146, resonance: 170, filterEnv: 160, attack: 60, decay: 120, sustain: 40, release: 90, pitchLfo: 130, lfoWave: 'Triangle', lfoRate: 82, lfoRestart: 'On', reverb: 40 }, 'hits'),
  like('Dog', 'Freaky: small, but means it', { ...MONO, saw: 255, noise: 120, cutoff: 206, resonance: 130, filterEnv: 160, attack: 14, decay: 80, sustain: 0, release: 40, pitchLfo: 150, lfoWave: 'Inverted saw', lfoRate: 120, lfoRestart: 'On', reverb: 30, ...pulse(255) }, 'backbeat'),
  like('Cow', 'Freaky: moo', { ...MONO, range: '16′', saw: 255, ...pulse(166, 70), cutoff: 130, resonance: 130, filterEnv: 140, attack: 90, decay: 160, sustain: 100, release: 130, pitchLfo: 80, lfoWave: 'Triangle', lfoRate: 55, lfoRestart: 'On', reverb: 60 }, 'hits'),
  like('Seagull', 'Freaky: wants your chips', { ...MONO, range: '2′', saw: 200, ...pulse(120, 120), cutoff: 178, resonance: 150, filterEnv: 120, trigger: 'LFO', pitchLfo: 150, lfoWave: 'Inverted saw', lfoRate: 88, attack: 24, decay: 84, sustain: 0, release: 60, reverb: 130 }, 'hits'),
  like('Mosquito', 'Freaky: just as you fall asleep', { ...LEGATO, range: '2′', saw: 255, ...pulse(90, 190), cutoff: 225, resonance: 70, pitchLfo: 62, lfoWave: 'Random', lfoRate: 105, attack: 110, sustain: 255, release: 110, portamento: 'On', glide: 110 }, 'hits'),
  like('Steam train', 'Freaky: puffing up the hill', { ...UNISON, noise: 134, noiseColour: 'White', cutoff: 168, resonance: 90, filterEnv: 120, trigger: 'LFO', lfoWave: 'Square', lfoRate: 112, attack: 12, decay: 66, sustain: 0, release: 60, reverb: 60 }, 'hits'),
]
