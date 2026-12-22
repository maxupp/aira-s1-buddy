import { chord, CLANG, LEGATO, make, MONO, pulse, PWM, RING, RING_OCTAVE, RING_UNISON, UNISON } from './shared'

const bass = make('bass', 'bass')

export const BASS = [
  bass('Sub floor', 'Pure low end', { ...MONO, sub: 255, cutoff: 139, keyboard: 60, decay: 120, sustain: 230, release: 30 }),
  bass('Acid saw', 'Squelchy 303 style', { ...MONO, saw: 255, cutoff: 117, resonance: 205, filterEnv: 194, decay: 72, sustain: 0, release: 18, amp: 'Gate', portamento: 'On', glide: 22 }, 'acid'),
  bass('Acid square', 'Hollow, rubbery 303', { ...MONO, square: 255, widthFrom: 'Manual', width: 0, cutoff: 113, resonance: 215, filterEnv: 197, decay: 64, sustain: 0, release: 18, amp: 'Gate', portamento: 'On', glide: 22 }, 'acid'),
  bass('Fat stack', 'Three-oscillator Moog style', { ...UNISON, saw: 230, square: 120, widthFrom: 'Manual', width: 40, sub: 130, cutoff: 139, resonance: 95, filterEnv: 172, decay: 100, sustain: 60, release: 35 }),
  bass('Bass pedal', 'Huge and slow, for held notes', { ...MONO, range: '32′', saw: 170, ...pulse(90, 30), cutoff: 170, resonance: 60, filterEnv: 130, attack: 8, decay: 165, sustain: 130, release: 85, mode: 'Unison' }),
  bass('Reese', 'Beating, detuned jungle bass', { ...UNISON, range: '16′', saw: 197, sub: 0, cutoff: 180, resonance: 30, filterLfo: 45, lfoRate: 40, decay: 120, sustain: 255, release: 40, chorus: '2' }),
  bass('Rubber', 'Round and bouncy, thins out as it fades', { ...MONO, square: 255, widthFrom: 'Envelope', width: 230, sub: 60, cutoff: 192, filterEnv: 80, decay: 100, sustain: 0, release: 25 }),
  bass('Juno bass', 'Warm, wide and slowly moving', { ...MONO, ...PWM, width: 170, square: 255, sub: 170, lfoRate: 70, cutoff: 158, resonance: 10, filterEnv: 60, decay: 110, sustain: 190, release: 40, chorus: '2' }),
  bass('Finger pluck', 'Short and woody', { ...MONO, saw: 255, sub: 130, cutoff: 152, filterEnv: 188, keyboard: 60, decay: 58, sustain: 0, release: 40, ...pulse(150, 60) }),
  bass('Night drive', 'Thick synthwave eighths', { ...UNISON, saw: 170, sub: 70, cutoff: 150, resonance: 55, filterEnv: 165, decay: 76, sustain: 70, release: 30, chorus: '1' }),
  bass('Organ house', 'Early nineties club, with drawbars', { ...MONO, ...pulse(190), ...chord(12, 7), cutoff: 168, filterEnv: 60, decay: 88, sustain: 0, release: 30 }),
  bass('Disco machine', 'Relentless zappy sequencer', { ...MONO, saw: 255, cutoff: 164, resonance: 150, filterEnv: 208, decay: 72, sustain: 0, release: 26, delay: 90, delayTime: '1/16', chorus: '3', ...pulse(140), mode: 'Unison' }, 'arpeggio'),
  bass('Boom', 'Long 808 style tail, tuned to the key', { ...MONO, ...RING, cutoff: RING_UNISON, keyboard: 255, filterEnv: 40, decay: 185, sustain: 0, release: 150, resonance: 236 }),
  bass('Dub weight', 'Round thump into the echo', { ...MONO, sub: 255, ...pulse(160), cutoff: 150, filterEnv: 60, decay: 72, sustain: 0, release: 60, delay: 130, delayTime: '1/8D', reverb: 80 }),
  bass('Wobble', 'Filter pumping in eighths', { ...LEGATO, saw: 255, square: 232, widthFrom: 'Manual', width: 50, sub: 255, cutoff: 151, resonance: 95, filterLfo: 165, lfoWave: 'Triangle', lfoRate: '1/8', lfoRestart: 'On', sustain: 255, release: 30 }),
  bass('Velvet', 'Pure sine that glides', { ...LEGATO, ...RING, resonance: 222, cutoff: RING_UNISON, keyboard: 255, attack: 14, sustain: 255, release: 40, portamento: 'On', glide: 45 }),
  bass('Donk', 'Bouncing Dutch pipe', { ...MONO, ...RING, ...pulse(120), cutoff: RING_OCTAVE, resonance: 235, filterEnv: 145, keyboard: 255, decay: 42, sustain: 0, release: 30 }),
  bass('Electro square', 'Bright, tight and blocky', { ...MONO, ...pulse(255), cutoff: 222, decay: 60, sustain: 150, release: 8 }),
  bass('Growler', 'Freaky: pitch shaken 70 times a second', { ...LEGATO, ...CLANG, saw: 255, sub: 180, cutoff: 196, resonance: 110, filterLfo: 60, filterEnv: 90, pitchLfo: 190, decay: 120, sustain: 170, release: 30, mode: 'Unison' }),
  bass('Drainpipe', 'Freaky: the filter rings at its own pitch', { ...MONO, square: 90, widthFrom: 'Manual', width: 210, noise: 30, cutoff: 130, resonance: 238, filterEnv: 60, keyboard: 255, decay: 62, sustain: 0, release: 40, reverb: 45 }, 'acid'),
]
