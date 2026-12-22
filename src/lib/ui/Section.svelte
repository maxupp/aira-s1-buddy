<script lang="ts">
  import type { Snippet } from 'svelte'
  import { PARAMETERS, type SectionId } from '../s1/parameters'
  import Control from './Control.svelte'

  let { id, title, children }: { id: SectionId; title: string; children?: Snippet } = $props()

  const controls = $derived(PARAMETERS.filter((p) => p.section === id))
  const faders = $derived(controls.filter((p) => p.kind === 'fader'))
  const choices = $derived(controls.filter((p) => p.kind !== 'fader'))
</script>

<section aria-labelledby="{id}-title">
  <h2 id="{id}-title">{title}</h2>
  {@render children?.()}
  <div class="faders">
    {#each faders as parameter (parameter.cc)}<Control {parameter} />{/each}
  </div>
  <div class="choices">
    {#each choices as parameter (parameter.cc)}<Control {parameter} />{/each}
  </div>
</section>

<style>
  section {
    flex: 1 1 auto;
    padding: 0.9rem 1.1rem 1.2rem;
    border-right: 2px solid var(--groove);
    border-bottom: 2px solid var(--groove);
  }
  h2 {
    margin: 0 0 0.75rem;
    font-size: 1.125rem;
  }
  .faders,
  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem 0.5rem;
  }
  .choices {
    gap: 0.7rem 1.1rem;
    margin-top: 0.9rem;
  }
</style>
