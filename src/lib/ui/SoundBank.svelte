<script module lang="ts">
  import type { Category } from '../s1/preset'

  type Group = Category | 'favourites' | 'own'
  // Kept while another view is open.
  let group = $state<Group>('bass')
</script>

<script lang="ts">
  import { editor } from '../editor.svelte'
  import type { BankSound, SavedSound } from '../s1/collection.svelte'
  import { DEMOS, type DemoId } from '../s1/demos'
  import { CATEGORIES, SOUNDBANK } from '../s1/soundbank'
  import Keyboard from './Keyboard.svelte'

  const ROLES = ['source', 'filter', 'mod', 'env', 'fx']
  const SECTIONS = [{ id: 'own', label: 'My sounds' } as const, ...CATEGORIES]
  const GROUPS: { id: Group; label: string }[] = [{ id: 'favourites', label: 'Favourites' }, ...SECTIONS]
  const EMPTY: Partial<Record<Group, string>> = {
    favourites: 'No favourites yet. Choose the star next to a sound to keep it here.',
    own: 'No sounds of your own yet. Change a sound you like, then name and save it on the left.',
  }
  const demos = Object.entries(DEMOS) as [DemoId, (typeof DEMOS)[DemoId]][]

  let search = $state('')
  let removed = $state.raw<SavedSound | null>(null)
  let problem = $state('')
  const connected = $derived(editor.link.status === 'connected')
  const query = $derived(search.trim().toLowerCase())
  const sections = $derived.by(() => {
    const all: BankSound[] = [...editor.collection.sounds, ...SOUNDBANK]
    const matches = (sound: BankSound) => {
      if (query) return `${sound.name} ${sound.hint}`.toLowerCase().includes(query)
      return group === 'favourites' ? editor.collection.isFavourite(sound) : sound.category === group
    }
    const shown = all.filter(matches)
    return SECTIONS.map(({ id, label }, i) => ({ id, label, role: ROLES[i % ROLES.length], sounds: shown.filter((s) => s.category === id) })).filter((s) => s.sounds.length)
  })

  /** Storage can be blocked or full. */
  function attempt(change: () => void) {
    problem = ''
    try {
      change()
    } catch (error) {
      console.error('The change could not be stored', error)
      problem = 'Not stored. The browser is blocking storage, or it is full.'
    }
  }

  function choose(event: MouseEvent, sound: BankSound) {
    editor.loadPreset(sound)
    // The mark stays on the edited sound until its changes are discarded.
    if (editor.leaving) event.preventDefault()
  }

  function remove(sound: SavedSound) {
    attempt(() => {
      editor.collection.remove(sound)
      removed = sound
    })
  }

  function putBack(sound: SavedSound) {
    attempt(() => {
      editor.collection.save(sound)
      removed = null
    })
  }
</script>

<div class="bank">
  <div class="bar">
    <button type="button" class="play" aria-pressed={editor.demo.playing} disabled={!connected} onclick={() => editor.toggleDemo()}>
      {editor.demo.playing ? 'Stop demo' : 'Play demo'}
    </button>
    <select aria-label="Demo" value={editor.demoChoice ?? ''} onchange={(e) => (editor.demoChoice = (e.currentTarget.value || null) as DemoId | null)}>
      <option value="">Best fit: {DEMOS[editor.preset?.demo ?? 'bass'].label}</option>
      {#each demos as [id, { label }] (id)}<option value={id}>{label}</option>{/each}
    </select>
    <p>Choosing a sound replaces the current sound on the S-1. The stored pattern stays as it is.</p>
    <input type="search" bind:value={search} placeholder="Search all sounds" aria-label="Search all sounds" />
  </div>

  <div class="bar groups" role="group" aria-label="Kind of sound">
    {#each GROUPS as { id, label } (id)}
      <button
        type="button"
        aria-pressed={!query && group === id}
        onclick={() => {
          group = id
          search = ''
        }}>{label}</button
      >
    {/each}
  </div>

  <div class="sounds">
    {#if problem}<p role="alert">{problem}</p>{/if}
    {#if removed}
      <p role="status">Deleted {removed.name}. <button type="button" onclick={() => removed && putBack(removed)}>Put back</button></p>
    {/if}
    {#each sections as { id, label, role, sounds } (id)}
      <section style:--role="var(--{role})" aria-label={label}>
        <h2>{label}</h2>
        <div class="list">
          {#each sounds as sound (sound.name)}
            <div class="row">
              <label>
                <!-- A click also follows the arrow keys, and works again on the chosen sound to undo tweaks. -->
                <input type="radio" name="preset" disabled={!connected} checked={editor.preset === sound} onclick={(event) => choose(event, sound)} />
                <strong>{sound.name}</strong>
                <span>{sound.hint}</span>
              </label>
              {#if sound.category === 'own'}
                <button type="button" class="quiet" aria-label="Delete {sound.name}" onclick={() => remove(sound)}>Delete</button>
              {/if}
              <button type="button" class="quiet star" aria-label="Favourite {sound.name}" aria-pressed={editor.collection.isFavourite(sound)} onclick={() => attempt(() => editor.collection.toggleFavourite(sound))}>{editor.collection.isFavourite(sound) ? '★' : '☆'}</button>
            </div>
          {/each}
        </div>
      </section>
    {:else}
      <p>{query ? `No sound matches “${search.trim()}”.` : EMPTY[group]}</p>
    {/each}
  </div>

  <div class="keys"><Keyboard /></div>
</div>

<style>
  .bank {
    display: grid;
    gap: 1px;
    overflow: hidden;
    border-radius: 12px;
    background: var(--line);
  }
  .bar,
  .keys,
  .sounds {
    padding: 0.7rem 0.9rem;
    background: var(--panel);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.9rem;
  }
  .play {
    min-width: 6.5rem;
  }
  .play[aria-pressed='true'] {
    background: var(--source);
  }
  .bar p {
    flex: 1 1 16rem;
  }
  .groups {
    gap: 0.25rem;
  }
  .groups button:not([aria-pressed='true']) {
    background: transparent;
    color: var(--muted);
  }
  p {
    color: var(--muted);
    font-size: 0.8125rem;
  }
  .sounds {
    display: grid;
    align-content: start;
    gap: 0.9rem;
    min-height: 19rem;
  }
  h2 {
    padding: 0 0.4rem 0.35rem;
    color: var(--role);
  }
  .list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(21rem, 100%), 1fr));
    gap: 0 0.9rem;
  }
  .row {
    display: flex;
    align-items: center;
    border-radius: 6px;
  }
  .row:hover {
    background: var(--raised);
  }
  .row:has(:checked) {
    background: var(--role);
    color: var(--well);
  }
  .row:has(input:focus-visible) {
    outline: 2px solid var(--text);
    outline-offset: 1px;
  }
  label {
    display: grid;
    flex: 1;
    grid-template-columns: 7.5rem minmax(0, 1fr);
    align-items: baseline;
    gap: 0.5rem;
    min-width: 0;
    padding: 0.3rem 0.4rem;
    font-size: 0.8125rem;
    line-height: 1.3;
    cursor: pointer;
  }
  label:has(:disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }
  input[type='radio'] {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  strong {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  label span {
    color: var(--muted);
  }
  .row:has(:checked) :is(span, .quiet) {
    color: inherit;
  }
  .quiet {
    padding: 0.15rem 0.45rem;
    background: transparent;
    color: var(--muted);
  }
  .star {
    font-size: 1rem;
    line-height: 1.2;
  }
  .star[aria-pressed='true'] {
    color: var(--filter);
  }
</style>
