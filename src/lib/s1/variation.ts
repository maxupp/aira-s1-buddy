/** Small random changes to a sound that keep its character. */
import { CC, CC_MAX } from './parameters'

type CcValue = [cc: number, value: number]

const MAX_STEP = 12
const CHANCE = 0.5
/** From here the filter rings, so its settings decide the pitch. */
const RINGING_RESONANCE = 90
const FILTER = [CC.cutoff, CC.resonance, CC.filterEnvelope, CC.filterLfo]
const VARIED = new Set<number>([
  ...FILTER, CC.lfoRate, CC.pulseWidth, CC.square, CC.saw, CC.sub, CC.noise,
  CC.attack, CC.decay, CC.sustain, CC.release, CC.delayLevel, CC.reverbLevel, CC.reverbTime,
])

function step(value: number, random: () => number): number {
  const size = 1 + Math.floor(random() * MAX_STEP)
  const moved = value + (random() < 0.5 ? -size : size)
  // Turn round at the ends. Nothing is switched off entirely.
  return moved >= 1 && moved <= CC_MAX ? moved : 2 * value - moved
}

/** Returns the values that change. Whatever is at zero stays off. */
export function vary(values: readonly CcValue[], random: () => number = Math.random): CcValue[] {
  const current = new Map(values)
  const rings = (current.get(CC.resonance) ?? 0) >= RINGING_RESONANCE
  const skipped = new Set<number>([...(rings ? FILTER : []), ...(current.get(CC.lfoSync) ? [CC.lfoRate] : [])])
  const candidates = values.filter(([cc, value]) => VARIED.has(cc) && !skipped.has(cc) && value > 0)
  const picked = candidates.filter(() => random() < CHANCE)
  const chosen = picked.length ? picked : candidates.slice(0, 1)
  return chosen.map(([cc, value]) => [cc, step(value, random)])
}
