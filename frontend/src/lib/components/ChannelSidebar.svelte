<script>
  import {
    activeGroup,
    activeChannel,
    selectChannel,
    deleteChannel,
    deleteCategory,
    channelUnreadCounts,
    groupEvents,
    getGroupEvents
  } from '../stores/chat';
  import { currentUser } from '../stores/auth';
  import {
    Hash,
    Megaphone,
    ChevronDown,
    ChevronRight,
    Plus,
    Trash2,
    Settings,
    Users,
    Calendar,
    BarChart3
  } from 'lucide-svelte';
  import CreateChannelModal from './CreateChannelModal.svelte';
  import GroupEventsModal from './GroupEventsModal.svelte';
  import GroupAnalyticsModal from './GroupAnalyticsModal.svelte';

  export let onOpenMembersModal = () => {};

  let showCreateModal = false;
  let showEventsModal = false;
  let showAnalyticsModal = false;
  let targetCategoryID = '';
  let collapsedCategories = {}; // map catID -> boolean

  $: if ($activeGroup?.id) {
    getGroupEvents($activeGroup.id);
  }

  $: amIAdmin =
    $activeGroup?.creator_id === $currentUser?.id ||
    $activeGroup?.members?.some((m) => m.id === $currentUser?.id && m.is_admin);

  $: categories = $activeGroup?.categories || [];
  $: channels = $activeGroup?.channels || [];

  // Phân nhóm channels theo category_id
  $: categorizedChannels = categories.map((cat) => ({
    category: cat,
    channels: channels.filter((c) => c.category_id === cat.id)
  }));

  $: uncategorizedChannels = channels.filter(
    (c) => !c.category_id || !categories.some((cat) => cat.id === c.category_id)
  );

  function toggleCollapse(catId) {
    collapsedCategories[catId] = !collapsedCategories[catId];
  }

  function openCreateModal(catId = '') {
    targetCategoryID = catId;
    showCreateModal = true;
  }

  async function handleDeleteChannel(channel, e) {
    e.stopPropagation();
    if (!confirm(`Bạn có chắc chắn muốn xóa kênh #${channel.name}? Toàn bộ tin nhắn trong kênh này sẽ bị xóa.`)) {
      return;
    }
    try {
      await deleteChannel($activeGroup.id, channel.id);
    } catch (err) {
      alert(err.message || 'Không thể xóa kênh');
    }
  }

  async function handleDeleteCategory(category, e) {
    e.stopPropagation();
    if (!confirm(`Bạn có chắc chắn muốn xóa danh mục "${category.name}"?`)) {
      return;
    }
    try {
      await deleteCategory($activeGroup.id, category.id);
    } catch (err) {
      alert(err.message || 'Không thể xóa danh mục');
    }
  }
</script>

<aside class="channel-sidebar">
  <!-- Group Header Banner -->
  <div class="group-header">
    <div class="header-left">
      <img
        src={$activeGroup?.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${$activeGroup?.id}`}
        alt="avatar"
        class="group-badge"
      />
      <div class="header-info">
        <h2 class="group-name" title={$activeGroup?.name}>{$activeGroup?.name || 'Cộng đồng'}</h2>
        <span class="group-members-count">
          {$activeGroup?.member_count || $activeGroup?.members?.length || 0} thành viên
        </span>
      </div>
    </div>
    <div class="header-tools">
      <button class="tool-btn" on:click={() => (showAnalyticsModal = true)} title="Thống kê hoạt động nhóm">
        <BarChart3 size={16} />
      </button>
      <button class="tool-btn" on:click={onOpenMembersModal} title="Quản lý thành viên & Cài đặt">
        <Settings size={16} />
      </button>
      {#if amIAdmin}
        <button class="tool-btn add-btn" on:click={() => openCreateModal('')} title="Thêm Kênh / Danh Mục mới">
          <Plus size={16} />
        </button>
      {/if}
    </div>
  </div>

  <!-- Group Events Banner / Trigger -->
  <button class="events-trigger-btn" on:click={() => (showEventsModal = true)}>
    <div class="events-trigger-left">
      <Calendar size={14} class="event-cal-icon" />
      <span>Sự kiện nhóm</span>
    </div>
    {#if $groupEvents.length > 0}
      <span class="events-count-badge">{$groupEvents.length}</span>
    {/if}
  </button>

  <!-- Channel Navigation Tree -->
  <div class="channel-tree">
    <!-- Uncategorized Channels nếu có -->
    {#if uncategorizedChannels.length > 0}
      <div class="category-block">
        <div class="category-header">
          <span class="cat-title">KÊNH CHUNG</span>
        </div>
        <div class="channel-list">
          {#each uncategorizedChannels as chan}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="channel-item"
              class:active={$activeChannel?.id === chan.id}
              class:announcement={chan.type === 'announcement'}
              on:click={() => selectChannel(chan)}
            >
              <div class="chan-left">
                {#if chan.type === 'announcement'}
                  <Megaphone size={15} class="chan-icon announcement-icon" />
                {:else}
                  <Hash size={15} class="chan-icon" />
                {/if}
                <span class="chan-name">{chan.name}</span>
              </div>
              <div class="chan-right">
                {#if ($channelUnreadCounts[chan.id] || 0) > 0}
                  <span class="unread-pill">{$channelUnreadCounts[chan.id]}</span>
                {/if}
                {#if amIAdmin && uncategorizedChannels.length + channels.length > 1}
                  <button
                    class="chan-action-btn"
                    on:click={(e) => handleDeleteChannel(chan, e)}
                    title="Xóa kênh"
                  >
                    <Trash2 size={13} />
                  </button>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Categorized Channels -->
    {#each categorizedChannels as item}
      {@const isCollapsed = collapsedCategories[item.category.id]}
      <div class="category-block">
        <div class="category-header" on:click={() => toggleCollapse(item.category.id)}>
          <div class="cat-left">
            {#if isCollapsed}
              <ChevronRight size={13} class="arrow-icon" />
            {:else}
              <ChevronDown size={13} class="arrow-icon" />
            {/if}
            <span class="cat-title">{item.category.name}</span>
          </div>

          {#if amIAdmin}
            <div class="cat-actions" on:click|stopPropagation>
              <button
                class="cat-action-btn"
                on:click={() => openCreateModal(item.category.id)}
                title="Tạo kênh trong danh mục này"
              >
                <Plus size={14} />
              </button>
              {#if item.channels.length === 0}
                <button
                  class="cat-action-btn danger"
                  on:click={(e) => handleDeleteCategory(item.category, e)}
                  title="Xóa danh mục trống"
                >
                  <Trash2 size={13} />
                </button>
              {/if}
            </div>
          {/if}
        </div>

        {#if !isCollapsed}
          <div class="channel-list">
            {#if item.channels.length === 0}
              <div class="empty-channel-hint">Chưa có kênh nào</div>
            {:else}
              {#each item.channels as chan}
                <!-- svelte-ignore a11y_click_events_have_key_events -->
                <!-- svelte-ignore a11y_no_static_element_interactions -->
                <div
                  class="channel-item"
                  class:active={$activeChannel?.id === chan.id}
                  class:announcement={chan.type === 'announcement'}
                  on:click={() => selectChannel(chan)}
                >
                  <div class="chan-left">
                    {#if chan.type === 'announcement'}
                      <Megaphone size={15} class="chan-icon announcement-icon" />
                    {:else}
                      <Hash size={15} class="chan-icon" />
                    {/if}
                    <span class="chan-name">{chan.name}</span>
                  </div>
                  <div class="chan-right">
                    {#if ($channelUnreadCounts[chan.id] || 0) > 0}
                      <span class="unread-pill">{$channelUnreadCounts[chan.id]}</span>
                    {/if}
                    {#if amIAdmin && channels.length > 1}
                      <button
                        class="chan-action-btn"
                        on:click={(e) => handleDeleteChannel(chan, e)}
                        title="Xóa kênh"
                      >
                        <Trash2 size={13} />
                      </button>
                    {/if}
                  </div>
                </div>
              {/each}
            {/if}
          </div>
        {/if}
      </div>
    {/each}
  </div>

  <!-- Footer Quick Bar -->
  <div class="sidebar-footer">
    <button class="footer-btn" on:click={onOpenMembersModal}>
      <Users size={15} />
      <span>Thành viên ({$activeGroup?.member_count || $activeGroup?.members?.length || 0})</span>
    </button>
  </div>
</aside>

{#if showCreateModal}
  <CreateChannelModal
    initialCategoryID={targetCategoryID}
    onClose={() => (showCreateModal = false)}
    onCreated={() => {}}
  />
{/if}

{#if showEventsModal && $activeGroup}
  <GroupEventsModal
    groupID={$activeGroup.id}
    {channels}
    onClose={() => (showEventsModal = false)}
  />
{/if}

{#if showAnalyticsModal && $activeGroup}
  <GroupAnalyticsModal
    groupID={$activeGroup.id}
    groupName={$activeGroup.name || 'Cộng đồng'}
    onClose={() => (showAnalyticsModal = false)}
  />
{/if}

<style>
  .channel-sidebar {
    width: 244px;
    height: 100vh;
    background: var(--paper-soft);
    border-right: 2px solid var(--paper-border);
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    user-select: none;
  }

  .group-header {
    height: 66px;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid var(--paper-border);
    background: var(--paper-card);
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    overflow: hidden;
  }

  .group-badge {
    width: 34px;
    height: 34px;
    border-radius: 11px;
    object-fit: cover;
    border: 1.5px solid var(--paper-border-strong);
    flex-shrink: 0;
  }

  .header-info {
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .group-name {
    font-size: 14px;
    font-weight: 900;
    color: var(--paper-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin: 0;
  }

  .group-members-count {
    font-size: 11px;
    font-weight: 700;
    color: var(--paper-muted);
  }

  .header-tools {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .events-trigger-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 10px 12px 4px;
    padding: 8px 11px;
    background: color-mix(in srgb, var(--pastel-sage) 22%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-sage) 55%, var(--paper-border));
    border-radius: var(--radius-btn);
    color: var(--paper-ink);
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring), background-color 150ms ease;
  }

  .events-trigger-btn:hover {
    background: color-mix(in srgb, var(--pastel-sage) 34%, var(--paper-card));
    transform: translateY(-1px);
  }

  .events-trigger-left {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .events-count-badge {
    background: var(--honey-light);
    border: 1px solid var(--honey-deep);
    color: var(--honey-ink);
    font-size: 10.5px;
    font-weight: 900;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
  }

  .tool-btn {
    width: 28px;
    height: 28px;
    border-radius: 9px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-ink);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform var(--dur-fast) var(--ease-spring), background-color 150ms ease;
  }

  .tool-btn:hover {
    transform: translateY(-2px);
    background: color-mix(in srgb, var(--honey-light) 28%, var(--paper-card));
    border-color: var(--honey);
  }

  .tool-btn:active {
    transform: scale(0.9);
  }

  .add-btn {
    background: var(--honey-light);
    border-color: var(--honey-deep);
    color: var(--honey-ink);
  }

  .channel-tree {
    flex: 1;
    overflow-y: auto;
    padding: 12px 10px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .category-block {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .category-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 8px;
    cursor: pointer;
    border-radius: 8px;
  }

  .cat-left {
    display: flex;
    align-items: center;
    gap: 6px;
    overflow: hidden;
  }

  :global(.arrow-icon) {
    color: var(--paper-muted);
  }

  .cat-title {
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 0.05em;
    color: var(--paper-muted);
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .category-header:hover .cat-title {
    color: var(--paper-ink);
  }

  .cat-actions {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .cat-action-btn {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: transparent;
    border: none;
    color: var(--paper-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: 0.15s;
  }

  .category-header:hover .cat-action-btn {
    opacity: 1;
  }

  .cat-action-btn:hover {
    color: var(--paper-ink);
    background: var(--paper-card);
  }

  .cat-action-btn.danger:hover {
    color: var(--danger-color);
  }

  .channel-list {
    display: flex;
    flex-direction: column;
    gap: 3px;
    margin-top: 2px;
  }

  .empty-channel-hint {
    padding: 4px 12px;
    font-size: 11px;
    font-style: italic;
    color: var(--paper-dim);
  }

  .channel-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 7px 10px;
    border-radius: var(--radius-btn);
    border: 1.5px solid transparent;
    cursor: pointer;
    color: var(--paper-muted);
    font-size: 13px;
    font-weight: 700;
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
  }

  .channel-item:hover {
    background: color-mix(in srgb, var(--pastel-honey) 18%, var(--paper-card));
    color: var(--paper-ink);
  }

  .channel-item.active {
    background: var(--nav-bg);
    border-color: var(--nav-bg-deep);
    color: var(--nav-text);
    font-weight: 800;
    box-shadow: 0 2px 0 var(--nav-bg-deep);
  }

  .chan-left {
    display: flex;
    align-items: center;
    gap: 7px;
    overflow: hidden;
  }

  :global(.chan-icon) {
    color: var(--paper-dim);
    flex-shrink: 0;
  }

  .channel-item.active :global(.chan-icon) {
    color: var(--honey-light);
  }

  :global(.announcement-icon) {
    color: var(--honey) !important;
  }

  .chan-name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .chan-right {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .unread-pill {
    padding: 1px 6px;
    border-radius: var(--radius-pill);
    background: var(--honey);
    color: var(--honey-ink);
    font-size: 10.5px;
    font-weight: 900;
  }

  .chan-action-btn {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: transparent;
    border: none;
    color: inherit;
    cursor: pointer;
    display: none;
    align-items: center;
    justify-content: center;
  }

  .channel-item:hover .chan-action-btn {
    display: flex;
  }

  .chan-action-btn:hover {
    color: var(--danger-color);
    background: rgba(255, 250, 240, 0.25);
  }

  .sidebar-footer {
    padding: 10px 12px;
    border-top: 1.5px solid var(--paper-border);
    background: var(--paper-card);
  }

  .footer-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .footer-btn:hover {
    transform: translateY(-1px);
    background: color-mix(in srgb, var(--pastel-honey) 22%, var(--paper-card));
  }

  @media (max-width: 960px) {
    .channel-sidebar {
      width: 204px;
    }
  }

  @media (max-width: 640px) {
    .channel-sidebar {
      display: none;
    }
  }
</style>
