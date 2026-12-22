<script lang="ts">
  import { editor } from '../editor.svelte'
  import { isSharp, noteName } from './notes'

  const KEY_COUNT = 25
  const OCTAVE = 12
  const MIDDLE_C = 60
  const MAX_SHIFT = 3
  /** Computer keys laid out like a piano, starting at the second C shown. */
  const COMPUTER_KEYS = ['KeyA', 'KeyW', 'KeyS', 'KeyE', 'KeyD', 'KeyF', 'KeyT', 'KeyG', 'KeyY', 'KeyH', 'KeyU', 'KeyJ', 'KeyK']

  let shift = $state(0)
  const computerLowest = $derived(MIDDLE_C + shift * OCTAVE)
  const keys = $derived(
    Array.from({ length: KEY_COUNT }, (_, i) => {
      const note = computerLowest - OCTAVE + i
      return { note, name: noteName(note), sharp: isSharp(note) }
    }),
  )
  const disabled = $derived(editor.link.status !== 'connected')

  function move(by: number) {
    // Held notes would otherwise be released under a different number and keep sounding.
    editor.releaseNotes()
    shift = Math.min(MAX_SHIFT, Math.max(-MAX_SHIFT, shift + by))
  }

  function computerNote(event: KeyboardEvent): number | null {
    const target = event.target as HTMLElement
    if (event.metaKey || event.ctrlKey || event.altKey || target.matches('select, input')) return null
    const index = COMPUTER_KEYS.indexOf(event.code)
    return index < 0 ? null : computerLowest + index
  }
  function keydown(event: KeyboardEvent) {
    const note = event.repeat || disabled ? null : computerNote(event)
    if (note !== null) editor.noteOn(note)
    else if (!event.metaKey && !event.ctrlKey && !(event.target as HTMLElement).matches('select, input')) {
      if (event.code === 'Comma') move(-1)
      else if (event.code === 'Period') move(1)
    }
  }
  function keyup(event: KeyboardEvent) {
    const index = COMPUTER_KEYS.indexOf(event.code)
    if (index >= 0) editor.noteOff(computerLowest + index)
  }
</script>

<svelte:window onkeydown={keydown} onkeyup={keyup} onblur={() => editor.releaseNotes()} onpointerup={() => editor.releaseNotes()} onpointercancel={() => editor.releaseNotes()} />

<div class="wrap">
  <div class="octaves">
    <button type="button" disabled={shift === -MAX_SHIFT} onclick={() => move(-1)}>Octave down</button>
    <button type="button" disabled={shift === MAX_SHIFT} onclick={() => move(1)}>Octave up</button>
  </div>
  <div class="keyboard" role="group" aria-label="Test keyboard">
    {#each keys as { note, name, sharp } (note)}
      <button type="button" tabindex="-1" class={{ sharp }} {disabled} aria-label={name} onpointerdown={() => editor.noteOn(note)}>{note % OCTAVE === 0 ? name : ''}</button>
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
    gap: 0.4rem;
  }
  .keyboard {
    display: flex;
    height: 5rem;
    touch-action: none;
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
  .keyboard button:active:enabled {
    background: var(--source);
  }
</style>
