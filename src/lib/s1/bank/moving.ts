/** Hold a key and these play by themselves. Rates given as note lengths follow the S-1's tempo. */
import { chord, LEGATO, make, MONO, POLY, pulse, PWM, RETRIGGER, RING, RING_OCTAVE, RING_TWO_OCTAVES } from './shared'

const moving = make('moving', 'held')

export const MOVING = [
  moving('Bass engine', 'Sixteenths from one key', { ...MONO, ...RETRIGGER, range: '16′', saw: 255, square: 255, widthFrom: 'Envelope', width: 110, cutoff: 162, resonance: 60, filterEnv: 172, lfoRate: '1/16', decay: 46, release: 25 }),
  moving('Eighth pulse', 'Steady synth-pop chords', { ...POLY, ...RETRIGGER, saw: 0, cutoff: 150, resonance: 100, filterEnv: 145, lfoRate: '1/8', decay: 82, release: 50, chorus: 'Off', reverb: 50, square: 200, widthFrom: 'Envelope', width: 200 }, 'chords'),
  moving('Triplet roll', 'Rolling saw chords', { ...POLY, ...RETRIGGER, saw: 210, cutoff: 176, resonance: 20, filterEnv: 130, lfoRate: '1/8T', decay: 56, release: 50, chorus: '3', reverb: 70 }, 'chords'),
  moving('Heartbeat', 'Slow thump underneath', { ...MONO, ...RETRIGGER, ...RING, cutoff: 78, filterEnv: 60, lfoRate: '1/4', decay: 58, release: 60, reverb: 40 }),
  moving('Stutter gate', 'Hard cuts in sixteenths', { ...POLY, saw: 192, cutoff: 128, filterLfo: 245, lfoWave: 'Square', lfoRate: '1/16', lfoRestart: 'On', sustain: 255, release: 40, chorus: '3', reverb: 60 }, 'chords'),
  moving('Pump', 'Ducks as if a kick were there', { ...POLY, saw: 157, sub: 41, cutoff: 160, filterLfo: 150, lfoWave: 'Saw', lfoRate: '1/4', lfoRestart: 'On', sustain: 255, release: 90, chorus: '2', reverb: 70 }, 'chords'),
  moving('Dotted walker', 'Limps across the beat', { ...POLY, ...RETRIGGER, range: '4′', sub: 230, resonance: 185, cutoff: RING_TWO_OCTAVES, keyboard: 255, lfoRate: '1/8D', decay: 74, release: 70, delay: 125, delayTime: '1/8', reverb: 90 }, 'chords'),
  moving('Octave hopper', 'Jumps up and down', { ...LEGATO, ...pulse(230, 30), cutoff: 200, pitchLfo: 168, lfoWave: 'Square', lfoRate: '1/8', lfoRestart: 'On', sustain: 255, release: 30, delay: 70 }),
  moving('Random robot', 'Computer thinking out loud', { ...LEGATO, range: '16′', saw: 200, ...pulse(130, 190), cutoff: 176, resonance: 175, filterLfo: 130, pitchLfo: 175, lfoWave: 'Random', lfoRate: '1/16', lfoRestart: 'On', sustain: 255, release: 30, delay: 70, delayTime: '1/16D' }),
  moving('Rubber sequence', 'Random filter, steady beat', { ...MONO, ...RETRIGGER, saw: 255, sub: 200, cutoff: 154, resonance: 185, filterEnv: 150, filterLfo: 130, lfoWave: 'Random', lfoRate: '1/16', decay: 48, release: 25 }),
  moving('Climber', 'Keeps rising, never arrives', { ...LEGATO, saw: 255, cutoff: 205, resonance: 40, pitchLfo: 160, lfoWave: 'Saw', lfoRate: '1/2', lfoRestart: 'On', sustain: 255, release: 50, delay: 90, reverb: 70, sub: 120, ...pulse(180) }),
  moving('Rain on tin', 'Scattered metallic drops', { ...POLY, ...RETRIGGER, ...RING, keyboard: 160, cutoff: 160, filterLfo: 150, lfoWave: 'Random', lfoRate: '1/16T', decay: 44, release: 50, delay: 110, delayTime: '1/16D', reverb: 130, resonance: 205, noise: 60, saw: 60 }, 'chords'),
  moving('Slow tide', 'Filter opening bar by bar', { ...POLY, saw: 121, ...PWM, square: 47, cutoff: 158, resonance: 80, filterLfo: 140, lfoRate: '2/1', attack: 60, sustain: 255, release: 150, chorus: '2', reverb: 110 }, 'chords'),
  moving('Tick tock', 'A clock with a tune', { ...POLY, ...RETRIGGER, ...RING, cutoff: RING_OCTAVE, keyboard: 255, lfoRate: '1/8', decay: 42, release: 50, delay: 90, delayTime: '1/8D', reverb: 70, resonance: 218 }, 'chords'),
  moving('Rave machine', 'Minor stabs on repeat', { ...MONO, ...RETRIGGER, saw: 240, ...pulse(120), ...chord(3, 7, 12), cutoff: 160, resonance: 60, filterEnv: 155, lfoRate: '1/8D', decay: 78, release: 50, reverb: 80, delay: 60 }),
  moving('Typewriter', 'Freaky: writing a very odd letter', { ...MONO, ...RETRIGGER, noise: 255, noiseColour: 'White', cutoff: 178, resonance: 200, filterLfo: 160, lfoWave: 'Random', lfoRate: '1/16', decay: 16, release: 12, reverb: 40 }),
  moving('Factory floor', 'Freaky: machines out of step', { ...MONO, ...RETRIGGER, ...pulse(200, 120), noise: 160, ...chord(1, 6), range: '16′', cutoff: 150, resonance: 170, filterEnv: 190, filterLfo: 120, lfoWave: 'Random', lfoRate: '1/8', decay: 60, release: 55, reverb: 120 }),
  moving('Insect swarm', 'Freaky: far too many wings', { ...POLY, saw: 207, cutoff: 200, resonance: 120, pitchLfo: 90, filterLfo: 120, lfoWave: 'Triangle', lfoSpeed: 'Fast', lfoRate: 120, attack: 60, sustain: 255, release: 120, reverb: 90 }, 'chords'),
  moving('Clockwork', 'Freaky: held chords tick by themselves', { ...POLY, square: 242, widthFrom: 'Manual', width: 130, saw: 104, cutoff: 128, resonance: 185, filterEnv: 184, keyboard: 200, trigger: 'LFO', lfoRate: '1/8', decay: 62, sustain: 0, release: 80, delay: 120, delayTime: '1/8D', reverb: 120 }, 'chords'),
  moving('Bubble tank', 'Freaky: random filter blips', { ...POLY, saw: 63, square: 71, widthFrom: 'Manual', width: 80, cutoff: 162, resonance: 190, filterLfo: 170, keyboard: 80, lfoWave: 'Random', lfoRate: '1/16', attack: 60, sustain: 235, release: 170, delay: 105, delayTime: '1/8D', reverb: 130 }, 'chords'),
]
