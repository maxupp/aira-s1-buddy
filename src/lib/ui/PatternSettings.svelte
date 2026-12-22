<script lang="ts">
  import { editor } from '../editor.svelte'
  import { PrmDocument } from '../prm/document'
  import { blankPatternText } from '../prm/blank'
  import { parseSetting, SETTING_GROUPS, type Setting } from '../prm/settings'

  let { pattern }: { pattern: PrmDocument } = $props()

  const INIT = PrmDocument.parse(blankPatternText())
  const divisorOf = ({ divisor = 1 }: Setting) => divisor
  const shown = (setting: Setting) => pattern.getInt(setting.key) / divisorOf(setting)

  function commit(setting: Setting, input: HTMLInputElement | HTMLSelectElement) {
    const value = parseSetting(setting, input.value)
    if (value !== null) editor.edit((doc) => doc.setInt(setting.key, value))
    input.value = String(shown(setting))
  }
  const reset = ({ key }: Setting) => editor.edit((doc) => doc.setInt(key, INIT.getInt(key)))
</script>

<div class="groups">
  {#each SETTING_GROUPS as { title, settings } (title)}
    <fieldset>
      <legend>{title}</legend>
      {#each settings as setting (setting.key)}
        <label>
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <span title="Double-click to reset" ondblclick={() => reset(setting)}>{setting.label}{setting.unit ? ` (${setting.unit})` : ''}</span>
          {#if setting.options}
            <select value={String(shown(setting))} onchange={(e) => commit(setting, e.currentTarget)}>
              {#each setting.options as option, i (option)}<option value={String(i)}>{option}</option>{/each}
            </select>
          {:else}
            <input
              type="number"
              min={setting.min / divisorOf(setting)}
              max={setting.max / divisorOf(setting)}
              step={1 / divisorOf(setting)}
              value={shown(setting)}
              onchange={(e) => commit(setting, e.currentTarget)}
            />
          {/if}
        </label>
      {/each}
    </fieldset>
  {/each}
</div>

<style>
  .groups {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
    gap: 1.25rem 2.5rem;
  }
  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    padding: 0 0 0.4rem;
    font-size: 0.875rem;
    font-weight: 600;
  }
  label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 4px;
    font-size: 0.8125rem;
  }
  label span {
    color: var(--muted);
    user-select: none;
  }
  select,
  input {
    flex: 0 1 9.5rem;
    width: 9.5rem;
  }
</style>
