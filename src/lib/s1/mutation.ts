/** Random changes to a sound that are easy to hear but keep its pitch and its kind. */
import { CC, CC_MAX } from './parameters'

type CcValue = [cc: number, value: number]

const CHANCE = 0.6
const MIN_CHANGES = 4
/** The largest step for each control. The smallest is a third of it. */
const MAX_STEPS = new Map<number, number>([
  [CC.cutoff, 18], [CC.resonance, 24], [CC.filterEnvelope, 24], [CC.filterLfo, 24], [CC.lfoRate, 20],
  [CC.pulseWidth, 40], [CC.square, 30], [CC.saw, 30], [CC.sub, 30], [CC.noise, 15],
  [CC.attack, 16], [CC.decay, 22], [CC.sustain, 35], [CC.release, 22],
  [CC.delayLevel, 30], [CC.reverbLevel, 30], [CC.reverbTime, 20],
])
const FILTER: readonly number[] = [CC.cutoff, CC.resonance, CC.filterEnvelope, CC.filterLfo]
const SOURCES: readonly number[] = [CC.square, CC.saw, CC.sub, CC.noise]
/** What may be switched on when it is off, and how far. */
const WAKES: readonly number[] = [CC.square, CC.saw, CC.sub, CC.pulseWidth, CC.filterLfo, CC.delayLevel, CC.reverbLevel]
const WAKE_CHANCE = 0.2
const [WAKE_MIN, WAKE_MAX] = [25, 60]
/** From here the filter rings, so its settings decide the pitch. */
const RINGING_RESONANCE = 90
/** Below this most sounds go silent. */
const LOWEST_CUTOFF = 40

function limits(cc: number, value: number): [low: number, high: number] {
  if (SOURCES.includes(cc)) return [Math.ceil(value / 2), CC_MAX]
  if (cc === CC.cutoff) return [Math.min(value, LOWEST_CUTOFF), CC_MAX]
  return [1, cc === CC.resonance ? RINGING_RESONANCE - 1 : CC_MAX]
}

const between = (min: number, max: number, random: () => number) => min + Math.floor(random() * (max - min + 1))

function step(cc: number, value: number, random: () => number): number {
  const max = MAX_STEPS.get(cc)!
  const size = between(Math.ceil(max / 3), max, random)
  const [low, high] = limits(cc, value)
  const moved = value + (random() < 0.5 ? -size : size)
  // Turn round at the ends, so that a change is never lost.
  const turned = moved < low || moved > high ? 2 * value - moved : moved
  return Math.min(high, Math.max(low, turned))
}

/** Controls that would make no difference, or would put the sound out of tune. */
function skippedControls(current: ReadonlyMap<number, number>): Set<number> {
  const off = (cc: number) => current.get(cc) === 0
  return new Set([
    ...((current.get(CC.resonance) ?? 0) >= RINGING_RESONANCE ? FILTER : []),
    ...(current.get(CC.lfoSync) ? [CC.lfoRate] : []),
    ...(off(CC.square) ? [CC.pulseWidth] : []),
    ...(off(CC.reverbLevel) ? [CC.reverbTime] : []),
  ])
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  return items.map((item) => ({ item, order: random() })).sort((a, b) => a.order - b.order).map(({ item }) => item)
}

/** Returns the values that change. */
export function mutate(values: readonly CcValue[], random: () => number = Math.random): CcValue[] {
  const skipped = skippedControls(new Map(values))
  const usable = values.filter(([cc]) => MAX_STEPS.has(cc) && !skipped.has(cc))
  const active = shuffled(usable.filter(([, value]) => value > 0), random)
  const count = Math.max(MIN_CHANGES, Math.round(active.length * CHANCE))
  const moved = active.slice(0, count).map(([cc, value]): CcValue => [cc, step(cc, value, random)])
  const woken = usable
    .filter(([cc, value]) => value === 0 && WAKES.includes(cc) && random() < WAKE_CHANCE)
    .map(([cc]): CcValue => [cc, between(WAKE_MIN, WAKE_MAX, random)])
  return [...moved, ...woken]
}
