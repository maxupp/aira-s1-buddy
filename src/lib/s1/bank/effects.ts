import { chord, make, MONO, pulse, RING, UNISON } from './shared'

const effect = make('effects', 'hits')

export const EFFECTS = [
  effect('Noise riser', 'Hold for the build-up', { ...MONO, noise: 95, noiseColour: 'White', cutoff: 120, resonance: 120, filterEnv: 240, attack: 255, sustain: 255, release: 90, reverb: 120 }),
  effect('Tonal riser', 'Hold for a rising wall', { ...UNISON, saw: 169, cutoff: 110, resonance: 130, filterEnv: 232, attack: 250, sustain: 255, release: 80, chorus: '3', reverb: 100 }),
  effect('Downfall', 'Long drop after the break', { ...MONO, noise: 255, saw: 0, cutoff: 128, resonance: 185, filterEnv: 245, decay: 235, sustain: 0, release: 230, reverb: 140 }),
  effect('Reverse hit', 'Swells, then stops dead', { ...UNISON, saw: 105, noise: 29, cutoff: 118, filterEnv: 225, attack: 205, sustain: 255, release: 0, reverb: 70 }),
  effect('Impact', 'Cinematic low boom', { ...MONO, noise: 255, noiseColour: 'Pink', cutoff: 128, filterEnv: 150, decay: 145, sustain: 0, release: 150, reverb: 220, reverbTime: 250, resonance: 60, sub: 255 }),
  effect('Explosion', 'Debris everywhere', { ...MONO, noise: 255, noiseColour: 'Pink', sub: 200, cutoff: 112, resonance: 30, filterEnv: 225, decay: 205, sustain: 0, release: 205, reverb: 170 }),
  effect('Thunder', 'Rolling in the distance', { ...MONO, noise: 255, noiseColour: 'Pink', cutoff: 156, resonance: 60, filterEnv: 120, filterLfo: 130, lfoWave: 'Random', lfoRate: 130, attack: 30, decay: 210, sustain: 0, release: 225, reverb: 220, reverbTime: 250 }),
  effect('Wind', 'Gusts and whistles', { ...MONO, noise: 129, cutoff: 158, resonance: 215, filterLfo: 100, lfoWave: 'Random', lfoRate: 46, attack: 150, sustain: 255, release: 190, reverb: 120 }),
  effect('Siren', 'Slow two-way wail', { ...MONO, range: '4′', ...pulse(200, 40), cutoff: 205, pitchLfo: 165, lfoWave: 'Triangle', lfoRate: 46, sustain: 255, release: 60, reverb: 90 }),
  effect('Police', 'Quick and urgent', { ...MONO, range: '4′', saw: 255, cutoff: 200, resonance: 50, pitchLfo: 160, lfoWave: 'Triangle', lfoRate: 118, sustain: 255, release: 40, reverb: 60, ...pulse(180) }),
  effect('Alarm', 'Two notes, no mercy', { ...MONO, range: '4′', ...pulse(194), cutoff: 220, pitchLfo: 140, lfoWave: 'Square', lfoRate: 92, sustain: 255, release: 15 }),
  effect('Telephone', 'Old bell on a desk', { ...MONO, ...pulse(200), ...chord(4), range: '2′', cutoff: 215, resonance: 90, pitchLfo: 90, lfoWave: 'Square', lfoRate: 212, sustain: 255, release: 60, reverb: 50 }),
  effect('Sonar', 'Submarine ping', { ...MONO, ...RING, cutoff: 176, keyboard: 0, decay: 135, sustain: 0, release: 150, delay: 120, delayTime: '1/4', reverb: 215, reverbTime: 245, resonance: 225 }),
  effect('Helicopter', 'Chopping overhead', { ...MONO, noise: 255, noiseColour: 'Pink', sub: 255, cutoff: 164, filterEnv: 140, trigger: 'LFO', lfoWave: 'Square', lfoRate: 172, decay: 48, sustain: 0, release: 40 }),
  effect('Flying saucer', 'Wobbling out of the sky', { ...MONO, range: '4′', ...pulse(190), cutoff: 150, resonance: 120, keyboard: 60, pitchLfo: 125, lfoWave: 'Triangle', lfoRate: 168, attack: 90, sustain: 255, release: 150, delay: 90, reverb: 140 }),
  effect('Laser gun', 'Rapid arcade fire', { ...MONO, ...RING, resonance: 214, cutoff: 176, filterLfo: 215, lfoWave: 'Inverted saw', lfoRate: 162, lfoRestart: 'On', sustain: 255, release: 40, delay: 40 }),
  effect('Teleport', 'Scattered and reassembled', { ...MONO, range: '4′', ...pulse(229, 60), noise: 76, cutoff: 130, resonance: 190, filterEnv: 205, pitchLfo: 175, lfoWave: 'Saw', lfoRate: 200, attack: 120, decay: 150, sustain: 60, release: 140, delay: 130, delayTime: '1/16', reverb: 160 }),
  effect('Power down', 'Everything winds to a halt', { ...UNISON, range: '16′', saw: 255, cutoff: 104, resonance: 150, filterEnv: 240, decay: 220, sustain: 0, release: 215, reverb: 80 }),
  effect('Geiger counter', 'Random clicks', { ...MONO, noise: 255, noiseColour: 'White', cutoff: 235, resonance: 60, filterLfo: 255, lfoWave: 'Random', lfoRate: 205, trigger: 'LFO', decay: 18, sustain: 0, release: 5 }),
  effect('Bubbles', 'A pot on the boil', { ...MONO, ...RING, cutoff: 150, filterEnv: 90, filterLfo: 140, lfoWave: 'Random', lfoRate: 170, trigger: 'LFO', attack: 12, decay: 34, sustain: 0, release: 30, reverb: 60, resonance: 230 }),
]
