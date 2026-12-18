<script>
  import { X, Search, Share2, Check, User, Users } from 'lucide-svelte';
  import { conversations, userGroups } from '../stores/chat';
  import { currentUser } from '../stores/auth';
  import { wsService } from '../services/websocket';

  export let messageToForward = null;
  export let onClose = () => {};

  let searchQuery = '';
  let withOriginalSender = true;
  let activeTab = 'chats'; // 'chats' hoặc 'groups'
  let isSent = false;
  let sentTargetName = '';

  $: filteredConversations = $conversations.filter((c) => {
    const name = (c.other_user?.display_name || c.other_user?.username || '').toLowerCase();
    return name.includes(searchQuery.toLowerCase());
  });

  $: filteredGroups = $userGroups.filter((g) => {
    return (g.name || '').toLowerCase().includes(searchQuery.toLowerCase());
  });

  function forwardTo(target, isGroup) {
    if (!messageToForward) return;

    let forwardSnippet = null;
    if (withOriginalSender) {
      forwardSnippet = {
        original_sender_id: messageToForward.sender_id,
        original_sender_name: messageToForward.sender_name || 'Người dùng',
        original_message_id: messageToForward.id,
        is_anonymous: false
      };
    } else {
      forwardSnippet = {
        is_anonymous: true
      };
    }

    if (isGroup) {
      wsService.send('group:send', {
        group_id: target.id,
        content: messageToForward.content,
        type: messageToForward.type || 'text',
        file_name: messageToForward.file_name,
        file_size: messageToForward.file_size,
        forward_from: forwardSnippet
      });
      sentTargetName = target.name;
    } else {
      wsService.send('chat:send', {
        receiver_id: target.other_user.id,
        content: messageToForward.content,
        type: messageToForward.type || 'text',
        file_name: messageToForward.file_name,
        file_size: messageToForward.file_size,
        forward_from: forwardSnippet
      });
      sentTargetName = target.other_user.display_name || target.other_user.username;
    }

    isSent = true;
    setTimeout(() => {
      onClose();
    }, 1200);
  }
</script>

<div class="modal-backdrop" on:click|self={onClose}>
  <div class="modal-box glass-card">
    <div class="modal-header">
      <div class="title-wrap">
        <Share2 size={18} class="header-icon" />
        <h3>Chuyển tiếp tin nhắn</h3>
      </div>
      <button class="close-btn" on:click={onClose}>
        <X size={18} />
      </button>
    </div>

    <!-- Xem trước tin chuyển tiếp -->
    <div class="preview-box">
      <span class="preview-label">Nội dung chuyển tiếp:</span>
      <p class="preview-content">{messageToForward?.content || '[Tệp đính kèm]'}</p>
    </div>

    <!-- Tùy chọn nguồn gửi -->
    <div class="forward-options">
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label class="toggle-option">
        <input type="checkbox" bind:checked={withOriginalSender} />
        <span>Kèm tên người gửi gốc (Ghi nhận nguồn)</span>
      </label>
      <span class="option-hint">
        {withOriginalSender ? 'Người nhận sẽ thấy tin nhắn được chuyển tiếp từ ' + (messageToForward?.sender_name || 'người gửi') : 'Chuyển tiếp ẩn danh (không hiện tên người gửi ban đầu)'}
      </span>
    </div>

    <!-- Tìm kiếm người nhận -->
    <div class="search-box">
      <Search size={16} class="search-icon" />
      <input
        type="text"
        placeholder="Tìm bạn bè hoặc nhóm..."
        bind:value={searchQuery}
      />
    </div>

    <!-- Tabs chuyển danh sách -->
    <div class="tabs-row">
      <button
        class="tab-btn"
        class:active={activeTab === 'chats'}
        on:click={() => (activeTab = 'chats')}
      >
        <User size={14} /> Bạn bè ({filteredConversations.length})
      </button>
      <button
        class="tab-btn"
        class:active={activeTab === 'groups'}
        on:click={() => (activeTab = 'groups')}
      >
        <Users size={14} /> Nhóm ({filteredGroups.length})
      </button>
    </div>

    <!-- Danh sách đích gửi -->
    <div class="targets-list">
      {#if isSent}
        <div class="sent-success">
          <Check size={28} class="check-icon" />
          <p>Đã chuyển tiếp tới <strong>{sentTargetName}</strong> thành công!</p>
        </div>
      {:else if activeTab === 'chats'}
        {#if filteredConversations.length === 0}
          <div class="empty-list">Không tìm thấy cuộc trò chuyện nào</div>
        {:else}
          {#each filteredConversations as c}
            <button class="target-item" on:click={() => forwardTo(c, false)}>
              <img
                src={c.other_user?.avatar_url || `https://api.dicebear.com/7.x/identicon/svg?seed=${c.other_user?.id}`}
                alt="avatar"
                class="target-avatar"
              />
              <div class="target-info">
                <span class="target-name">{c.other_user?.display_name || c.other_user?.username}</span>
                <span class="target-sub">@{c.other_user?.username}</span>
              </div>
              <span class="send-badge">Gửi</span>
            </button>
          {/each}
        {/if}
      {:else}
        {#if filteredGroups.length === 0}
          <div class="empty-list">Không tìm thấy nhóm nào</div>
        {:else}
          {#each filteredGroups as g}
            <button class="target-item" on:click={() => forwardTo(g, true)}>
              <img
                src={g.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${g.id}`}
                alt="avatar"
                class="target-avatar"
              />
              <div class="target-info">
                <span class="target-name">{g.name}</span>
                <span class="target-sub">Nhóm chat</span>
              </div>
              <span class="send-badge">Gửi</span>
            </button>
          {/each}
        {/if}
      {/if}
    </div>
  </div>
</div>

<style>
  .modal-backdrop {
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

  .modal-box {
    width: 440px;
    max-width: 94vw;
    max-height: 85vh;
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    border-radius: var(--radius-bento);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 5px 0 var(--stamp-shadow);
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 18px;
    border-bottom: 1.5px solid var(--paper-border);
  }

  .title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--accent-primary);
  }

  .title-wrap h3 {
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

  .preview-box {
    margin: 12px 16px 8px;
    padding: 10px 12px;
    background: color-mix(in srgb, var(--pastel-honey) 18%, var(--paper-card));
    border-left: 3.5px solid var(--honey);
    border-radius: 10px;
  }

  .preview-label {
    font-size: 11px;
    font-weight: 800;
    color: var(--paper-muted);
    display: block;
    margin-bottom: 3px;
  }

  .preview-content {
    margin: 0;
    font-size: 13px;
    color: var(--paper-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .forward-options {
    padding: 8px 16px;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .toggle-option {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
    color: var(--paper-ink);
    cursor: pointer;
  }

  .toggle-option input {
    accent-color: var(--accent-primary);
    width: 16px;
    height: 16px;
  }

  .option-hint {
    font-size: 11.5px;
    color: var(--paper-muted);
    margin-left: 24px;
  }

  .search-box {
    margin: 8px 16px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 12px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: var(--radius-btn);
  }

  .search-box input {
    flex: 1;
    background: transparent;
    border: none;
    color: var(--paper-ink);
    font-size: 13px;
    outline: none;
  }

  .tabs-row {
    display: flex;
    gap: 6px;
    margin: 0 16px 6px;
  }

  .tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: var(--radius-btn);
    color: var(--paper-muted);
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
  }

  .tab-btn.active {
    background: var(--nav-bg);
    border-color: var(--nav-bg-deep);
    color: var(--nav-text);
  }

  .targets-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px 16px 14px;
    min-height: 180px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .target-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    background: var(--paper-soft);
    border: 1.5px solid transparent;
    border-radius: 13px;
    cursor: pointer;
    text-align: left;
    width: 100%;
    transition: background-color 150ms ease, border-color 150ms ease;
  }

  .target-item:hover {
    background: color-mix(in srgb, var(--pastel-honey) 22%, var(--paper-card));
    border-color: var(--honey);
  }

  .target-avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    object-fit: cover;
    border: 1.5px solid var(--paper-border-strong);
  }

  .target-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .target-name {
    font-size: 13px;
    font-weight: 800;
    color: var(--paper-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .target-sub {
    font-size: 11px;
    color: var(--paper-dim);
  }

  .send-badge {
    padding: 4px 11px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    border-radius: 9px;
    font-size: 11.5px;
    font-weight: 900;
  }

  .empty-list {
    text-align: center;
    color: var(--paper-muted);
    font-size: 13px;
    margin-top: 40px;
  }

  .sent-success {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin: 40px 0;
    color: var(--success-color);
    font-size: 14px;
    font-weight: 800;
  }
</style>
