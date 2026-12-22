import { chord, CLANG, LEGATO, make, MONO, pulse, PWM, RING, RING_OCTAVE_DOWN, UNISON } from './shared'

const bass = make('bass', 'bass')

export const BASS = [
  bass('Sub floor', 'Pure low end', { ...MONO, sub: 255, cutoff: 139, keyboard: 60, decay: 120, sustain: 230, release: 30 }),
  bass('Acid saw', 'Squelchy 303 style with weight', { ...MONO, saw: 255, sub: 255, cutoff: 130, resonance: 170, filterEnv: 176, decay: 72, sustain: 0, release: 18, amp: 'Gate', portamento: 'On', glide: 22 }, 'acid'),
  bass('Acid square', 'Hollow, rubbery 303', { ...MONO, ...pulse(255), sub: 255, cutoff: 126, resonance: 160, filterEnv: 186, decay: 60, sustain: 0, release: 18, amp: 'Gate', portamento: 'On', glide: 22 }, 'acid'),
  bass('Fat stack', 'Three-oscillator Moog style', { ...UNISON, saw: 230, square: 120, widthFrom: 'Manual', width: 40, sub: 130, cutoff: 139, resonance: 95, filterEnv: 172, decay: 100, sustain: 60, release: 35 }),
  bass('Bass pedal', 'Huge, smooth and slow', { ...MONO, saw: 200, sub: 255, cutoff: 130, filterEnv: 70, attack: 8, decay: 150, sustain: 170, release: 85, chorus: '1' }),
  bass('Reese', 'Beating, detuned jungle bass', { ...UNISON, range: '16′', saw: 200, sub: 60, cutoff: 166, resonance: 10, sustain: 255, release: 40, chorus: '1' }),
  bass('Rubber', 'Bouncy, with a thin bite that rounds out', { ...MONO, square: 220, widthFrom: 'Envelope', width: 230, sub: 220, cutoff: 180, filterEnv: 80, decay: 100, sustain: 0, release: 25 }),
  bass('Juno bass', 'Warm, wide and slowly moving', { ...MONO, ...PWM, width: 170, square: 255, sub: 170, lfoRate: 70, cutoff: 158, resonance: 10, filterEnv: 60, decay: 110, sustain: 190, release: 40, chorus: '2' }),
  bass('Finger pluck', 'Short and woody', { ...MONO, saw: 255, sub: 130, cutoff: 152, filterEnv: 188, keyboard: 60, decay: 58, sustain: 0, release: 40, square: 150, widthFrom: 'Envelope', width: 190 }),
  bass('Night drive', 'Thick synthwave eighths', { ...UNISON, saw: 170, sub: 70, cutoff: 150, resonance: 55, filterEnv: 165, decay: 76, sustain: 70, release: 30, chorus: '1' }),
  bass('Organ house', 'Early nineties club, with drawbars', { ...MONO, ...pulse(190), ...chord(-12, 12), cutoff: 164, filterEnv: 60, decay: 88, sustain: 0, release: 30 }),
  bass('Disco machine', 'Relentless sequencer pulse', { ...MONO, saw: 255, sub: 255, cutoff: 148, resonance: 60, filterEnv: 185, decay: 64, sustain: 0, release: 26, delay: 60, delayTime: '1/16', chorus: '3' }),
  bass('Boom', 'Deep, steady 808 style tail', { ...MONO, ...RING, cutoff: RING_OCTAVE_DOWN, keyboard: 255, decay: 165, sustain: 0, release: 140 }),
  bass('Dub weight', 'Round thump into the echo', { ...MONO, sub: 255, ...pulse(160), cutoff: 150, filterEnv: 60, decay: 72, sustain: 0, release: 60, delay: 130, delayTime: '1/8D', reverb: 80 }),
  bass('Wobble', 'Filter pumping in eighths', { ...LEGATO, saw: 255, square: 232, widthFrom: 'Manual', width: 50, sub: 255, cutoff: 151, resonance: 95, filterLfo: 165, lfoWave: 'Triangle', lfoRate: '1/8', lfoRestart: 'On', sustain: 255, release: 30 }),
  bass('Velvet', 'Pure low sine that glides', { ...LEGATO, ...RING, resonance: 240, cutoff: RING_OCTAVE_DOWN, keyboard: 255, attack: 14, sustain: 255, release: 40, portamento: 'On', glide: 45 }),
  bass('Donk', 'Hard, bouncy knock over a low thump', { ...UNISON, sub: 255, ...pulse(200), cutoff: 128, resonance: 60, filterEnv: 185, decay: 50, sustain: 0, release: 40 }),
  bass('Electro square', 'Bright, tight and blocky', { ...MONO, range: '16′', ...pulse(255), cutoff: 214, decay: 60, sustain: 150, release: 8 }),
  bass('Growler', 'Freaky: pitch shaken 70 times a second', { ...LEGATO, ...CLANG, saw: 255, sub: 180, cutoff: 196, resonance: 110, filterLfo: 60, filterEnv: 90, pitchLfo: 190, decay: 120, sustain: 170, release: 30, mode: 'Unison' }),
  bass('Drainpipe', 'Freaky: a low note with a pipe whistling on top', { ...UNISON, sub: 255, ...pulse(80), cutoff: 132, resonance: 160, filterEnv: 60, keyboard: 255, decay: 80, sustain: 0, release: 40, reverb: 35 }, 'acid'),
]
