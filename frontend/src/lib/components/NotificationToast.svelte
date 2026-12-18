<script>
  import { activeToasts, removeToast } from '../stores/notification';
  import { conversations, selectConversation, userGroups, selectGroup } from '../stores/chat';
  import { X, MessageSquare, ArrowRight } from 'lucide-svelte';

  function handleClickToast(toast) {
    if (toast.conversationId) {
      const conv = $conversations.find((c) => c.conversation?.custom_id === toast.conversationId);
      if (conv) {
        selectConversation(conv);
      }
    } else if (toast.groupId) {
      const grp = $userGroups.find((g) => g.id === toast.groupId);
      if (grp) {
        selectGroup(grp);
      }
    }
    removeToast(toast.id);
  }
</script>

{#if $activeToasts.length > 0}
  <div class="toast-container">
    {#each $activeToasts as toast (toast.id)}
      <div class="toast-card glass-toast">
        <div class="toast-avatar-box">
          {#if toast.senderAvatar}
            <img src={toast.senderAvatar} alt="avatar" class="toast-avatar" />
          {:else}
            <div class="toast-avatar-fallback">
              <MessageSquare size={16} />
            </div>
          {/if}
        </div>

        <div class="toast-body" role="button" tabindex="0" on:click={() => handleClickToast(toast)} on:keydown={(e) => e.key === 'Enter' && handleClickToast(toast)}>
          <div class="toast-header">
            <span class="toast-title">{toast.title || 'Tin nhắn mới'}</span>
            <span class="toast-sender">{toast.senderName}</span>
          </div>
          <p class="toast-content">{toast.content}</p>
        </div>

        <div class="toast-actions">
          <button class="toast-action-btn" title="Xem tin nhắn" on:click={() => handleClickToast(toast)}>
            <span>Xem</span>
            <ArrowRight size={13} />
          </button>
          <button class="toast-close-btn" title="Đóng" on:click|stopPropagation={() => removeToast(toast.id)}>
            <X size={15} />
          </button>
        </div>

        <div class="toast-progress-bar"></div>
      </div>
    {/each}
  </div>
{/if}

<style>
  .toast-container {
    position: fixed;
    top: 18px;
    right: 18px;
    z-index: 9999;
    display: flex;
    flex-direction: column;
    gap: 10px;
    pointer-events: none;
  }

  .toast-card {
    pointer-events: auto;
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 310px;
    max-width: 410px;
    padding: 12px 14px;
    border-radius: var(--radius-card);
    overflow: hidden;
    animation: toastSlideIn 320ms var(--ease-spring);
  }

  .glass-toast {
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 4px 0 var(--stamp-shadow);
  }

  .glass-toast:hover {
    border-color: var(--honey);
  }

  @keyframes toastSlideIn {
    from {
      opacity: 0;
      transform: translateX(48px) scale(0.94);
    }
    to {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }

  .toast-avatar-box {
    flex-shrink: 0;
  }

  .toast-avatar {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    object-fit: cover;
    border: 2px solid var(--honey);
  }

  .toast-avatar-fallback {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--pastel-honey) 28%, var(--paper-card));
    border: 1.5px solid var(--honey-deep);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--honey-ink);
  }

  .toast-body {
    flex: 1;
    min-width: 0;
    cursor: pointer;
  }

  .toast-header {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 2px;
  }

  .toast-title {
    font-size: 0.72rem;
    font-weight: 900;
    color: var(--accent-primary);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .toast-sender {
    font-size: 0.85rem;
    font-weight: 800;
    color: var(--paper-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .toast-content {
    font-size: 0.8rem;
    color: var(--paper-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;
  }

  .toast-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .toast-action-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 11px;
    border-radius: 10px;
    border: 1.5px solid var(--accent-deep);
    background: var(--accent-primary);
    color: #fffaf0;
    font-size: 0.76rem;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow-accent);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .toast-action-btn:hover {
    transform: translateY(-1px);
  }

  .toast-action-btn:active {
    transform: translateY(1px);
  }

  .toast-close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 10px;
    border: 1.5px solid var(--paper-border);
    background: var(--paper-soft);
    color: var(--paper-muted);
    cursor: pointer;
  }

  .toast-close-btn:hover {
    color: var(--paper-ink);
    border-color: var(--honey);
  }

  .toast-progress-bar {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 3.5px;
    width: 100%;
    background: var(--honey);
    animation: toastProgress 4.5s linear forwards;
  }

  @keyframes toastProgress {
    from {
      width: 100%;
    }
    to {
      width: 0%;
    }
  }
</style>
