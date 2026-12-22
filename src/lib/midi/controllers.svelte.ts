/** Which MIDI controllers play the S-1, and what their knobs do. Kept in this browser. */
import { findParameter } from '../s1/parameters'

const STORAGE_KEY = 's1-buddy.controllers'

/** A knob, fader or button. Controllers are told apart by name, because browsers renumber them. */
export interface Knob {
  controller: string
  channel: number
  cc: number
}
export interface Assignment extends Knob {
  /** The S-1 control it moves. */
  target: number
}
interface Stored {
  assignments: Assignment[]
  /** Controllers the user has switched off. */
  off: string[]
}

const isWithin = (n: unknown, low: number, high: number) => Number.isInteger(n) && Number(n) >= low && Number(n) <= high
const isAssignment = (a: Partial<Assignment> | null): a is Assignment =>
  typeof a?.controller === 'string' && isWithin(a.channel, 1, 16) && isWithin(a.cc, 0, 127) && findParameter(Number(a.target)) !== undefined
const isKnob = (a: Knob, b: Knob) => a.controller === b.controller && a.channel === b.channel && a.cc === b.cc

function read(): Stored {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    return {
      assignments: Array.isArray(saved.assignments) ? saved.assignments.filter(isAssignment) : [],
      off: Array.isArray(saved.off) ? saved.off.filter((name: unknown) => typeof name === 'string') : [],
    }
  } catch (error) {
    console.warn('Saved controllers could not be read', error)
    return { assignments: [], off: [] }
  }
}

export class Controllers {
  #stored = $state.raw(read())
  /** Whether knobs are being assigned instead of moving the sound. */
  assigning = $state(false)
  /** The S-1 control that waits for a knob. */
  target = $state<number | null>(null)
  /** Assigned last, to confirm it. */
  latest = $state.raw<Assignment | null>(null)

  get assignments(): readonly Assignment[] {
    return this.#stored.assignments
  }

  find(knob: Knob): Assignment | undefined {
    return this.assignments.find((a) => isKnob(a, knob))
  }

  startAssigning(): void {
    this.assigning = true
    this.target = null
    this.latest = null
  }

  stopAssigning(): void {
    this.assigning = false
    this.target = null
  }

  choose(target: number): void {
    this.target = target
  }

  /** Gives the chosen control to a knob. Each controller has one knob per control. */
  assign({ controller, channel, cc }: Knob): void {
    const { target } = this
    if (target === null) return
    const added = { controller, channel, cc, target }
    const others = this.assignments.filter((a) => !isKnob(a, added) && !(a.controller === controller && a.target === target))
    this.#store({ ...this.#stored, assignments: [...others, added] })
    this.latest = added
    this.target = null
  }

  remove(knob: Knob): void {
    this.#store({ ...this.#stored, assignments: this.assignments.filter((a) => !isKnob(a, knob)) })
  }

  isOn(controller: string): boolean {
    return !this.#stored.off.includes(controller)
  }

  setOn(controller: string, on: boolean): void {
    const others = this.#stored.off.filter((name) => name !== controller)
    this.#store({ ...this.#stored, off: on ? others : [...others, controller] })
  }

  #store(next: Stored): void {
    this.#stored = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch (error) {
      console.warn('Controllers could not be stored and will be forgotten', error)
    }
  }
}
