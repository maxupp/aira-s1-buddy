import { SvelteSet } from 'svelte/reactivity'
import { Controllers, type Assignment } from './midi/controllers.svelte'
import { S1Link } from './midi/link.svelte'
import { encode, type MidiMessage } from './midi/message'
import { blankPatternText } from './prm/blank'
import { PrmDocument } from './prm/document'
import { writePatterns } from './prm/export'
import { loadLibrary, saveLibrary } from './prm/library'
import { slotFromFileName } from './prm/slots'
import { ClockSender, TempoMeter } from './s1/clock'
import { Collection, savedValues, type BankSound } from './s1/collection.svelte'
import type { PlaybackEvent } from './s1/playback'
import { Player } from './s1/player.svelte'
import { demoPattern, type DemoId } from './s1/demos'
import { initSound, initValue } from './s1/init'
import { presetValues } from './s1/preset'
import { CC, findParameter } from './s1/parameters'
import { controlValue, takesOver } from './s1/takeover'
import { mutate } from './s1/mutation'
import { applyLive, patternValues, soundFromPattern, storeLiveSound, unknownSound, withBackup } from './s1/sound'

const SETTINGS_KEY = 's1-buddy.settings'
const DEFAULT_CHANNELS = { synth: 3, program: 16 }
const VELOCITY = 100
const UNDO_LIMIT = 200
const DEFAULT_BPM = 120
const DEFAULT_DEMO: DemoId = 'bass'
/** Played by hand, so they reach the S-1 without being assigned. */
const PASSED_ON: readonly number[] = [CC.modWheel, CC.hold]
/** A knob that rests this long starts a new undo step. */
const KNOB_REST_MS = 800
/** Pattern files store hundredths of a bpm. */
const TEMPO_SCALE = 100

type CcValue = [cc: number, value: number]
type Snapshot = { slot: number; doc: PrmDocument | undefined } | { sound: CcValue[]; origin: Origin }

/** The sound as it was chosen or last kept, to compare edits with. */
interface Origin {
  /** The sound bank entry it came from. */
  preset: BankSound | null
  values: ReadonlyMap<number, number>
}
const UNKNOWN_ORIGIN: Origin = { preset: null, values: new Map() }

function loadChannels(): typeof DEFAULT_CHANNELS {
  const valid = (n: unknown): n is number => Number.isInteger(n) && Number(n) >= 1 && Number(n) <= 16
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}')
    return {
      synth: valid(saved.synth) ? saved.synth : DEFAULT_CHANNELS.synth,
      program: valid(saved.program) ? saved.program : DEFAULT_CHANNELS.program,
    }
  } catch (error) {
    console.warn('Saved settings could not be read, using defaults', error)
    return { ...DEFAULT_CHANNELS }
  }
}

class Editor {
  readonly link = new S1Link({
    receive: (message, time) => this.#receive(message, time),
    changed: () => this.#forgetSound(),
    control: (controller, message, time) => this.#control(controller, message, time),
    controllerLost: () => this.releaseNotes(),
  })
  readonly controllers = new Controllers()
  /** Where each controller knob is, and the value it last gave. */
  readonly #knobs = new Map<string, { position: number; given?: number; time: number; gesture: symbol }>()
  /** An assigned knob that has not reached its control's value yet. */
  waiting = $state.raw<{ cc: number; turn: 'up' | 'down' } | null>(null)
  /** Plays the edited pattern from the browser, using the S-1 as the sound source. */
  readonly player = new Player({
    pattern: () => this.pattern,
    send: (event, time) => this.link.send(this.#encodeEvent(event), time),
    finished: (movedCcs, bent, time) => this.#settleMotion(movedCcs, bent, time),
  })
  /** Plays a demo loop, to hear a sound without needing a pattern. */
  readonly demo = new Player({
    pattern: () => this.#demoPattern,
    send: (event, time) => this.link.send(this.#encodeEvent(event), time),
    finished: () => {},
  })
  #origin = $state.raw(UNKNOWN_ORIGIN)
  readonly preset = $derived(this.#origin.preset)
  /** The edited values, while the original is heard instead. */
  #aside = $state.raw<CcValue[] | null>(null)
  /** What to do once the user agrees to discard their changes to the sound. */
  leaving = $state.raw<(() => void) | null>(null)
  /** What mutations start from, so that trying many does not drift away. */
  #mutationBase: CcValue[] | undefined
  readonly collection = new Collection()
  /** Null picks the demo that suits the sound. */
  demoChoice = $state<DemoId | null>(null)
  readonly demoId = $derived<DemoId>(this.demoChoice ?? this.preset?.demo ?? DEFAULT_DEMO)
  #demoBpm = $state<number | undefined>()
  readonly #demoPattern = $derived(demoPattern(this.demoId, this.#demoBpm))
  readonly #tempo = new TempoMeter()
  readonly #clock = new ClockSender(() => this.#bpm, (time) => this.link.send(encode.clock(), time))
  channels = $state(loadChannels())
  sound = $state(unknownSound())
  slot = $state<number | null>(null)
  playing = $state(false)
  /** The control moved last, on either side. */
  touched = $state<number | null>(null)
  patterns = $state.raw(new Map<number, PrmDocument>())
  importProblems = $state<string[]>([])
  clipboard = $state.raw<PrmDocument | null>(null)
  /** What each slot holds on the S-1, as far as we know. */
  #stored = $state.raw(new Map<number, string>())
  #exported = $state.raw(new Map<number, string>())
  #undo = $state.raw<Snapshot[]>([])
  #redo = $state.raw<Snapshot[]>([])
  #gesture: symbol | undefined
  /** Notes that are sounding. */
  readonly held = new SvelteSet<number>()
  /** Whether keys keep sounding until they are pressed again. */
  hold = $state(false)

  get pattern(): PrmDocument | undefined {
    return this.slot === null ? undefined : this.patterns.get(this.slot)
  }

  get canSendSound(): boolean {
    return this.link.status === 'connected' && patternValues(this.sound).length > 0
  }

  /** Patterns that differ from the S-1 and so need a restore. */
  readonly changed = $derived([...this.patterns].filter(([slot, doc]) => this.#stored.get(slot) !== doc.toString()))
  readonly hasUnsavedWork = $derived(this.changed.some(([slot, doc]) => this.#exported.get(slot) !== doc.toString()))
  readonly canUndo = $derived(this.#undo.length > 0)
  readonly canRedo = $derived(this.#redo.length > 0)

  readonly #edits = $derived(
    patternValues(this.sound).filter(([cc, value]) => this.sound.values[cc]?.source === 'live' && this.#origin.values.get(cc) !== value),
  )
  readonly comparing = $derived(this.#aside !== null)
  readonly edited = $derived(this.comparing || this.#edits.length > 0)
  readonly #comparable = $derived(this.#edits.filter(([cc]) => this.#origin.values.has(cc)))
  readonly canCompare = $derived(this.comparing || this.#comparable.length > 0)

  /** Switches between the sound as it was chosen and the edited one. */
  hearOriginal(original: boolean): void {
    if (original === this.comparing || this.link.status !== 'connected') return
    if (original) {
      const edits = this.#comparable
      if (!edits.length) return
      this.#aside = edits
      this.#sendValues(edits.map(([cc]) => [cc, this.#origin.values.get(cc)!]))
    } else {
      const edits = this.#aside ?? []
      this.#aside = null
      this.#sendValues(edits)
    }
    this.touched = null
  }

  /** Changing the original starts a new edit. The edits set aside stay within reach of undo. */
  #editOriginal(): void {
    if (!this.#aside) return
    this.#undo = [...this.#undo, { sound: this.#aside, origin: this.#origin }].slice(-UNDO_LIMIT)
    this.#aside = null
  }

  /** Takes the current sound as the one that later edits are compared with. */
  #setOrigin(preset: BankSound | null): void {
    this.#origin = { preset, values: new Map(patternValues(this.sound)) }
    this.#mutationBase = undefined
  }

  /** Runs at once, or after the user agrees when changes to the sound would be lost. */
  #leaveSound(go: () => void): void {
    if (this.edited) this.leaving = go
    else go()
  }

  /** Like leaving, for changes that undo can bring back. Mutations are quick tries, so they do not need asking about. */
  #swapSound(go: () => void): void {
    if (!this.#onlyMutated) {
      this.#leaveSound(go)
      return
    }
    this.hearOriginal(false)
    go()
  }

  get #onlyMutated(): boolean {
    const { values } = this.#origin
    return this.#mutationBase?.every(([cc, value]) => values.get(cc) === value) ?? false
  }

  discardAndLeave(): void {
    const go = this.leaving
    this.leaving = null
    this.hearOriginal(false)
    go?.()
  }

  stay(): void {
    this.leaving = null
  }

  /** Changes the current pattern. Edits that share a gesture, such as one drag, undo together. */
  edit(change: (doc: PrmDocument) => void, gesture?: symbol): void {
    const { slot, pattern } = this
    if (slot === null || !pattern) return
    const doc = pattern.clone()
    change(doc)
    if (doc.toString() === pattern.toString()) return
    this.#replace(slot, doc, gesture)
  }

  undo(): void {
    this.#travel(this.#undo.at(-1), (snapshot) => {
      this.#undo = this.#undo.slice(0, -1)
      this.#redo = [...this.#redo, this.#current(snapshot)]
    })
  }

  redo(): void {
    this.#travel(this.#redo.at(-1), (snapshot) => {
      this.#redo = this.#redo.slice(0, -1)
      this.#undo = [...this.#undo, this.#current(snapshot)]
    })
  }

  #travel(snapshot: Snapshot | undefined, step: (snapshot: Snapshot) => void): void {
    if (!snapshot) return
    const go = () => {
      this.hearOriginal(false)
      step(snapshot)
      this.#apply(snapshot)
    }
    if ('sound' in snapshot || snapshot.slot === this.slot) go()
    else this.#leaveSound(go)
  }

  copyPattern(): void {
    this.clipboard = this.pattern ?? null
  }

  pastePattern(): void {
    if (this.clipboard) this.#replaceWhole(this.clipboard.clone())
  }

  initPattern(): void {
    this.#replaceWhole(PrmDocument.parse(blankPatternText()))
  }

  get canRevert(): boolean {
    return this.slot !== null && this.#stored.has(this.slot) && this.changed.some(([slot]) => slot === this.slot)
  }

  revertPattern(): void {
    const stored = this.slot === null ? undefined : this.#stored.get(this.slot)
    if (stored) this.#replaceWhole(PrmDocument.parse(stored))
  }

  get hasLiveSound(): boolean {
    return Object.values(this.sound.values).some((known) => known?.source === 'live')
  }

  storeSound(): void {
    if (this.comparing) return
    this.edit((doc) => storeLiveSound(this.sound, doc))
    this.#setOrigin(this.preset)
  }

  async exportChanged(folder: FileSystemDirectoryHandle): Promise<number> {
    const patterns = this.changed
    const written = await writePatterns(folder, patterns)
    this.#exported = new Map([...this.#exported, ...patterns.map(([slot, doc]) => [slot, doc.toString()] as const)])
    return written
  }

  /** Call once the S-1 has taken over the exported patterns. */
  confirmRestored(): void {
    this.#stored = new Map([...this.#stored, ...this.#exported])
    this.#exported = new Map()
    this.#remember()
  }

  setChannel(kind: keyof typeof DEFAULT_CHANNELS, channel: number): void {
    this.releaseNotes()
    this.#stopPlayers()
    this.channels[kind] = channel
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.channels))
  }

  setValue(cc: number, value: number, gesture?: symbol): void {
    this.touched = cc
    this.setValues([[cc, value]], gesture)
  }

  /** Changes the synth's current sound. Changes that share a gesture undo together. */
  setValues(values: CcValue[], gesture?: symbol): void {
    if (this.link.status !== 'connected') return
    this.#editOriginal()
    this.#mutationBase = undefined
    this.#record(this.#currentSound(values), gesture)
    this.#sendValues(values)
  }

  resetValues(ccs: readonly number[]): void {
    this.setValues(ccs.map((cc) => [cc, initValue(cc, this.sound)]))
    this.touched = ccs.length === 1 ? ccs[0] : null
  }

  /** Puts the synth on the init sound, so that both sides match without a backup. Patterns stay as they are. */
  sendInitSound(): void {
    this.#swapSound(() => this.#replaceSound(initSound(this.#delaySynced), null))
  }

  #replaceSound(values: CcValue[], preset: BankSound | null): void {
    this.setValues(values)
    this.touched = null
    this.#setOrigin(preset)
  }

  get canMutate(): boolean {
    return this.link.status === 'connected' && initSound(this.#delaySynced).every(([cc]) => this.sound.values[cc])
  }

  /** Changes the sound at random. Pressed again, it tries another change to the same sound. */
  mutateSound(random?: () => number): void {
    if (!this.canMutate) return
    const base = this.#mutationBase ?? patternValues(this.sound)
    const next = new Map([...base, ...mutate(base, random)])
    this.setValues([...next].filter(([cc, value]) => this.sound.values[cc]?.value !== value))
    this.#mutationBase = base
    this.touched = null
  }

  /** Undefined when no pattern tells, because the S-1 does not send it. */
  get #delaySynced(): boolean | undefined {
    return this.pattern && this.sound.delaySynced
  }

  /** Puts the synth on a sound from the bank. Patterns stay as they are. */
  loadPreset(preset: BankSound): void {
    if (this.link.status !== 'connected') return
    this.#swapSound(() => {
      const values = preset.category === 'own' ? savedValues(preset, this.#delaySynced) : presetValues(preset, this.#delaySynced)
      this.#replaceSound(values, preset)
    })
  }

  /** A sound with unknown settings would not come back the same. */
  get canSaveSound(): boolean {
    return !this.comparing && initSound(this.#delaySynced).every(([cc]) => this.sound.values[cc])
  }

  /** Keeps the current sound in the bank under a name. */
  saveSound(name: string): void {
    if (!this.canSaveSound || !name.trim()) return
    const sound: BankSound = {
      name: name.trim(),
      category: 'own',
      hint: '',
      demo: this.preset?.demo ?? DEFAULT_DEMO,
      values: patternValues(this.sound),
      delaySynced: this.#delaySynced,
    }
    this.collection.save(sound)
    this.touched = null
    this.#setOrigin(sound)
  }

  selectSlot(slot: number): void {
    this.#leaveSound(() => this.#goToSlot(slot))
  }

  #goToSlot(slot: number): void {
    this.link.send(encode.program(this.channels.program, slot))
    this.#showSlot(slot)
  }

  /** Overwrites the synth's current sound settings with the ones shown. */
  sendSound(): void {
    this.#sendValues(patternValues(this.sound))
  }

  togglePreview(): void {
    if (this.player.playing) {
      this.#stopPlayers()
      return
    }
    this.demo.stop()
    if (this.playing) this.togglePlay()
    this.player.start()
  }

  toggleDemo(): void {
    if (this.demo.playing) {
      this.demo.stop()
      return
    }
    this.#stopPlayers()
    if (this.playing) this.togglePlay()
    // LFO and delay sync follow the S-1's own tempo, so the demo does too.
    this.#demoBpm = this.#tempo.bpm
    this.demo.start()
  }

  #stopPlayers(): void {
    this.player.stop()
    this.demo.stop()
  }

  togglePlay(): void {
    this.#stopPlayers()
    if (this.playing) {
      this.#clock.stop()
      this.link.send(encode.stop())
    } else {
      this.link.send(encode.start())
      this.#clock.start()
    }
    this.playing = !this.playing
  }

  noteOn(note: number, velocity = VELOCITY): void {
    if (this.held.has(note)) return
    this.held.add(note)
    this.link.send(encode.noteOn(this.channels.synth, note, velocity))
  }

  noteOff(note: number): void {
    if (this.held.delete(note)) this.link.send(encode.noteOff(this.channels.synth, note))
  }

  /** A key on screen or on the computer goes down. A held key is let go by pressing it again. */
  pressKey(note: number, velocity?: number): void {
    if (this.hold && this.held.has(note)) this.noteOff(note)
    else this.noteOn(note, velocity)
  }

  liftKey(note: number): void {
    if (!this.hold) this.noteOff(note)
  }

  toggleHold(): void {
    this.hold = !this.hold
    if (!this.hold) this.releaseNotes()
  }

  releaseNotes(): void {
    for (const note of [...this.held]) this.noteOff(note)
  }

  async openBackup(files: Iterable<File>): Promise<void> {
    const patterns = new Map<number, PrmDocument>()
    const problems: string[] = []
    for (const file of files) {
      const slot = slotFromFileName(file.name)
      if (slot === null) continue
      try {
        const doc = PrmDocument.parse(await file.text())
        soundFromPattern(doc)
        patterns.set(slot, doc)
      } catch (error) {
        problems.push(`${file.name}: ${error instanceof Error ? error.message : error}`)
      }
    }
    if (patterns.size === 0 && problems.length === 0) {
      problems.push('No S-1 patterns in that folder. Choose the BACKUP folder copied from the synth.')
    }
    this.importProblems = problems
    if (patterns.size === 0) return
    this.#adopt(patterns)
    this.#remember()
  }

  /** Brings back the backup from the last visit. */
  async reopenBackup(): Promise<void> {
    try {
      const library = await loadLibrary()
      if (library && this.patterns.size === 0) {
        this.#adopt(new Map([...library].map(([slot, text]) => [slot, PrmDocument.parse(text)])))
      }
    } catch (error) {
      console.error('The last backup could not be reopened', error)
      this.importProblems = ['The backup from your last visit could not be reopened. Open the folder again.']
    }
  }

  #adopt(patterns: Map<number, PrmDocument>): void {
    this.patterns = patterns
    this.#stored = new Map([...patterns].map(([slot, doc]) => [slot, doc.toString()]))
    this.#exported = new Map()
    this.#undo = []
    this.#redo = []
    if (this.pattern) this.#fillFrom(this.pattern)
  }

  /** Shows a pattern's settings where the synth has not confirmed its own. */
  #fillFrom(doc: PrmDocument): void {
    this.sound = withBackup(this.sound, doc)
    const chosen = [...this.#origin.values].filter(([cc]) => this.sound.values[cc]?.source === 'live')
    this.#origin = { ...this.#origin, values: new Map([...patternValues(soundFromPattern(doc)), ...chosen]) }
  }

  #remember(): void {
    saveLibrary(this.#stored).catch((error) => console.error('The backup could not be remembered', error))
  }

  #setPattern(slot: number, doc: PrmDocument | undefined): void {
    const patterns = new Map(this.patterns)
    if (doc) patterns.set(slot, doc)
    else patterns.delete(slot)
    this.patterns = patterns
  }

  #replace(slot: number, doc: PrmDocument, gesture?: symbol): void {
    this.#record({ slot, doc: this.patterns.get(slot) }, gesture)
    this.#setPattern(slot, doc)
  }

  #replaceWhole(doc: PrmDocument): void {
    const { slot } = this
    if (slot === null) return
    this.#leaveSound(() => {
      this.#replace(slot, doc)
      this.#showSlot(slot)
    })
  }

  /** Remembers how things were before a change. */
  #record(before: Snapshot, gesture?: symbol): void {
    const continues = gesture !== undefined && gesture === this.#gesture
    // A sound that was not known before cannot be brought back.
    const restorable = !('sound' in before) || before.sound.length > 0
    if (!continues && restorable) this.#undo = [...this.#undo, before].slice(-UNDO_LIMIT)
    this.#gesture = gesture
    this.#redo = []
  }

  #currentSound(values: CcValue[]): Snapshot {
    return {
      sound: values.flatMap(([cc]): CcValue[] => {
        const known = this.sound.values[cc]
        return known ? [[cc, known.value]] : []
      }),
      origin: this.#origin,
    }
  }

  /** The present state of whatever a snapshot would change. */
  #current(snapshot: Snapshot): Snapshot {
    return 'sound' in snapshot ? this.#currentSound(snapshot.sound) : { slot: snapshot.slot, doc: this.patterns.get(snapshot.slot) }
  }

  #apply(snapshot: Snapshot): void {
    this.#gesture = undefined
    this.#mutationBase = undefined
    if ('sound' in snapshot) {
      this.#sendValues(snapshot.sound)
      this.#origin = snapshot.origin
      this.touched = snapshot.sound.length === 1 ? snapshot.sound[0][0] : null
      return
    }
    this.#setPattern(snapshot.slot, snapshot.doc)
    if (this.slot !== snapshot.slot) this.#goToSlot(snapshot.slot)
    else if (snapshot.doc) this.#fillFrom(snapshot.doc)
  }

  #sendValues(values: CcValue[]): void {
    this.waiting = null
    this.link.sendSpaced(values.map(([cc, value]) => encode.cc(this.channels.synth, cc, value)))
    for (const [cc, value] of values) applyLive(this.sound, cc, value)
  }

  /** Sound changes belong to the pattern they were made on, so they cannot be undone after leaving it. */
  #forgetSoundHistory(): void {
    const isPattern = (snapshot: Snapshot) => !('sound' in snapshot)
    this.#undo = this.#undo.filter(isPattern)
    this.#redo = this.#redo.filter(isPattern)
    this.#gesture = undefined
    this.touched = null
    this.leaving = null
    this.waiting = null
    this.#aside = null
    this.#mutationBase = undefined
    this.#origin = UNKNOWN_ORIGIN
  }

  #encodeEvent(event: PlaybackEvent): number[] {
    const { synth } = this.channels
    switch (event.type) {
      case 'on':
        return encode.noteOn(synth, event.note, event.velocity)
      case 'off':
        return encode.noteOff(synth, event.note)
      case 'cc':
        return encode.cc(synth, event.cc, event.value)
      case 'bend':
        return encode.bend(synth, event.value)
    }
  }

  /** Motion leaves its controls wherever it stopped, so put them back where the editor shows them. */
  #settleMotion(movedCcs: ReadonlySet<number>, bent: boolean, time: number): void {
    for (const cc of movedCcs) {
      const known = this.sound.values[cc]
      if (known) this.link.send(encode.cc(this.channels.synth, cc, known.value), time)
    }
    if (bent) this.link.send(encode.bend(this.channels.synth, 0), time)
  }

  /** The S-1 sends clock at its own tempo while idle, which is more current than any file. */
  get #bpm(): number {
    const { pattern } = this
    return this.#tempo.bpm ?? (pattern?.has('TEMPO') ? pattern.getInt('TEMPO') / TEMPO_SCALE : DEFAULT_BPM)
  }

  /** Plays and shapes the S-1 from another MIDI device. Its clock and transport are left out. */
  #control(controller: string, message: MidiMessage, time: number): void {
    if (!this.controllers.isOn(controller)) return
    switch (message.type) {
      case 'noteOn':
        this.pressKey(message.note, message.velocity)
        break
      case 'noteOff':
        this.liftKey(message.note)
        break
      case 'bend':
        this.link.send(encode.bend(this.channels.synth, message.value))
        break
      case 'cc': {
        const { channel, cc, value } = message
        const knob = { controller, channel, cc }
        const assignment = this.controllers.find(knob)
        if (this.controllers.assigning) this.controllers.assign(knob)
        else if (assignment) this.#turn(assignment, value, time)
        else if (PASSED_ON.includes(cc)) this.#sendValues([[cc, value]])
      }
    }
  }

  /** Moves a control once the knob has reached it, so that the sound does not jump. */
  #turn({ controller, channel, cc: number, target }: Assignment, input: number, time: number): void {
    const key = JSON.stringify([controller, channel, number, target])
    const before = this.#knobs.get(key)
    const position = controlValue(target, input, this.sound)
    const current = this.sound.values[target]?.value
    const inSteps = findParameter(target)?.kind !== 'fader'
    const inControl = current === undefined || inSteps || before?.given === current || takesOver(before?.position, position, current)
    const gesture = before && time - before.time < KNOB_REST_MS ? before.gesture : Symbol('controller')
    this.#knobs.set(key, { position, given: inControl ? position : undefined, time, gesture })
    this.waiting = inControl ? null : { cc: target, turn: position < current ? 'up' : 'down' }
    if (inControl && position !== current) this.setValue(target, position, gesture)
  }

  #receive(message: MidiMessage, time: number): void {
    switch (message.type) {
      case 'cc':
        if (message.channel === this.channels.synth && applyLive(this.sound, message.cc, message.value)) {
          this.#editOriginal()
          this.#mutationBase = undefined
          this.waiting = null
          this.touched = message.cc
        }
        break
      case 'program':
        if (message.channel === this.channels.program && message.program < 64) this.#showSlot(message.program)
        break
      case 'clock':
        this.#tempo.hear(time)
        break
      case 'start':
      case 'stop':
        this.playing = message.type === 'start'
        if (this.playing) this.#stopPlayers()
        else this.#clock.stop()
    }
  }

  #showSlot(slot: number): void {
    this.#forgetSoundHistory()
    this.#tempo.clear()
    this.slot = slot
    this.sound = this.pattern ? soundFromPattern(this.pattern) : unknownSound()
    this.#setOrigin(null)
  }

  /** The synth may have changed while it was away, so nothing shown can be trusted. */
  #forgetSound(): void {
    this.held.clear()
    this.#forgetSoundHistory()
    this.#stopPlayers()
    this.#clock.stop()
    this.#tempo.clear()
    this.playing = false
    this.slot = null
    this.sound = unknownSound()
  }
}

export const editor = new Editor()
