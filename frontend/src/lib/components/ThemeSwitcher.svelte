<script>
  import { PALETTES, colorPalette, themeMode, setColorPalette, toggleThemeMode } from '../stores/theme';
  import { Sun, Moon, Check } from 'lucide-svelte';

  export let compact = false;
  export let onDarkSurface = false;
</script>

<div class="theme-switcher" class:compact class:on-dark={onDarkSurface}>
  <div class="palette-dots" role="radiogroup" aria-label="Chọn bảng màu">
    {#each PALETTES as p}
      {@const active = $colorPalette === p.id}
      <button
        type="button"
        class="palette-dot"
        class:active
        style="--dot-color: {p.navHex}; --dot-ring: {p.ringHex};"
        title="{p.emoji} {p.name}"
        aria-label="Bảng màu {p.name}"
        aria-checked={active}
        role="radio"
        on:click={() => setColorPalette(p.id)}
      >
        {#if active}
          <Check size={compact ? 11 : 12} strokeWidth={3} />
        {/if}
      </button>
    {/each}
  </div>

  <button
    type="button"
    class="mode-toggle-btn"
    title={$themeMode === 'dark' ? 'Chuyển sang chế độ Giấy Sáng' : 'Chuyển sang chế độ Đêm Dịu'}
    aria-label="Chuyển đổi Dark Mode"
    on:click={toggleThemeMode}
  >
    {#if $themeMode === 'dark'}
      <Sun size={compact ? 14 : 15} />
      {#if !compact}<span>Sáng</span>{/if}
    {:else}
      <Moon size={compact ? 14 : 15} />
      {#if !compact}<span>Tối</span>{/if}
    {/if}
  </button>
</div>

<style>
  .theme-switcher {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 5px 8px;
    border-radius: var(--radius-pill);
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .theme-switcher.on-dark {
    background: rgba(255, 250, 240, 0.14);
    border-color: rgba(255, 250, 240, 0.28);
    box-shadow: 0 2px 0 rgba(0, 0, 0, 0.22);
  }

  .theme-switcher.compact {
    padding: 4px 6px;
    gap: 6px;
  }

  .palette-dots {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .palette-dot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid var(--dot-ring);
    background: var(--dot-color);
    color: #fffaf0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: transform var(--dur-fast) var(--ease-spring), box-shadow var(--dur-fast) ease;
  }

  .compact .palette-dot {
    width: 19px;
    height: 19px;
  }

  .palette-dot:hover {
    transform: translateY(-2px) scale(1.1);
  }

  .palette-dot:active {
    transform: scale(0.88);
  }

  .palette-dot.active {
    box-shadow: 0 0 0 2px var(--paper-card), 0 0 0 4px var(--dot-color);
    transform: scale(1.06);
  }

  .on-dark .palette-dot.active {
    box-shadow: 0 0 0 2px var(--nav-bg), 0 0 0 3.5px var(--honey-light);
  }

  .mode-toggle-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: var(--radius-pill);
    border: 1.5px solid var(--honey-deep);
    background: var(--honey-light);
    color: var(--honey-ink);
    font-size: 11.5px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
    transition: transform var(--dur-fast) var(--ease-spring), box-shadow var(--dur-fast) ease;
  }

  .compact .mode-toggle-btn {
    padding: 4px 7px;
  }

  .mode-toggle-btn:hover {
    transform: translateY(-1px);
  }

  .mode-toggle-btn:active {
    transform: translateY(1px) scale(0.94);
    box-shadow: 0 1px 0 var(--stamp-shadow-honey);
  }
</style>
