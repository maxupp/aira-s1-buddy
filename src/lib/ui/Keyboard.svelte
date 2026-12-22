<script lang="ts">
  import { editor } from '../editor.svelte'

  const LOWEST = 48
  const KEY_COUNT = 25
  const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
  /** Computer keys laid out like a piano, starting at middle C. */
  const COMPUTER_KEYS = ['KeyA', 'KeyW', 'KeyS', 'KeyE', 'KeyD', 'KeyF', 'KeyT', 'KeyG', 'KeyY', 'KeyH', 'KeyU', 'KeyJ', 'KeyK']
  const COMPUTER_LOWEST = 60

  const keys = Array.from({ length: KEY_COUNT }, (_, i) => {
    const note = LOWEST + i
    const name = NAMES[note % 12]
    return { note, name: `${name}${Math.floor(note / 12) - 1}`, sharp: name.length > 1 }
  })
  const disabled = $derived(editor.link.status !== 'connected')

  function computerNote(event: KeyboardEvent): number | null {
    const target = event.target as HTMLElement
    if (event.metaKey || event.ctrlKey || event.altKey || target.matches('select, input:not([type=range])')) return null
    const index = COMPUTER_KEYS.indexOf(event.code)
    return index < 0 ? null : COMPUTER_LOWEST + index
  }
  function keydown(event: KeyboardEvent) {
    const note = event.repeat || disabled ? null : computerNote(event)
    if (note !== null) editor.noteOn(note)
  }
  function keyup(event: KeyboardEvent) {
    const index = COMPUTER_KEYS.indexOf(event.code)
    if (index >= 0) editor.noteOff(COMPUTER_LOWEST + index)
  }
</script>

<svelte:window onkeydown={keydown} onkeyup={keyup} onblur={() => editor.releaseNotes()} onpointerup={() => editor.releaseNotes()} onpointercancel={() => editor.releaseNotes()} />

<div class="keyboard" role="group" aria-label="Test keyboard">
  {#each keys as { note, name, sharp } (note)}
    <button type="button" tabindex="-1" class={{ sharp }} {disabled} aria-label={name} onpointerdown={() => editor.noteOn(note)}></button>
  {/each}
</div>
<p>Play with the mouse, or with the A to K keys on your computer.</p>

<style>
  .keyboard {
    display: flex;
    height: 5rem;
    max-width: 44rem;
    touch-action: none;
  }
  button {
    flex: 1 1 0;
    min-width: 0;
    padding: 0;
    border: 1px solid var(--ink);
    border-radius: 0 0 3px 3px;
    background: var(--pale);
  }
  .sharp {
    z-index: 1;
    flex: 0 0 3.6%;
    height: 60%;
    margin: 0 -1.8%;
    background: var(--ink);
  }
  button:active:enabled {
    background: var(--signal);
  }
  p {
    margin: 0.4rem 0 0;
    font-size: 0.8125rem;
  }
</style>
