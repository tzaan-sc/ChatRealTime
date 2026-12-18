<script>
  import { currentUser } from '../stores/auth';
  import {
    conversations,
    userGroups,
    selectConversation,
    selectGroup,
    openSavedMessages
  } from '../stores/chat';
  import { makeDraggable, getNextMascotQuote, createHeartParticles } from '../utils/cozyMotion';
  import MascotCat from './MascotCat.svelte';
  import ThemeSwitcher from './ThemeSwitcher.svelte';
  import { Search, Sparkles, X, Bookmark, MessageCircle, Users, HelpCircle } from 'lucide-svelte';

  let isOpen = false;
  let isDragging = false;
  let mood = 'happy';
  let quote = 'Kéo mình đi đâu cũng được, hoặc bấm để tìm nhanh nhé!';
  let hearts = [];
  let quickQuery = '';
  let widgetEl;
  let popVertical = 'up'; // 'up' | 'down'
  let popHorizontal = 'left'; // 'left' (anchors right: 0) | 'right' (anchors left: 0)

  $: filteredConvs = ($conversations || [])
    .filter((c) => {
      if (!quickQuery.trim()) return true;
      const name = (c.other_user?.display_name || c.other_user?.username || '').toLowerCase();
      return name.includes(quickQuery.toLowerCase());
    })
    .slice(0, 4);

  $: filteredGrps = ($userGroups || [])
    .filter((g) => {
      if (!quickQuery.trim()) return true;
      return (g.name || '').toLowerCase().includes(quickQuery.toLowerCase());
    })
    .slice(0, 3);

  function togglePopover() {
    if (!isOpen && widgetEl && typeof window !== 'undefined') {
      const rect = widgetEl.getBoundingClientRect();
      popVertical = rect.top < 360 ? 'down' : 'up';
      popHorizontal = rect.left < 260 ? 'right' : 'left';
    }
    isOpen = !isOpen;
    if (isOpen) {
      mood = 'excited';
      setTimeout(() => (mood = 'happy'), 700);
    }
  }

  function petPocketCat() {
    mood = 'petted';
    quote = getNextMascotQuote();
    hearts = [...hearts, ...createHeartParticles(4)];
    setTimeout(() => {
      mood = 'happy';
    }, 950);
    setTimeout(() => {
      hearts = hearts.slice(4);
    }, 1150);
  }

  function jumpToConv(item) {
    selectConversation(item);
    isOpen = false;
    quickQuery = '';
  }

  function jumpToGroup(g) {
    selectGroup(g);
    isOpen = false;
    quickQuery = '';
  }

  function jumpToSaved() {
    openSavedMessages();
    isOpen = false;
  }
</script>

<div
  class="pocket-mascot-widget"
  class:dragging={isDragging}
  bind:this={widgetEl}
  use:makeDraggable={{
    storageKey: 'cozy_mochi_pocket_v1',
    onDragState: ({ dragging }) => (isDragging = dragging)
  }}
>
  <!-- Floating Quick Help / Quick Jump Popover -->
  {#if isOpen}
    <div
      class="pocket-popover"
      class:open-down={popVertical === 'down'}
      class:align-left={popHorizontal === 'right'}
      data-no-drag="true"
      role="dialog"
      aria-label="Trợ giúp & Tìm nhanh Mochi"
    >
      <div class="popover-head">
        <div class="pop-title-group">
          <Sparkles size={15} class="honey-sparkle" />
          <h4>Góc trợ giúp Mochi.</h4>
        </div>
        <button type="button" class="pop-close-btn" on:click={() => (isOpen = false)} title="Đóng">
          <X size={15} />
        </button>
      </div>

      <!-- Mini Speech Bubble + Pet Button -->
      <div class="mochi-mini-quote">
        <p>“{quote}”</p>
        <button type="button" class="pet-mini-btn stamp-btn stamp-btn-honey" on:click={petPocketCat}>
          🐾 Xoa đầu
        </button>
      </div>

      <!-- Quick Jump Search (when logged in) -->
      {#if $currentUser}
        <div class="quick-search-wrap">
          <Search size={14} class="qs-icon" />
          <input
            type="text"
            placeholder="Tìm nhanh bạn bè, nhóm..."
            bind:value={quickQuery}
          />
        </div>

        <div class="quick-jump-list">
          <button type="button" class="jump-row saved-row" on:click={jumpToSaved}>
            <Bookmark size={14} />
            <span>Tin nhắn đã lưu (Cloud)</span>
          </button>

          {#each filteredConvs as item}
            <button type="button" class="jump-row" on:click={() => jumpToConv(item)}>
              <MessageCircle size={14} />
              <span class="jump-name">{item.other_user?.display_name || item.other_user?.username}</span>
              {#if item.unread_count > 0}
                <span class="jump-badge">{item.unread_count}</span>
              {/if}
            </button>
          {/each}

          {#each filteredGrps as g}
            <button type="button" class="jump-row" on:click={() => jumpToGroup(g)}>
              <Users size={14} />
              <span class="jump-name">{g.name}</span>
            </button>
          {/each}
        </div>
      {:else}
        <div class="guest-tips">
          <div class="tip-row">
            <HelpCircle size={14} />
            <span>Xoa đầu bé Mochi lớn ở trang chủ để nhận lời chúc & bắn tim!</span>
          </div>
          <div class="tip-row">
            <HelpCircle size={14} />
            <span>Đổi bầu trời Ngày / Đêm hoặc 5 bảng màu dễ thương ngay bên dưới.</span>
          </div>
        </div>
      {/if}

      <div class="popover-theme-bar">
        <span class="mini-label">Bảng màu & Đêm dịu</span>
        <ThemeSwitcher compact={true} />
      </div>

      <div class="popover-hints">
        <span>✨ Mẹo: Kéo túi Mochi đi mọi nơi • Dán ảnh bằng Ctrl+V</span>
      </div>
    </div>
  {/if}

  <!-- Heart Burst Particles -->
  <div class="pocket-hearts" aria-hidden="true">
    {#each hearts as h (h.id)}
      <span
        class="p-heart"
        style="left: {h.left}%; top: {h.top}%; --dx: {h.dx}; --dx2: {h.dx2}; animation-delay: {h.delay};"
      >
        {h.symbol}
      </span>
    {/each}
  </div>

  <!-- Draggable Stitched Pocket Button with Peeking Cat -->
  <button
    type="button"
    class="pocket-trigger"
    class:open={isOpen}
    on:click={togglePopover}
    title="Kéo thả Mochi hoặc bấm mở Trợ giúp & Tìm nhanh"
    aria-expanded={isOpen}
  >
    <div class="cat-peek-wrap" class:squished={mood === 'petted'}>
      <MascotCat pose="peek" {mood} size={64} />
    </div>
    <div class="stitched-pocket">
      <div class="stitch-line"></div>
      <span class="pocket-tag">Mochi</span>
      <span class="pocket-button-dot"></span>
    </div>
  </button>
</div>

<style>
  .pocket-mascot-widget {
    position: fixed;
    right: 22px;
    bottom: 20px;
    z-index: 950;
    user-select: none;
    touch-action: none;
  }

  .pocket-mascot-widget.dragging .pocket-trigger {
    cursor: grabbing;
    transform: scale(1.06) rotate(-4deg);
  }

  .pocket-trigger {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    background: transparent;
    border: none;
    padding: 0;
    cursor: grab;
    transition: transform var(--dur-base) var(--ease-spring);
  }

  .pocket-trigger:hover {
    transform: translateY(-4px);
  }

  .pocket-trigger:active {
    transform: scale(0.94);
  }

  .cat-peek-wrap {
    margin-bottom: -16px;
    z-index: 2;
    transition: transform var(--dur-base) var(--ease-spring);
  }

  .pocket-trigger:hover .cat-peek-wrap {
    transform: translateY(-4px);
  }

  .cat-peek-wrap.squished {
    animation: cozySquish 0.45s var(--ease-spring);
  }

  /* Stitched Storybook Pocket */
  .stitched-pocket {
    position: relative;
    z-index: 3;
    width: 74px;
    height: 44px;
    border-radius: 10px 10px 26px 26px;
    background: var(--nav-bg);
    border: 2px solid var(--nav-bg-deep);
    box-shadow: 0 4px 0 var(--nav-bg-deep);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-top: 4px;
  }

  .stitch-line {
    position: absolute;
    inset: 4px;
    border-radius: 6px 6px 21px 21px;
    border: 1.5px dashed rgba(255, 250, 240, 0.55);
    pointer-events: none;
  }

  .pocket-tag {
    font-size: 11px;
    font-weight: 900;
    color: var(--nav-text);
    letter-spacing: 0.02em;
    line-height: 1;
  }

  .pocket-button-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    margin-top: 4px;
  }

  /* Popover */
  .pocket-popover {
    position: absolute;
    right: 0;
    bottom: 94px;
    width: 292px;
    max-width: calc(100vw - 28px);
    max-height: calc(100vh - 130px);
    overflow-y: auto;
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    border-radius: var(--radius-card);
    box-shadow: 0 5px 0 var(--stamp-shadow);
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 11px;
    animation: cozyPopIn 280ms var(--ease-spring);
    transform-origin: bottom right;
    touch-action: auto;
  }

  .pocket-popover.open-down {
    bottom: auto;
    top: 94px;
    transform-origin: top right;
  }

  .pocket-popover.align-left {
    right: auto;
    left: 0;
    transform-origin: bottom left;
  }

  .pocket-popover.open-down.align-left {
    transform-origin: top left;
  }

  .popover-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .pop-title-group {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  :global(.honey-sparkle) {
    color: var(--honey);
  }

  .popover-head h4 {
    font-size: 15px;
    font-weight: 900;
    color: var(--paper-ink);
    margin: 0;
  }

  .pop-close-btn {
    width: 28px;
    height: 28px;
    border-radius: 10px;
    border: 1.5px solid var(--paper-border);
    background: var(--paper-soft);
    color: var(--paper-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform var(--dur-fast) var(--ease-spring), color 150ms ease;
  }

  .pop-close-btn:hover {
    transform: translateY(-2px);
    color: var(--paper-ink);
  }

  .pop-close-btn:active {
    transform: scale(0.9);
  }

  .mochi-mini-quote {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 11px;
    border-radius: 14px;
    background: color-mix(in srgb, var(--pastel-honey) 20%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-honey) 45%, var(--paper-border));
  }

  .mochi-mini-quote p {
    font-size: 12px;
    font-weight: 700;
    color: var(--paper-ink);
    line-height: 1.35;
    margin: 0;
  }

  .pet-mini-btn {
    padding: 5px 9px;
    font-size: 11px;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .quick-search-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 7px 11px;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
  }

  :global(.qs-icon) {
    color: var(--paper-dim);
    flex-shrink: 0;
  }

  .quick-search-wrap input {
    border: none;
    background: transparent;
    color: var(--paper-ink);
    font-size: 12.5px;
    width: 100%;
    outline: none;
  }

  .quick-jump-list {
    display: flex;
    flex-direction: column;
    gap: 5px;
    max-height: 170px;
    overflow-y: auto;
  }

  .jump-row {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 7px 10px;
    border-radius: 11px;
    border: 1.5px solid transparent;
    background: var(--paper-soft);
    color: var(--paper-ink);
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    text-align: left;
    transition: background-color 150ms ease, transform var(--dur-fast) var(--ease-spring);
  }

  .jump-row:hover {
    background: color-mix(in srgb, var(--pastel-sage) 24%, var(--paper-card));
    border-color: color-mix(in srgb, var(--pastel-sage) 50%, var(--paper-border));
    transform: translateX(2px);
  }

  .jump-row.saved-row {
    background: color-mix(in srgb, var(--pastel-sky) 20%, var(--paper-card));
    border-color: color-mix(in srgb, var(--pastel-sky) 40%, var(--paper-border));
  }

  .jump-name {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .jump-badge {
    background: var(--honey);
    color: var(--honey-ink);
    font-size: 10.5px;
    font-weight: 900;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
  }

  .guest-tips {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .tip-row {
    display: flex;
    align-items: flex-start;
    gap: 7px;
    font-size: 12px;
    line-height: 1.4;
    color: var(--paper-muted);
    padding: 7px 9px;
    border-radius: 11px;
    background: var(--paper-soft);
  }

  .popover-theme-bar {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 6px;
    border-top: 1.5px dashed var(--paper-border);
  }

  .mini-label {
    font-size: 11px;
    font-weight: 800;
    color: var(--paper-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .popover-hints {
    font-size: 11px;
    color: var(--paper-dim);
    text-align: center;
  }

  .pocket-hearts {
    position: absolute;
    inset: -40px -20px 20px -20px;
    pointer-events: none;
    overflow: visible;
    z-index: 10;
  }

  .p-heart {
    position: absolute;
    font-size: 16px;
    animation: heartFloatUp 1.05s var(--ease-expo-out) forwards;
  }
</style>
