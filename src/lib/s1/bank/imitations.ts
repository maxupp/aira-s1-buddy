import { LEGATO, make, MONO, POLY, pulse, PWM, RING, RING_OCTAVE, UNISON, VIBRATO } from './shared'

const like = make('imitations', 'melody')

export const IMITATIONS = [
  like('Flute', 'Airy, with gentle vibrato', { ...LEGATO, ...pulse(230), noise: 40, cutoff: 112, resonance: 30, filterEnv: 60, keyboard: 215, attack: 48, sustain: 235, release: 55, ...VIBRATO, pitchLfo: 28, reverb: 90 }),
  like('Pan pipes', 'Breath first, then the note', { ...LEGATO, ...pulse(200), noise: 120, cutoff: 110, resonance: 150, filterEnv: 80, keyboard: 230, attack: 26, decay: 100, sustain: 190, release: 70, reverb: 120 }),
  like('Whistler', 'Someone walking home', { ...LEGATO, ...RING, noise: 20, cutoff: RING_OCTAVE, keyboard: 255, attack: 40, sustain: 160, release: 50, portamento: 'On', glide: 40, ...VIBRATO, reverb: 100 }),
  like('Oboe', 'Nasal and plaintive', { ...LEGATO, ...pulse(230, 170), cutoff: 174, resonance: 80, keyboard: 100, attack: 40, sustain: 235, release: 45, ...VIBRATO, pitchLfo: 26, reverb: 80 }),
  like('Harmonica', 'Campfire blues', { ...POLY, ...pulse(200, 150), saw: 120, cutoff: 188, resonance: 60, keyboard: 60, attack: 36, sustain: 235, release: 35, ...VIBRATO, pitchLfo: 24, filterLfo: 40, reverb: 50 }),
  like('Accordion', 'Two reeds slightly apart', { ...POLY, saw: 170, ...PWM, width: 80, square: 170, lfoRate: 140, cutoff: 200, attack: 40, sustain: 255, release: 30, chorus: '4', reverb: 40 }, 'keys'),
  like('Violin', 'Solo, with feeling', { ...LEGATO, saw: 255, cutoff: 190, resonance: 60, keyboard: 60, filterEnv: 60, attack: 62, sustain: 235, release: 60, glide: 28, ...VIBRATO, pitchLfo: 40, reverb: 110, ...pulse(110, 60) }),
  like('Cello', 'Low, woody strings', { ...LEGATO, range: '16′', saw: 255, ...pulse(100, 60), cutoff: 174, resonance: 70, filterEnv: 60, attack: 66, sustain: 235, release: 70, glide: 30, ...VIBRATO, pitchLfo: 34, reverb: 100 }),
  like('Trumpet', 'Bright, with a brassy bite', { ...LEGATO, saw: 255, ...pulse(90, 80), cutoff: 156, resonance: 40, filterEnv: 150, keyboard: 80, attack: 28, decay: 120, sustain: 170, release: 35, ...VIBRATO, pitchLfo: 20, reverb: 80 }),
  like('Tuba', 'Oom without the pah', { ...MONO, range: '16′', saw: 220, sub: 230, cutoff: 148, resonance: 20, filterEnv: 125, attack: 28, decay: 110, sustain: 150, release: 40, reverb: 40 }, 'bass'),
  like('Bagpipes', 'Drone and all', { ...POLY, ...pulse(220, 180), saw: 120, mode: 'Chord', voice2: true, shift2: -12, voice3: true, shift3: -5, voice4: false, cutoff: 214, resonance: 60, attack: 20, sustain: 255, release: 20, reverb: 60 }),
  like('Sitar', 'Buzzing, bending strings', { ...POLY, saw: 230, ...pulse(150, 200), cutoff: 170, resonance: 145, filterEnv: 172, keyboard: 110, decay: 150, sustain: 0, release: 120, reverb: 80 }),
  like('Didgeridoo', 'Growling, breathing drone', { ...MONO, range: '32′', saw: 255, ...pulse(180, 60), noise: 20, cutoff: 146, resonance: 165, filterLfo: 110, lfoWave: 'Triangle', lfoRate: 88, attack: 40, sustain: 255, release: 60, reverb: 70 }, 'hits'),
  like('Choir voice', 'One singer going “ooh”', { ...LEGATO, ...PWM, width: 80, square: 220, noise: 14, cutoff: 126, resonance: 130, keyboard: 180, attack: 70, sustain: 240, release: 90, lfoRate: 146, pitchLfo: 30, chorus: '1', reverb: 150 }),
  like('Cat', 'Freaky: miaow', { ...MONO, range: '4′', ...pulse(200, 130), saw: 90, cutoff: 146, resonance: 170, filterEnv: 160, attack: 95, decay: 120, sustain: 40, release: 90, pitchLfo: 105, lfoWave: 'Triangle', lfoRate: 48, lfoRestart: 'On', reverb: 40 }, 'hits'),
  like('Dog', 'Freaky: small, but means it', { ...MONO, saw: 230, noise: 60, cutoff: 196, resonance: 130, filterEnv: 160, attack: 14, decay: 80, sustain: 0, release: 40, pitchLfo: 150, lfoWave: 'Inverted saw', lfoRate: 120, lfoRestart: 'On', reverb: 30, ...pulse(150) }, 'backbeat'),
  like('Cow', 'Freaky: moo', { ...MONO, range: '16′', saw: 230, ...pulse(150, 70), cutoff: 130, resonance: 130, filterEnv: 140, attack: 115, decay: 160, sustain: 100, release: 130, pitchLfo: 80, lfoWave: 'Triangle', lfoRate: 26, lfoRestart: 'On', reverb: 60 }, 'hits'),
  like('Seagull', 'Freaky: wants your chips', { ...MONO, range: '2′', saw: 200, ...pulse(120, 120), cutoff: 178, resonance: 150, filterEnv: 120, trigger: 'LFO', pitchLfo: 150, lfoWave: 'Inverted saw', lfoRate: 88, attack: 24, decay: 84, sustain: 0, release: 60, reverb: 130 }, 'hits'),
  like('Mosquito', 'Freaky: just as you fall asleep', { ...LEGATO, range: '2′', saw: 255, ...pulse(90, 190), cutoff: 225, resonance: 70, pitchLfo: 62, lfoWave: 'Random', lfoRate: 105, attack: 110, sustain: 255, release: 110, portamento: 'On', glide: 110 }, 'hits'),
  like('Steam train', 'Freaky: puffing up the hill', { ...UNISON, noise: 255, noiseColour: 'White', cutoff: 168, resonance: 90, filterEnv: 120, trigger: 'LFO', lfoWave: 'Square', lfoRate: 112, attack: 12, decay: 66, sustain: 0, release: 60, reverb: 60 }, 'hits'),
]
