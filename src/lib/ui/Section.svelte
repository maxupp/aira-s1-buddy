<script lang="ts">
  import type { Snippet } from 'svelte'
  import { editor } from '../editor.svelte'

  interface Props {
    title: string
    /** Grid area, and the colour of its controls. */
    area: string
    role: 'mod' | 'source' | 'filter' | 'env' | 'fx' | 'text'
    /** Controls that Reset puts back. */
    ccs: readonly number[]
    children: Snippet
  }
  let { title, area, role, ccs, children }: Props = $props()
</script>

<section style:grid-area={area} style:--role="var(--{role})" aria-labelledby="{area}-title">
  <header>
    <h2 id="{area}-title">{title}</h2>
    <button type="button" disabled={editor.link.status !== 'connected'} aria-label="Reset {title}" onclick={() => editor.resetValues(ccs)}>Reset</button>
  </header>
  {@render children()}
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    min-width: 0;
    padding: 0.6rem 0.9rem 0.9rem;
    background: var(--panel);
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  h2 {
    color: var(--role);
  }
  button {
    padding: 0.05rem 0.4rem;
    background: transparent;
    color: var(--muted);
    font-size: 0.75rem;
    opacity: 0;
  }
  section:hover button:enabled,
  button:focus-visible {
    opacity: 1;
  }
  @media (hover: none) {
    button:enabled {
      opacity: 1;
    }
  }
</style>
