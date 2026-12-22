<script lang="ts">
  import { CHOP_SOURCES, DRAW_LIMIT, getChop, getDraw } from '../prm/pattern'
  import type { PrmDocument } from '../prm/document'

  let { pattern }: { pattern: PrmDocument | undefined } = $props()

  const HEIGHT = 50
  const points = $derived(pattern ? getDraw(pattern) : [])
  const bars = $derived(points.map((point) => {
    const height = (Math.abs(point) / DRAW_LIMIT) * (HEIGHT - 2)
    return { height, y: point > 0 ? -height : 0 }
  }))
  const rows = $derived(pattern ? CHOP_SOURCES.map(({ key, label }) => ({ label, steps: getChop(pattern, key) })) : [])
  const cutSteps = (steps: boolean[]) => steps.flatMap((on, i) => (on ? [] : [i + 1])).join(', ') || 'none'
</script>

{#if pattern}
  <div class="cycle">
    <span>Drawn wave</span>
    <svg viewBox="0 {-HEIGHT} 160 {HEIGHT * 2}" preserveAspectRatio="none" role="img" aria-label="Drawn wave heights: {points.join(', ')}">
      <line x1="0" x2="160" y1="0" y2="0" />
      {#each bars as { height, y }, i (i)}
        <rect x={i * 10 + 0.5} width="9" {y} {height} />
      {/each}
    </svg>
    {#each rows as { label, steps } (label)}
      <span>{label} chop</span>
      <div class="chop" role="img" aria-label="{label} cut at steps: {cutSteps(steps)}">
        {#each steps as on, i (i)}<i class={{ on }}></i>{/each}
      </div>
    {/each}
  </div>
{:else}
  <p>
    The S-1 can’t send its drawn wave or chop steps over MIDI. Open a backup and choose a pattern to see them here.
  </p>
{/if}

<style>
  .cycle {
    display: grid;
    grid-template-columns: auto minmax(12rem, 32rem);
    align-items: center;
    gap: 4px 0.75rem;
    margin-bottom: 1.1rem;
    font-size: 0.8125rem;
  }
  svg {
    display: block;
    width: 100%;
    height: 8rem;
    background: var(--ink);
  }
  line {
    stroke: var(--groove);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }
  rect {
    fill: var(--signal);
  }
  .chop {
    display: grid;
    grid-template-columns: repeat(16, 1fr);
    height: 1.1rem;
  }
  i {
    margin: 0 5%;
    border: 1px solid var(--ink);
  }
  i.on {
    background: var(--ink);
  }
  p {
    max-width: 34rem;
    margin: 0 0 1.1rem;
  }
</style>
