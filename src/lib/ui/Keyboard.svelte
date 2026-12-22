<script lang="ts">
  import { editor } from '../editor.svelte'
  import { isSharp, noteName } from './notes'

  /** Where letters are text or choose an option. */
  const TYPING = 'select, input:not([type=radio])'
  const KEY_COUNT = 25
  const OCTAVE = 12
  const MIDDLE_C = 60
  const MAX_SHIFT = 3
  /** Pixels between checks along a slide, less than half the width of a black key. */
  const SLIDE_STEP = 4
  /** Computer keys laid out like a piano, starting at the second C shown. */
  const COMPUTER_KEYS = ['KeyA', 'KeyW', 'KeyS', 'KeyE', 'KeyD', 'KeyF', 'KeyT', 'KeyG', 'KeyY', 'KeyH', 'KeyU', 'KeyJ', 'KeyK']

  let shift = $state(0)
  /** The key under the pressed pointer. */
  let touched = $state<number | null>(null)
  let last = { x: 0, y: 0 }
  const computerLowest = $derived(MIDDLE_C + shift * OCTAVE)
  const keys = $derived(
    Array.from({ length: KEY_COUNT }, (_, i) => {
      const note = computerLowest - OCTAVE + i
      return { note, name: noteName(note), sharp: isSharp(note) }
    }),
  )
  const disabled = $derived(editor.link.status !== 'connected')

  function touch(note: number | null) {
    if (note === touched) return
    const previous = touched
    touched = note
    // The new note starts before the old one ends, so that sliding is legato and can glide.
    if (note !== null) editor.pressKey(note)
    if (previous !== null) editor.liftKey(previous)
  }

  function noteAt(x: number, y: number): number | null {
    const note = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-note]')?.dataset.note
    return note === undefined ? null : Number(note)
  }

  function press(event: PointerEvent & { currentTarget: HTMLElement }) {
    if (disabled || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    last = { x: event.clientX, y: event.clientY }
    touch(noteAt(last.x, last.y))
  }

  function slide(event: PointerEvent & { currentTarget: HTMLElement }) {
    // With hold on, a slide would leave every key on the way sounding.
    if (editor.hold || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    // Fast movements jump over keys, so play everything on the way.
    const from = last
    last = { x: event.clientX, y: event.clientY }
    const count = Math.max(1, Math.ceil(Math.hypot(last.x - from.x, last.y - from.y) / SLIDE_STEP))
    for (let i = 1; i <= count; i++) {
      touch(noteAt(from.x + ((last.x - from.x) * i) / count, from.y + ((last.y - from.y) * i) / count))
    }
  }

  function releaseAll() {
    touched = null
    if (!editor.hold) editor.releaseNotes()
  }

  function move(by: number) {
    // Held notes would otherwise be released under a different number and keep sounding.
    releaseAll()
    shift = Math.min(MAX_SHIFT, Math.max(-MAX_SHIFT, shift + by))
  }

  function computerNote(event: KeyboardEvent): number | null {
    const target = event.target as HTMLElement
    if (event.metaKey || event.ctrlKey || event.altKey || target.matches(TYPING)) return null
    const index = COMPUTER_KEYS.indexOf(event.code)
    return index < 0 ? null : computerLowest + index
  }
  function keydown(event: KeyboardEvent) {
    const note = event.repeat || disabled ? null : computerNote(event)
    if (note !== null) editor.pressKey(note)
    else if (!event.metaKey && !event.ctrlKey && !(event.target as HTMLElement).matches(TYPING)) {
      if (event.code === 'Comma') move(-1)
      else if (event.code === 'Period') move(1)
    }
  }
  function keyup(event: KeyboardEvent) {
    const index = COMPUTER_KEYS.indexOf(event.code)
    if (index >= 0) editor.liftKey(computerLowest + index)
  }
</script>

<svelte:window onkeydown={keydown} onkeyup={keyup} onblur={releaseAll} />

<div class="wrap">
  <div class="octaves">
    <button type="button" disabled={shift === -MAX_SHIFT} onclick={() => move(-1)}>Octave down</button>
    <button type="button" disabled={shift === MAX_SHIFT} onclick={() => move(1)}>Octave up</button>
    <button type="button" aria-pressed={editor.hold} {disabled} title="Keys keep sounding until you press them again." onclick={() => editor.toggleHold()}>Hold keys</button>
  </div>
  <div class="keyboard" role="group" aria-label="Test keyboard" onpointerdown={press} onpointermove={slide} onlostpointercapture={() => touch(null)}>
    {#each keys as { note, name, sharp } (note)}
      <button type="button" tabindex="-1" class={{ sharp, touched: editor.held.has(note) }} data-note={note} {disabled} aria-label={name}>{note % OCTAVE === 0 ? name : ''}</button>
    {/each}
  </div>
</div>

<style>
  .wrap {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.75rem;
  }
  .octaves {
    display: grid;
    align-content: center;
    gap: 0.3rem;
  }
  .keyboard {
    display: flex;
    min-height: 5rem;
    touch-action: none;
    user-select: none;
  }
  .keyboard button {
    display: flex;
    flex: 1 1 0;
    align-items: flex-end;
    justify-content: center;
    padding: 0 0 0.3rem;
    border: 0;
    border-right: 1px solid var(--panel);
    border-radius: 0 0 5px 5px;
    background: #cdd2de;
    color: #4a5163;
    font-size: 0.6875rem;
  }
  .keyboard .sharp {
    z-index: 1;
    flex: 0 0 3.6%;
    height: 60%;
    margin: 0 -1.8%;
    background: var(--well);
  }
  .keyboard .touched {
    background: var(--source);
  }
</style>
