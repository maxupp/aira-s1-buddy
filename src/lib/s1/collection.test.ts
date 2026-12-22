import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Collection, savedValues, type SavedSound } from './collection.svelte'
import { CC } from './parameters'
import { SOUNDBANK } from './soundbank'

const CUTOFF = 74
const own = (name: string, value = 1): SavedSound => ({ name, category: 'own', hint: '', demo: 'bass', values: [[CUTOFF, value]] })

let storage: Map<string, string>
beforeEach(() => {
  storage = new Map()
  vi.stubGlobal('localStorage', { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v) })
})

describe('own sounds and favourites', () => {
  it('are still there on the next visit', () => {
    const first = new Collection()
    first.save(own('Mine'))
    first.toggleFavourite(SOUNDBANK[0])
    const next = new Collection()
    expect(next.sounds).toEqual([own('Mine')])
    expect(next.isFavourite(SOUNDBANK[0])).toBe(true)
  })

  it('replaces a sound with the same name and keeps it a favourite', () => {
    const collection = new Collection()
    collection.save(own('Mine'))
    collection.toggleFavourite(own('Mine'))
    collection.save(own('MINE', 9))
    expect(collection.sounds).toEqual([own('MINE', 9)])
    expect(collection.isFavourite(own('MINE'))).toBe(true)
  })

  it('tells an own sound from a bank sound with the same name', () => {
    const collection = new Collection()
    collection.toggleFavourite(own(SOUNDBANK[0].name))
    expect(collection.isFavourite(SOUNDBANK[0])).toBe(false)
  })

  it('removes a sound, and is a favourite again when it is put back', () => {
    const collection = new Collection()
    collection.save(own('Mine'))
    collection.toggleFavourite(own('Mine'))
    collection.remove(own('Mine'))
    expect(collection.sounds).toEqual([])
    collection.save(own('Mine'))
    expect(collection.isFavourite(own('Mine'))).toBe(true)
  })

  it('keeps what another tab saved', () => {
    const [here, there] = [new Collection(), new Collection()]
    there.save(own('Theirs'))
    here.save(own('Mine'))
    expect(here.sounds.map((s) => s.name)).toEqual(['Theirs', 'Mine'])
  })

  it('skips damaged entries', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    storage.set('s1-buddy.collection', '{"sounds":[null,{"name":"Bad","demo":"bass","values":[[74,999]]}],"favourites":[3]}')
    expect(new Collection().sounds).toEqual([])
    storage.set('s1-buddy.collection', 'not json')
    expect(new Collection().sounds).toEqual([])
  })

  it.each([[true, true, 2], [true, false, 1], [true, undefined, 1], [undefined, undefined, 2]])(
    'saved with delay sync %s and sent with %s sends %i values',
    (saved, now, count) => {
      const sound: SavedSound = { ...own('Echo'), values: [[CUTOFF, 1], [CC.delayTime, 5]], delaySynced: saved }
      expect(savedValues(sound, now)).toHaveLength(count)
    },
  )
})
