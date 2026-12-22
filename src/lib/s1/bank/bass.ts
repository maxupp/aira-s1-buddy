import { LEGATO, make, MONO, pulse, RING, RING_OCTAVE, UNISON } from './shared'

const bass = make('bass', 'bass')

export const BASS = [
  bass('Sub floor', 'Pure low end', { ...MONO, sub: 255, cutoff: 139, keyboard: 60, decay: 120, sustain: 230, release: 30 }),
  bass('Acid saw', 'Squelchy 303 style', { ...MONO, saw: 255, cutoff: 117, resonance: 205, filterEnv: 194, decay: 72, sustain: 0, release: 18, amp: 'Gate', portamento: 'On', glide: 22 }, 'acid'),
  bass('Acid square', 'Hollow, rubbery 303', { ...MONO, square: 255, widthFrom: 'Manual', width: 0, cutoff: 113, resonance: 215, filterEnv: 197, decay: 64, sustain: 0, release: 18, amp: 'Gate', portamento: 'On', glide: 22 }, 'acid'),
  bass('Fat stack', 'Three-oscillator Moog style', { ...UNISON, saw: 230, square: 120, widthFrom: 'Manual', width: 40, sub: 130, cutoff: 139, resonance: 45, filterEnv: 155, decay: 115, sustain: 60, release: 35 }),
  bass('Bass pedal', 'Huge and slow, for held notes', { ...MONO, range: '16′', saw: 255, square: 200, widthFrom: 'Manual', width: 30, cutoff: 155, resonance: 25, filterEnv: 100, attack: 8, decay: 150, sustain: 160, release: 85 }),
  bass('Reese', 'Beating, detuned jungle bass', { ...UNISON, range: '16′', saw: 255, sub: 0, cutoff: 180, resonance: 30, filterLfo: 45, lfoRate: 40, decay: 120, sustain: 255, release: 40, chorus: '2' }),
  bass('Rubber', 'Round and bouncy SH-101', { ...MONO, square: 255, widthFrom: 'Manual', width: 70, sub: 220, cutoff: 155, resonance: 45, filterEnv: 185, decay: 100, sustain: 25, release: 25 }),
  bass('Juno bass', 'Warm with chorus', { ...MONO, saw: 190, square: 150, widthFrom: 'Manual', width: 60, sub: 180, cutoff: 144, resonance: 20, filterEnv: 130, decay: 105, sustain: 80, release: 30, chorus: '1' }),
  bass('Finger pluck', 'Short and woody', { ...MONO, square: 255, widthFrom: 'Manual', width: 120, saw: 160, sub: 200, cutoff: 160, resonance: 35, filterEnv: 203, keyboard: 60, decay: 85, sustain: 12, release: 28 }),
  bass('Night drive', 'Synthwave eighths', { ...MONO, saw: 245, square: 200, widthFrom: 'Manual', width: 20, sub: 180, cutoff: 147, resonance: 35, filterEnv: 190, decay: 88, sustain: 15, release: 30, chorus: '1', reverb: 20 }),
  bass('Organ house', 'Early nineties club', { ...MONO, square: 255, widthFrom: 'Manual', width: 0, sub: 255, cutoff: 175, resonance: 10, filterEnv: 107, keyboard: 90, decay: 90, sustain: 0, release: 30 }),
  bass('Disco machine', 'Relentless sequencer pulse', { ...MONO, saw: 255, sub: 160, cutoff: 165, resonance: 45, filterEnv: 205, decay: 95, sustain: 0, release: 26, delay: 70, delayTime: '1/16', square: 220, widthFrom: 'Manual', width: 0 }, 'arpeggio'),
  bass('Boom', 'Long 808 style tail', { ...MONO, sub: 255, cutoff: 140, resonance: 15, filterEnv: 80, decay: 195, sustain: 0, release: 165 }),
  bass('Dub weight', 'Deep, with echo', { ...MONO, sub: 255, square: 130, widthFrom: 'Manual', width: 0, cutoff: 135, filterEnv: 80, decay: 110, sustain: 150, release: 45, delay: 75, delayTime: '1/8D', reverb: 35 }),
  bass('Wobble', 'Filter pumping in eighths', { ...LEGATO, saw: 220, square: 200, widthFrom: 'Manual', width: 50, sub: 220, cutoff: 151, resonance: 95, filterLfo: 165, lfoWave: 'Triangle', lfoRate: '1/8', lfoRestart: 'On', sustain: 255, release: 30 }),
  bass('Velvet', 'Smooth and barely there', { ...LEGATO, ...pulse(230), sub: 200, cutoff: 126, keyboard: 60, attack: 8, sustain: 235, release: 40, glide: 35 }),
  bass('Donk', 'Bouncing Dutch pipe', { ...MONO, ...RING, ...pulse(120), cutoff: RING_OCTAVE, resonance: 235, filterEnv: 145, keyboard: 255, decay: 60, sustain: 0, release: 35 }),
  bass('Electro square', 'Tight and blocky', { ...MONO, ...pulse(255), sub: 210, cutoff: 176, resonance: 30, filterEnv: 100, decay: 82, sustain: 90, release: 15 }),
  bass('Growler', 'Freaky: filter shaken at audio speed', { ...LEGATO, saw: 255, sub: 230, noise: 25, cutoff: 172, resonance: 80, filterLfo: 130, filterEnv: 90, lfoWave: 'Square', lfoSpeed: 'Fast', lfoRate: 110, decay: 120, sustain: 170, release: 30 }),
  bass('Drainpipe', 'Freaky: the filter rings at its own pitch', { ...MONO, square: 90, widthFrom: 'Manual', width: 210, noise: 30, cutoff: 130, resonance: 238, filterEnv: 60, keyboard: 255, decay: 62, sustain: 0, release: 40, reverb: 45 }, 'acid'),
]
