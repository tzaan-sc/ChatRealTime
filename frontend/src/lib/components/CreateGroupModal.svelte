<script>
  import { onMount } from 'svelte';
  import { token } from '../stores/auth';
  import { apiRequest } from '../services/api';
  import { loadUserGroups, selectGroup } from '../stores/chat';
  import { X, Users, Check, Search } from 'lucide-svelte';

  export let onClose = () => {};

  let groupName = '';
  let availableUsers = [];
  let selectedMemberIDs = [];
  let searchQuery = '';
  let isCreating = false;
  let errorMsg = '';

  onMount(async () => {
    try {
      const res = await apiRequest('/chat/users', 'GET', null, $token);
      availableUsers = res.data || [];
    } catch (err) {
      console.error('Lỗi tải danh sách bạn bè:', err);
    }
  });

  $: filteredUsers = availableUsers.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      (u.username && u.username.toLowerCase().includes(q)) ||
      (u.display_name && u.display_name.toLowerCase().includes(q))
    );
  });

  function toggleSelect(userId) {
    if (selectedMemberIDs.includes(userId)) {
      selectedMemberIDs = selectedMemberIDs.filter((id) => id !== userId);
    } else {
      selectedMemberIDs = [...selectedMemberIDs, userId];
    }
  }

  async function handleCreateGroup() {
    if (!groupName.trim()) {
      errorMsg = 'Vui lòng nhập tên nhóm';
      return;
    }

    isCreating = true;
    errorMsg = '';

    try {
      const res = await apiRequest(
        '/groups',
        'POST',
        {
          name: groupName.trim(),
          member_ids: selectedMemberIDs
        },
        $token
      );

      await loadUserGroups();
      if (res.data) {
        selectGroup(res.data);
      }
      onClose();
    } catch (err) {
      errorMsg = err.message || 'Không thể tạo nhóm';
    } finally {
      isCreating = false;
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop" on:click={onClose}>
  <div class="modal-card glass-card" on:click={(e) => e.stopPropagation()}>
    <div class="modal-header">
      <div class="header-title">
        <Users size={20} class="icon-accent" />
        <h3>Tạo Nhóm Trò Chuyện Mới</h3>
      </div>
      <button class="close-btn" on:click={onClose} title="Đóng">
        <X size={18} />
      </button>
    </div>

    {#if errorMsg}
      <div class="error-banner">{errorMsg}</div>
    {/if}

    <div class="form-group">
      <label for="group-name-input">Tên nhóm</label>
      <input
        id="group-name-input"
        type="text"
        placeholder="Ví dụ: Team Dự Án, Hội Bạn Thân..."
        bind:value={groupName}
        maxlength="60"
        required
      />
    </div>

    <div class="members-section">
      <div class="members-header">
        <label for="search-friend-input">Mời bạn bè tham gia ({selectedMemberIDs.length} đã chọn)</label>
        <div class="search-wrap">
          <Search size={14} />
          <input
            id="search-friend-input"
            type="text"
            placeholder="Tìm kiếm bạn bè..."
            bind:value={searchQuery}
          />
        </div>
      </div>

      <div class="user-select-list">
        {#if filteredUsers.length === 0}
          <div class="empty-list">Không tìm thấy người dùng nào</div>
        {:else}
          {#each filteredUsers as u}
            {@const isSelected = selectedMemberIDs.includes(u.id)}
            <div
              class="user-select-row"
              class:selected={isSelected}
              on:click={() => toggleSelect(u.id)}
            >
              <img src={u.avatar_url} alt={u.username} class="user-avatar" />
              <div class="user-meta">
                <span class="name">{u.display_name || u.username}</span>
                <span class="uname">@{u.username}</span>
              </div>
              <div class="check-box" class:checked={isSelected}>
                {#if isSelected}
                  <Check size={14} />
                {/if}
              </div>
            </div>
          {/each}
        {/if}
      </div>
    </div>

    <div class="modal-actions">
      <button class="btn-secondary" on:click={onClose} type="button">Hủy</button>
      <button
        class="btn-primary"
        on:click={handleCreateGroup}
        disabled={isCreating || !groupName.trim()}
      >
        {isCreating ? 'Đang tạo...' : 'Tạo Nhóm'}
      </button>
    </div>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: var(--overlay-scrim);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 20px;
  }

  .modal-card {
    width: 100%;
    max-width: 460px;
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    border-radius: var(--radius-bento);
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 15px;
    box-shadow: 0 5px 0 var(--stamp-shadow);
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .header-title {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  :global(.icon-accent) {
    color: var(--accent-primary);
  }

  .modal-header h3 {
    font-size: 17.5px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .close-btn {
    width: 30px;
    height: 30px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    cursor: pointer;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .close-btn:hover {
    color: var(--paper-ink);
    border-color: var(--honey);
  }

  .error-banner {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    color: var(--danger-deep);
    font-size: 13px;
    font-weight: 700;
    padding: 8px 12px;
    border-radius: 10px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  label {
    font-size: 12.5px;
    font-weight: 800;
    color: var(--paper-muted);
  }

  input[type='text'] {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-btn);
    padding: 10px 14px;
    color: var(--paper-ink);
    font-size: 14px;
    font-weight: 700;
    outline: none;
  }

  input[type='text']:focus {
    border-color: var(--accent-primary);
    background: var(--paper-card);
    box-shadow: 0 0 0 3px var(--border-focus);
  }

  .members-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .members-header {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .search-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: var(--radius-btn);
    padding: 7px 11px;
    color: var(--paper-dim);
  }

  .search-wrap input {
    background: transparent;
    border: none;
    outline: none;
    color: var(--paper-ink);
    font-size: 12.5px;
    width: 100%;
    padding: 0;
  }

  .user-select-list {
    max-height: 200px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-right: 4px;
  }

  .empty-list {
    text-align: center;
    color: var(--paper-muted);
    font-size: 13px;
    padding: 20px 0;
  }

  .user-select-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 11px;
    border-radius: 13px;
    background: var(--paper-soft);
    border: 1.5px solid transparent;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease;
  }

  .user-select-row:hover {
    background: color-mix(in srgb, var(--pastel-honey) 20%, var(--paper-card));
  }

  .user-select-row.selected {
    background: color-mix(in srgb, var(--pastel-sage) 24%, var(--paper-card));
    border-color: var(--accent-primary);
  }

  .user-avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1.5px solid var(--paper-border-strong);
  }

  .user-meta {
    flex: 1;
    margin-left: 10px;
    display: flex;
    flex-direction: column;
  }

  .name {
    font-size: 13px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .uname {
    font-size: 11px;
    color: var(--paper-dim);
  }

  .check-box {
    width: 22px;
    height: 22px;
    border-radius: 7px;
    border: 1.5px solid var(--paper-border-strong);
    background: var(--paper-card);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .check-box.checked {
    background: var(--accent-primary);
    border-color: var(--accent-deep);
    color: #fffaf0;
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 6px;
  }

  .btn-secondary {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    padding: 8px 16px;
    border-radius: var(--radius-btn);
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .btn-primary {
    background: var(--accent-primary);
    border: 1.5px solid var(--accent-deep);
    color: #fffaf0;
    padding: 8px 20px;
    border-radius: var(--radius-btn);
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 3px 0 var(--stamp-shadow-accent);
  }

  .btn-primary:active:not(:disabled) {
    transform: translateY(2px);
    box-shadow: 0 1px 0 var(--stamp-shadow-accent);
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
