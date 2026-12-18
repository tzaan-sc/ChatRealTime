<script>
  import { Pin, ChevronLeft, ChevronRight, X, List } from 'lucide-svelte';

  export let pinnedMessages = [];
  export let onScrollTo = (id) => {};
  export let onUnpin = (id) => {};

  let currentIndex = 0;
  let showAllModal = false;

  $: if (currentIndex >= pinnedMessages.length && pinnedMessages.length > 0) {
    currentIndex = pinnedMessages.length - 1;
  }

  $: currentPin = pinnedMessages[currentIndex] || null;

  function prevPin() {
    if (currentIndex > 0) {
      currentIndex--;
    } else {
      currentIndex = pinnedMessages.length - 1;
    }
  }

  function nextPin() {
    if (currentIndex < pinnedMessages.length - 1) {
      currentIndex++;
    } else {
      currentIndex = 0;
    }
  }

  function getSnippet(msg) {
    if (!msg) return '';
    if (msg.type === 'image') return '🖼️ [Hình ảnh]';
    if (msg.type === 'voice') return '🎙️ [Tin nhắn thoại]';
    if (msg.type === 'file') return `📎 [Tệp] ${msg.file_name || ''}`;
    return msg.content || '';
  }
</script>

{#if pinnedMessages.length > 0 && currentPin}
  <div class="pinned-bar glass-card">
    <div class="pin-icon-wrap">
      <Pin size={16} class="pin-icon" />
    </div>

    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <div
      class="pin-content"
      role="button"
      tabindex="0"
      on:click={() => onScrollTo(currentPin.id)}
      title="Bấm để cuộn tới tin nhắn này"
    >
      <div class="pin-meta">
        <span class="pin-title">Tin nhắn đã ghim</span>
        {#if pinnedMessages.length > 1}
          <span class="pin-count">({currentIndex + 1}/{pinnedMessages.length})</span>
        {/if}
        <span class="pin-author">• {currentPin.sender_name || 'Người gửi'}</span>
      </div>
      <div class="pin-text">{getSnippet(currentPin)}</div>
    </div>

    <div class="pin-actions">
      {#if pinnedMessages.length > 1}
        <button class="pin-nav-btn" on:click={prevPin} title="Tin ghim trước">
          <ChevronLeft size={16} />
        </button>
        <button class="pin-nav-btn" on:click={nextPin} title="Tin ghim kế tiếp">
          <ChevronRight size={16} />
        </button>
        <button class="pin-nav-btn" on:click={() => (showAllModal = true)} title="Xem tất cả tin ghim">
          <List size={16} />
        </button>
      {/if}

      <button class="pin-nav-btn unpin-btn" on:click={() => onUnpin(currentPin.id)} title="Gỡ ghim tin nhắn này">
        <X size={15} />
      </button>
    </div>
  </div>

  <!-- Modal Xem Toàn Bộ Tin Đã Ghim -->
  {#if showAllModal}
    <div class="modal-overlay" on:click|self={() => (showAllModal = false)}>
      <div class="pinned-modal glass-card">
        <div class="modal-header">
          <div class="modal-title-row">
            <Pin size={18} class="pin-icon" />
            <h3>Danh sách tin nhắn đã ghim ({pinnedMessages.length})</h3>
          </div>
          <button class="close-btn" on:click={() => (showAllModal = false)}>
            <X size={18} />
          </button>
        </div>

        <div class="pinned-list">
          {#each pinnedMessages as msg, idx}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <div
              class="pinned-item"
              role="button"
              tabindex="0"
              on:click={() => {
                showAllModal = false;
                onScrollTo(msg.id);
              }}
            >
              <div class="pinned-item-header">
                <strong>{msg.sender_name || 'Thành viên'}</strong>
                <span class="pinned-date">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p class="pinned-item-content">{getSnippet(msg)}</p>
              <div class="pinned-item-footer">
                <button
                  class="item-unpin-btn"
                  on:click|stopPropagation={() => onUnpin(msg.id)}
                >
                  Gỡ ghim
                </button>
              </div>
            </div>
          {/each}
        </div>
      </div>
    </div>
  {/if}
{/if}

<style>
  .pinned-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 18px;
    background: color-mix(in srgb, var(--pastel-honey) 20%, var(--paper-card));
    border-radius: 0;
    border-top: none;
    border-left: none;
    border-right: none;
    border-bottom: 1.5px solid var(--paper-border);
    box-shadow: none;
    z-index: 10;
  }

  .pin-icon-wrap {
    color: var(--honey-deep);
    display: flex;
    align-items: center;
  }

  .pin-content {
    flex: 1;
    min-width: 0;
    cursor: pointer;
    text-align: left;
  }

  .pin-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: var(--honey-deep);
    font-weight: 800;
  }

  .pin-author {
    color: var(--paper-muted);
    font-weight: 700;
  }

  .pin-text {
    font-size: 13px;
    color: var(--paper-ink);
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pin-actions {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .pin-nav-btn {
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    width: 28px;
    height: 28px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .pin-nav-btn:hover {
    transform: translateY(-2px);
    background: var(--honey-light);
  }

  .pin-nav-btn:active {
    transform: scale(0.9);
  }

  .unpin-btn:hover {
    color: var(--danger-color);
    background: color-mix(in srgb, var(--danger-color) 16%, var(--paper-card));
  }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: var(--overlay-scrim);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(4px);
    padding: 16px;
  }

  .pinned-modal {
    width: 480px;
    max-width: 92vw;
    max-height: 80vh;
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    border-radius: var(--radius-bento);
    display: flex;
    flex-direction: column;
    box-shadow: 0 5px 0 var(--stamp-shadow);
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1.5px solid var(--paper-border);
  }

  .modal-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--honey-deep);
  }

  .modal-title-row h3 {
    margin: 0;
    font-size: 16.5px;
    color: var(--paper-ink);
  }

  .close-btn {
    width: 30px;
    height: 30px;
    border-radius: 10px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .close-btn:hover {
    color: var(--paper-ink);
  }

  .pinned-list {
    padding: 16px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .pinned-item {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: 16px;
    padding: 12px;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease;
    text-align: left;
  }

  .pinned-item:hover {
    background: color-mix(in srgb, var(--pastel-honey) 20%, var(--paper-card));
    border-color: var(--honey);
  }

  .pinned-item-header {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    color: var(--accent-primary);
    margin-bottom: 5px;
  }

  .pinned-date {
    font-size: 11px;
    color: var(--paper-dim);
  }

  .pinned-item-content {
    margin: 0 0 8px 0;
    font-size: 13.5px;
    color: var(--paper-ink);
    word-break: break-word;
  }

  .pinned-item-footer {
    display: flex;
    justify-content: flex-end;
  }

  .item-unpin-btn {
    background: var(--paper-card);
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 45%, var(--paper-border));
    color: var(--danger-color);
    font-size: 11.5px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 9px;
    cursor: pointer;
  }

  .item-unpin-btn:hover {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
  }
</style>
