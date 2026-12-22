/** The user's own sounds and favourites, kept in this browser. */
import { DEMOS, type DemoId } from './demos'
import { CC, findParameter } from './parameters'
import type { Preset } from './preset'

const STORAGE_KEY = 's1-buddy.collection'
const OWN_PREFIX = 'own:'

export interface SavedSound {
  name: string
  category: 'own'
  hint: string
  demo: DemoId
  values: [cc: number, value: number][]
  /** Whether the delay time is a note length. Undefined when it was not known. */
  delaySynced?: boolean
}
export type BankSound = Preset | SavedSound

interface Stored {
  sounds: SavedSound[]
  favourites: string[]
}

const isMidi = (n: unknown) => Number.isInteger(n) && Number(n) >= 0 && Number(n) <= 127
const isValue = (entry: unknown) => Array.isArray(entry) && entry.length === 2 && findParameter(entry[0]) !== undefined && isMidi(entry[1])
const isSound = (s: Partial<SavedSound> | null): s is SavedSound =>
  typeof s?.name === 'string' && s.demo !== undefined && s.demo in DEMOS && Array.isArray(s.values) && s.values.every(isValue)

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Own sounds may share a name with one from the bank. */
export const soundKey = ({ category, name }: BankSound) => (category === 'own' ? OWN_PREFIX + name : name)

function read(): Stored {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    return {
      sounds: Array.isArray(saved.sounds) ? saved.sounds.filter(isSound) : [],
      favourites: Array.isArray(saved.favourites) ? saved.favourites.filter((f: unknown) => typeof f === 'string') : [],
    }
  } catch (error) {
    console.warn('Saved sounds could not be read', error)
    return { sounds: [], favourites: [] }
  }
}

/** A delay time means something else with sync on, so it only applies when both agree. */
export const savedValues = ({ values, delaySynced }: SavedSound, synthDelaySynced: boolean | undefined) =>
  values.filter(([cc]) => cc !== CC.delayTime || delaySynced === synthDelaySynced)

export class Collection {
  #stored = $state.raw(read())

  get sounds(): readonly SavedSound[] {
    return this.#stored.sounds
  }

  find(name: string): SavedSound | undefined {
    return this.sounds.find((s) => sameName(s.name, name))
  }

  /** Adds a sound, or replaces the one with the same name. */
  save(sound: SavedSound): void {
    this.#update(({ sounds, favourites }) => {
      const index = sounds.findIndex((s) => sameName(s.name, sound.name))
      if (index < 0) return { sounds: [...sounds, sound], favourites }
      const before = soundKey(sounds[index])
      return { sounds: sounds.with(index, sound), favourites: favourites.map((f) => (f === before ? soundKey(sound) : f)) }
    })
  }

  remove({ name }: SavedSound): void {
    this.#update(({ sounds, favourites }) => ({ sounds: sounds.filter((s) => s.name !== name), favourites }))
  }

  isFavourite(sound: BankSound): boolean {
    return this.#stored.favourites.includes(soundKey(sound))
  }

  toggleFavourite(sound: BankSound): void {
    const key = soundKey(sound)
    this.#update(({ sounds, favourites }) => ({
      sounds,
      favourites: favourites.includes(key) ? favourites.filter((f) => f !== key) : [...favourites, key],
    }))
  }

  /** Reads again first, so that a second tab's changes are not lost. */
  #update(change: (stored: Stored) => Stored): void {
    const next = change(read())
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    this.#stored = next
  }
}
