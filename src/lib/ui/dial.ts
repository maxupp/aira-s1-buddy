/** Geometry and value handling shared by the knobs and curves. */
const SWEEP = 270
const START_ANGLE = -135
/** Pixels of vertical drag from one end of a control to the other. */
export const DRAG_TRAVEL = 170
const FINE_FACTOR = 0.15

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
export const fraction = (value: number, min: number, max: number) => (max > min ? clamp((value - min) / (max - min), 0, 1) : 0)

/** A point on the dial, whose centre is 0,0. Fraction 0 is bottom left, 1 is bottom right. */
export function dialPoint(at: number, radius: number): [x: number, y: number] {
  const angle = ((START_ANGLE + at * SWEEP) * Math.PI) / 180
  return [radius * Math.sin(angle), -radius * Math.cos(angle)]
}

export function dialArc(from: number, to: number, radius: number): string {
  const [a, b] = from < to ? [from, to] : [to, from]
  const large = (b - a) * SWEEP > 180 ? 1 : 0
  return `M${dialPoint(a, radius).map((n) => n.toFixed(2))}A${radius} ${radius} 0 ${large} 1 ${dialPoint(b, radius).map((n) => n.toFixed(2))}`
}

/** Finds the value whose displayed text is, or comes closest to, what was typed. */
export function parseTyped(text: string, min: number, max: number, format: (value: number) => string): number | null {
  const wanted = text.trim().replace('−', '-').toLowerCase()
  if (!wanted) return null
  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  const exact = values.find((value) => format(value).toLowerCase() === wanted)
  if (exact !== undefined) return exact
  const number = Number(wanted)
  if (!Number.isFinite(number)) return null
  const distance = (value: number) => Math.abs(Number(format(value)) - number)
  const numeric = values.filter((value) => Number.isFinite(distance(value)))
  return numeric.length ? numeric.reduce((best, value) => (distance(value) < distance(best) ? value : best)) : null
}

/** Follows a pointer until it is released. Holding Shift slows it down. Distances are in pixels; up is negative. */
export function trackDrag(event: PointerEvent, onmove: (dx: number, dy: number) => void): void {
  if (event.button !== 0) return
  const target = event.currentTarget as Element
  let [x, y, dx, dy] = [event.clientX, event.clientY, 0, 0]
  target.setPointerCapture(event.pointerId)
  const move = (next: Event) => {
    const { clientX, clientY, shiftKey } = next as PointerEvent
    const scale = shiftKey ? FINE_FACTOR : 1
    dx += (clientX - x) * scale
    dy += (clientY - y) * scale
    ;[x, y] = [clientX, clientY]
    onmove(dx, dy)
  }
  const stop = new AbortController()
  target.addEventListener('pointermove', move, { signal: stop.signal })
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    target.addEventListener(end, () => stop.abort(), { signal: stop.signal })
  }
}
