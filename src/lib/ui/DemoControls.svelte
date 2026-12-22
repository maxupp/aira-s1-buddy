<script lang="ts">
  import { editor } from '../editor.svelte'
  import { DEMOS, type DemoId } from '../s1/demos'

  const demos = Object.entries(DEMOS) as [DemoId, (typeof DEMOS)[DemoId]][]
</script>

<div role="group" aria-label="Demo">
  <button type="button" aria-pressed={editor.demo.playing} disabled={editor.link.status !== 'connected'} onclick={() => editor.toggleDemo()}>
    {editor.demo.playing ? 'Stop demo' : 'Play demo'}
  </button>
  <select aria-label="Demo" value={editor.demoChoice ?? ''} onchange={(e) => (editor.demoChoice = (e.currentTarget.value || null) as DemoId | null)}>
    <option value="">Best fit: {DEMOS[editor.preset?.demo ?? 'bass'].label}</option>
    {#each demos as [id, { label }] (id)}<option value={id}>{label}</option>{/each}
  </select>
</div>

<style>
  div {
    display: flex;
    gap: 0.4rem;
  }
  /* Fixed widths, so that nothing moves when the texts change. */
  button {
    width: 6.5rem;
  }
  button[aria-pressed='true'] {
    background: var(--source);
  }
  select {
    width: 10.5rem;
  }
</style>
