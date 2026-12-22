<!-- Laid out like the S-1's panel. Each section shows its knobs first, then what they do with SHIFT. -->
<script lang="ts">
  import { editor } from '../editor.svelte'
  import { CC } from '../s1/parameters'
  import Control from './Control.svelte'
  import Curve from './Curve.svelte'
  import Keyboard from './Keyboard.svelte'
  import Section from './Section.svelte'

  const CHORD_MODE = 3
  const ENV_KNOBS = [CC.attack, CC.decay, CC.sustain, CC.release]
  const OSC_KNOBS = [14, 19, 20, 13, 21, 23]
  const OSC_MORE = [15, 76, 18]
  const OSC_CHOICES = [16, 22, 78]
  const CHORD_VOICES = [[81, 85], [82, 86], [83, 87]]

  /** True only when the setting is known, so nothing looks inactive on a guess. */
  const is = (cc: number, test: (value: number) => boolean) => {
    const known = editor.sound.values[cc]
    return known !== undefined && test(known.value)
  }
  const drawOff = $derived(is(CC.draw, (value) => value === 0))
  const glideOff = $derived(is(CC.portamento, (value) => value === 0))
  const noChord = $derived(is(CC.voiceMode, (value) => value !== CHORD_MODE))
</script>

<div class="panel">
  <Section title="LFO" area="lfo" role="mod" ccs={[3, 12, 17, 79, 105, 106]}>
    <div class="row"><Control cc={3} /><Control cc={17} small /></div>
    <Control cc={12} />
    <div class="row">
      <Control cc={106} />
      <Control cc={105} />
      <Control cc={79} />
    </div>
  </Section>

  <Section title="Oscillator" area="osc" role="source" ccs={[...OSC_KNOBS, ...OSC_MORE, ...OSC_CHOICES]}>
    <div class="osc">
      <div class="range"><Control cc={14} /></div>
      <Control cc={19} />
      <Control cc={20} />
      <div class="mod"><Control cc={13} /></div>
      <Control cc={21} />
      <Control cc={23} />
    </div>
    <div class="row more">
      {#each OSC_MORE as cc (cc)}<Control {cc} small />{/each}
      {#each OSC_CHOICES as cc (cc)}<Control {cc} />{/each}
    </div>
  </Section>

  <Section title="Filter" area="filter" role="filter" ccs={[74, 71, 24, 25, 26, 27]}>
    <Curve shape="filter" height={84} />
    <div class="pair">
      <Control cc={74} />
      <Control cc={71} />
      <Control cc={26} small />
      <div class="mod"><Control cc={25} /></div>
      <Control cc={24} />
      <Control cc={27} small />
    </div>
  </Section>

  <Section title="Effects" area="fx" role="fx" ccs={[92, 90, 91, 89, 93]}>
    <div class="fx">
      <Control cc={92} />
      <Control cc={90} small />
      <Control cc={91} />
      <Control cc={89} small />
    </div>
    <Control cc={93} />
  </Section>

  <Section title="Draw and chop" area="wave" role="source" ccs={[107, 102, 103, 104]}>
    <Control cc={107} />
    <div class="row">
      <Control cc={102} small idle={drawOff} />
      <Control cc={103} small />
      <Control cc={104} small />
    </div>
  </Section>

  <Section title="Envelope" area="env" role="env" ccs={[...ENV_KNOBS, 28, 29]}>
    <div class="env">
      <Curve shape="envelope" height={116} />
      <div class="row">
        {#each ENV_KNOBS as cc (cc)}<Control {cc} />{/each}
      </div>
      <div class="stack"><Control cc={29} /><Control cc={28} /></div>
    </div>
  </Section>

  <Section title="Voice" area="voice" role="text" ccs={[80, 31, 5, 10, 77, ...CHORD_VOICES.flat()]}>
    <div class="row voice">
      <div class="stack"><Control cc={80} /><Control cc={31} /></div>
      <Control cc={5} small idle={glideOff} />
      <Control cc={77} small />
      <Control cc={10} small />
      {#each CHORD_VOICES as [on, shift] (on)}
        <div class="chord"><Control cc={on} idle={noChord} /><Control cc={shift} small idle={noChord} /></div>
      {/each}
    </div>
  </Section>

  <Section title="Play" area="play" role="text" ccs={[1, 11, 64]}>
    <div class="play">
      <div class="row"><Control cc={1} small /><Control cc={11} small /><Control cc={64} /></div>
      <Keyboard />
    </div>
  </Section>
</div>

<style>
  .panel {
    display: grid;
    grid-template:
      'lfo osc filter fx' auto
      'wave env env fx' auto
      'voice voice voice voice' auto
      'play play play play' auto
      / minmax(13.5rem, 1fr) minmax(24rem, 1.7fr) minmax(15.5rem, 1.1fr) minmax(10.5rem, 0.7fr);
    gap: 1px;
    overflow: hidden;
    border-radius: 12px;
    background: var(--line);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 0.6rem 0.75rem;
  }
  .osc {
    display: grid;
    grid-template-columns: auto auto auto;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }
  .mod {
    --role: var(--mod);
  }
  .more {
    margin-top: auto;
    padding-top: 0.6rem;
    border-top: 1px solid var(--line);
  }
  .pair {
    display: grid;
    grid-template-columns: repeat(3, auto);
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }
  .fx {
    display: grid;
    grid-template-columns: auto auto;
    justify-content: start;
    align-items: center;
    gap: 0.6rem;
  }
  .env {
    display: grid;
    grid-template-columns: minmax(10rem, 1fr) auto auto;
    align-items: center;
    gap: 0.75rem 1.25rem;
  }
  .env .row {
    flex-wrap: nowrap;
    gap: 0.25rem;
  }
  .stack {
    display: grid;
    gap: 0.5rem;
  }
  .voice {
    align-items: center;
    justify-content: space-between;
  }
  .chord {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  .play {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 1.5rem;
  }

  @media (max-width: 86rem) {
    .panel {
      grid-template:
        'lfo osc osc' auto
        'filter wave fx' auto
        'env env env' auto
        'voice voice voice' auto
        'play play play' auto
        / minmax(15.5rem, 1fr) minmax(13rem, 1fr) minmax(11rem, 1fr);
    }
  }
  @media (max-width: 62rem) {
    .panel {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'lfo' 'osc' 'filter' 'env' 'fx' 'wave' 'voice' 'play';
      grid-template-rows: none;
    }
    .env,
    .play {
      grid-template-columns: minmax(0, 1fr);
    }
    .osc {
      justify-content: start;
    }
    .range {
      grid-column: 1 / -1;
    }
    .env .row {
      flex-wrap: wrap;
    }
    .voice {
      justify-content: start;
    }
  }
</style>
