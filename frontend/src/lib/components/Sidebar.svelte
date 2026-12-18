<script>
  import {
    conversations,
    activeConversation,
    selectConversation,
    userGroups,
    activeGroup,
    activeChannel,
    selectGroup,
    userDirectory,
    onlineUsers,
    groupUnreadCounts,
    markConversationAsUnread,
    markConversationAsRead,
    drafts,
    openSavedMessages
  } from '../stores/chat';
  import { currentUser, logout, token } from '../stores/auth';
  import { notificationSettings, updateNotificationSettings } from '../stores/notification';
  import { requestNotificationPermission, getNotificationPermission } from '../services/notification';
  import { apiRequest } from '../services/api';
  import {
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen
  } from '../stores/theme';
  import {
    MessageSquarePlus,
    Users,
    LogOut,
    Search,
    MessageSquare,
    Bell,
    BellOff,
    MoreVertical,
    Eye,
    EyeOff,
    Bookmark,
    Link2,
    ShieldCheck,
    ShieldAlert,
    PanelLeftClose,
    PanelLeftOpen,
    Home,
    X
  } from 'lucide-svelte';
  import { onMount } from 'svelte';
  import CreateGroupModal from './CreateGroupModal.svelte';
  import InviteJoinModal from './InviteJoinModal.svelte';
  import SocialAccountsModal from './SocialAccountsModal.svelte';
  import EmailVerificationModal from './EmailVerificationModal.svelte';
  import SecuritySessionsModal from './SecuritySessionsModal.svelte';
  import MascotCat from './MascotCat.svelte';
  import ThemeSwitcher from './ThemeSwitcher.svelte';

  let showUsersModal = false;
  let showCreateGroupModal = false;
  let showInviteJoinModal = false;
  let showSocialModal = false;
  let showEmailVerifyModal = false;
  let showSecurityModal = false;
  let loadingUsers = false;
  let usersError = '';
  let searchQuery = '';
  let activeTab = 'direct'; // 'direct' hoặc 'groups'
  let activeContextMenuConvId = null;

  // Tính tổng số tin nhắn chưa đọc
  $: totalDirectUnread = $conversations.reduce((sum, item) => sum + (item.unread_count || 0), 0);
  $: totalGroupUnread = Object.values($groupUnreadCounts).reduce((sum, count) => sum + (count || 0), 0);

  function goHomeDashboard() {
    activeConversation.set(null);
    activeGroup.set(null);
    activeChannel.set(null);
    mobileSidebarOpen.set(false);
  }

  function handleSelectConversation(item) {
    selectConversation(item);
    mobileSidebarOpen.set(false);
  }

  function handleSelectGroup(group) {
    selectGroup(group);
    mobileSidebarOpen.set(false);
  }

  function handleOpenSaved() {
    openSavedMessages();
    mobileSidebarOpen.set(false);
  }

  async function toggleSound() {
    const isEnabled = $notificationSettings.soundEnabled;
    updateNotificationSettings({ soundEnabled: !isEnabled });
    if (!isEnabled && getNotificationPermission() === 'default') {
      await requestNotificationPermission();
    }
  }

  function toggleContextMenu(convId, event) {
    event.stopPropagation();
    activeContextMenuConvId = activeContextMenuConvId === convId ? null : convId;
  }

  function handleMarkUnread(convItem, event) {
    event.stopPropagation();
    markConversationAsUnread(convItem.conversation.custom_id);
    activeContextMenuConvId = null;
  }

  function handleMarkRead(convItem, event) {
    event.stopPropagation();
    markConversationAsRead(convItem.conversation.custom_id, convItem.other_user?.id);
    activeContextMenuConvId = null;
  }

  function closeMenu() {
    activeContextMenuConvId = null;
  }

  onMount(() => {
    window.addEventListener('click', closeMenu);
    return () => {
      window.removeEventListener('click', closeMenu);
    };
  });

  // Lọc danh sách hội thoại 1-1
  $: filteredConversations = $conversations.filter((item) => {
    if (!searchQuery.trim()) return true;
    const name = (item.other_user.display_name || item.other_user.username || '').toLowerCase();
    return name.includes(searchQuery.toLowerCase());
  });

  // Lọc danh sách nhóm
  $: filteredGroups = $userGroups.filter((g) => {
    if (!searchQuery.trim()) return true;
    return (g.name || '').toLowerCase().includes(searchQuery.toLowerCase());
  });

  async function openNewChatModal() {
    showUsersModal = true;
    loadingUsers = true;
    usersError = '';
    try {
      const res = await apiRequest('/chat/users', 'GET', null, $token);
      userDirectory.set(res.data || []);
    } catch (e) {
      console.error('Lỗi tải danh bạ:', e);
      usersError = e.message || 'Không thể tải danh sách người dùng';
    } finally {
      loadingUsers = false;
    }
  }

  function startChatWithUser(user) {
    const customID = [$currentUser.id, user.id].sort().join('_');
    const newConv = {
      conversation: { custom_id: customID, members: [$currentUser.id, user.id] },
      other_user: user,
      unread_count: 0
    };
    selectConversation(newConv);
    showUsersModal = false;
    mobileSidebarOpen.set(false);
  }
</script>

<!-- Mobile Backdrop Scrim -->
{#if $mobileSidebarOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="mobile-sidebar-scrim" on:click={() => mobileSidebarOpen.set(false)}></div>
{/if}

<aside
  class="sidebar"
  class:collapsed={$sidebarCollapsed}
  class:mobile-open={$mobileSidebarOpen}
>
  <!-- Deep Contrasting Brand Navigation Strip (Matcha Olive / Lavender / etc.) -->
  <div class="sidebar-nav-brand">
    <button
      type="button"
      class="brand-home-btn"
      on:click={goHomeDashboard}
      title="Về Bảng tổng quan Hôm nay."
    >
      <MascotCat pose="logo" size={34} />
      {#if !$sidebarCollapsed}
        <span class="brand-title">MochiChat.</span>
      {/if}
    </button>

    <div class="nav-brand-controls">
      <button
        type="button"
        class="nav-square-btn desktop-collapse-btn"
        on:click={toggleSidebarCollapsed}
        title={$sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
        aria-label="Thu gọn hoặc mở rộng thanh bên"
      >
        {#if $sidebarCollapsed}
          <PanelLeftOpen size={16} />
        {:else}
          <PanelLeftClose size={16} />
        {/if}
      </button>

      <button
        type="button"
        class="nav-square-btn mobile-close-btn"
        on:click={() => mobileSidebarOpen.set(false)}
        title="Đóng menu"
      >
        <X size={16} />
      </button>
    </div>
  </div>

  <!-- User Profile & Quick Action Header -->
  <div class="sidebar-header">
    <div class="user-info" title={$currentUser?.display_name || $currentUser?.username}>
      <img src={$currentUser?.avatar_url} alt="avatar" class="my-avatar" />
      {#if !$sidebarCollapsed}
        <div class="user-text">
          <h4>{$currentUser?.display_name || $currentUser?.username}</h4>
          <span class="online-tag">● Trực tuyến</span>
        </div>
      {/if}
    </div>

    {#if !$sidebarCollapsed}
      <div class="header-actions">
        <button
          class="icon-btn"
          class:active-home={!$activeConversation && !$activeGroup}
          title="Bảng tổng quan Hôm nay."
          on:click={goHomeDashboard}
        >
          <Home size={16} />
        </button>
        <button
          class="icon-btn"
          class:muted={!$notificationSettings.soundEnabled}
          title={$notificationSettings.soundEnabled ? 'Chuông thông báo: BẬT (Bấm để tắt)' : 'Chuông thông báo: TẮT (Bấm để bật)'}
          on:click={toggleSound}
        >
          {#if $notificationSettings.soundEnabled}
            <Bell size={16} />
          {:else}
            <BellOff size={16} />
          {/if}
        </button>
        <button class="icon-btn" title="Liên kết tài khoản mạng xã hội (OAuth)" on:click={() => (showSocialModal = true)}>
          <ShieldCheck size={16} />
        </button>
        <button class="icon-btn" title="Bảo mật phiên & Thiết bị đăng nhập" on:click={() => (showSecurityModal = true)}>
          <ShieldAlert size={16} />
        </button>
        <button class="icon-btn" title="Tham gia nhóm bằng liên kết mời" on:click={() => (showInviteJoinModal = true)}>
          <Link2 size={16} />
        </button>
        <button class="icon-btn" title="Tạo nhóm trò chuyện mới" on:click={() => (showCreateGroupModal = true)}>
          <Users size={16} />
        </button>
        <button class="icon-btn primary-icon" title="Nhắn tin cá nhân mới" on:click={openNewChatModal}>
          <MessageSquarePlus size={16} />
        </button>
        <button class="icon-btn danger-icon" title="Đăng xuất" on:click={logout}>
          <LogOut size={16} />
        </button>
      </div>
    {:else}
      <div class="collapsed-actions">
        <button class="icon-btn primary-icon" title="Nhắn tin cá nhân mới" on:click={openNewChatModal}>
          <MessageSquarePlus size={16} />
        </button>
        <button class="icon-btn" title="Tạo nhóm trò chuyện mới" on:click={() => (showCreateGroupModal = true)}>
          <Users size={16} />
        </button>
      </div>
    {/if}
  </div>

  <!-- Banner cảnh báo chưa xác thực Email -->
  {#if $currentUser && !$currentUser.email_verified && !$sidebarCollapsed}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="unverified-banner" on:click={() => (showEmailVerifyModal = true)} role="button" tabindex="0">
      <span class="warning-icon">⚠️</span>
      <span class="banner-text">Email chưa xác thực. <u>Kích hoạt ngay</u></span>
    </div>
  {/if}

  {#if !$sidebarCollapsed}
    <!-- Search Bar -->
    <div class="search-box">
      <Search size={15} class="search-icon" />
      <input
        type="text"
        placeholder={activeTab === 'direct' ? 'Tìm bạn bè...' : 'Tìm nhóm trò chuyện...'}
        bind:value={searchQuery}
      />
    </div>

    <!-- Tab Switcher (Cá nhân / Nhóm) -->
    <div class="sidebar-tabs">
      <button
        class="tab-btn"
        class:active={activeTab === 'direct'}
        on:click={() => (activeTab = 'direct')}
      >
        <MessageSquare size={14} />
        <span>Cá nhân ({$conversations.length})</span>
        {#if totalDirectUnread > 0}
          <span class="tab-badge">{totalDirectUnread > 99 ? '99+' : totalDirectUnread}</span>
        {/if}
      </button>
      <button
        class="tab-btn"
        class:active={activeTab === 'groups'}
        on:click={() => (activeTab = 'groups')}
      >
        <Users size={14} />
        <span>Nhóm ({$userGroups.length})</span>
        {#if totalGroupUnread > 0}
          <span class="tab-badge">{totalGroupUnread > 99 ? '99+' : totalGroupUnread}</span>
        {/if}
      </button>
    </div>
  {/if}

  <!-- List View -->
  <div class="conversation-list">
    {#if activeTab === 'direct'}
      <!-- Hộp thư lưu trữ cá nhân (Saved Messages / Cloud Notebook) -->
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <div
        class="conversation-item saved-messages-item"
        class:active={$activeConversation?.is_saved}
        role="button"
        tabindex="0"
        on:click={handleOpenSaved}
        title="Hộp thư lưu trữ cá nhân & Ghi chú đám mây"
      >
        <div class="avatar-container saved-avatar-wrap">
          <Bookmark size={18} />
        </div>
        {#if !$sidebarCollapsed}
          <div class="content">
            <div class="top-line">
              <span class="name saved-name">Tin nhắn đã lưu</span>
              <span class="time">Cloud</span>
            </div>
            <div class="bottom-line">
              <p class="snippet saved-snippet">Ghi chú & Lưu trữ cá nhân</p>
            </div>
          </div>
        {/if}
      </div>

      <!-- Danh sách Chat 1-1 -->
      {#if filteredConversations.length === 0}
        {#if !$sidebarCollapsed}
          <div class="empty-state">
            {searchQuery.trim() ? 'Không tìm thấy cuộc trò chuyện phù hợp' : 'Chưa có cuộc trò chuyện nào. Bấm nút dấu cộng để bắt đầu nhắn tin!'}
          </div>
        {/if}
      {:else}
        {#each filteredConversations as item}
          {@const draftText = $drafts[item.conversation?.custom_id]}
          <div
            class="conversation-item"
            class:active={$activeConversation?.conversation?.custom_id === item.conversation.custom_id}
            role="button"
            tabindex="0"
            title={item.other_user.display_name || item.other_user.username}
            on:click={() => handleSelectConversation(item)}
            on:keydown={(e) => e.key === 'Enter' && handleSelectConversation(item)}
            on:contextmenu={(e) => { e.preventDefault(); toggleContextMenu(item.conversation.custom_id, e); }}
          >
            <div class="avatar-container">
              <img src={item.other_user.avatar_url} alt="avatar" class="avatar" />
              <span class="user-status-dot" class:online={$onlineUsers.has(item.other_user.id)}></span>
              {#if $sidebarCollapsed && item.unread_count > 0}
                <span class="mini-unread-dot">{item.unread_count > 9 ? '9+' : item.unread_count}</span>
              {/if}
            </div>

            {#if !$sidebarCollapsed}
              <div class="content">
                <div class="top-line">
                  <span class="name">{item.other_user.display_name || item.other_user.username}</span>
                  <span class="time">
                    {item.conversation.last_message_at ? new Date(item.conversation.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <div class="bottom-line">
                  <p class="snippet">
                    {#if draftText}
                      <span class="draft-tag">[Bản nháp]</span> {draftText}
                    {:else}
                      {item.conversation.last_message || 'Bắt đầu cuộc trò chuyện'}
                    {/if}
                  </p>
                  <div class="badge-and-menu">
                    {#if item.unread_count > 0}
                      <span class="unread-badge animate-pulse">{item.unread_count > 99 ? '99+' : item.unread_count}</span>
                    {/if}
                    <button
                      class="item-more-btn"
                      title="Tùy chọn"
                      on:click={(e) => toggleContextMenu(item.conversation.custom_id, e)}
                    >
                      <MoreVertical size={14} />
                    </button>
                  </div>
                </div>
              </div>
            {/if}

            <!-- Context Menu Dropdown -->
            {#if activeContextMenuConvId === item.conversation.custom_id && !$sidebarCollapsed}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <div class="item-context-menu" on:click|stopPropagation>
                {#if item.unread_count > 0}
                  <button class="context-item" on:click={(e) => handleMarkRead(item, e)}>
                    <Eye size={14} />
                    <span>Đánh dấu là đã đọc</span>
                  </button>
                {:else}
                  <button class="context-item" on:click={(e) => handleMarkUnread(item, e)}>
                    <EyeOff size={14} />
                    <span>Đánh dấu là chưa đọc</span>
                  </button>
                {/if}
              </div>
            {/if}
          </div>
        {/each}
      {/if}
    {:else}
      <!-- Danh sách Chat Nhóm -->
      {#if filteredGroups.length === 0}
        {#if !$sidebarCollapsed}
          <div class="empty-state">
            <p>{searchQuery.trim() ? 'Không tìm thấy nhóm nào phù hợp' : 'Bạn chưa tham gia nhóm nào.'}</p>
            <div class="empty-group-btns">
              <button class="create-group-prompt-btn stamp-btn" on:click={() => (showCreateGroupModal = true)}>
                + Tạo nhóm ngay
              </button>
              <button class="join-link-prompt-btn stamp-btn stamp-btn-paper" on:click={() => (showInviteJoinModal = true)}>
                🔗 Tham gia bằng link
              </button>
            </div>
          </div>
        {/if}
      {:else}
        {#each filteredGroups as group}
          {@const draftText = $drafts[group.id]}
          <div
            class="conversation-item group-item"
            class:active={$activeGroup?.id === group.id}
            role="button"
            tabindex="0"
            title={group.name}
            on:click={() => handleSelectGroup(group)}
            on:keydown={(e) => e.key === 'Enter' && handleSelectGroup(group)}
          >
            <div class="avatar-container">
              <img src={group.avatar} alt="group-avatar" class="avatar group-avatar-shape" />
            </div>
            {#if !$sidebarCollapsed}
              <div class="content">
                <div class="top-line">
                  <span class="name group-title">{group.name}</span>
                  <span class="time">
                    {group.updated_at ? new Date(group.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <div class="bottom-line">
                  <p class="snippet member-tag">
                    {#if draftText}
                      <span class="draft-tag">[Bản nháp]</span> {draftText}
                    {:else}
                      {group.member_ids?.length || 0} thành viên
                    {/if}
                  </p>
                  {#if ($groupUnreadCounts[group.id] || 0) > 0}
                    <span class="unread-badge group-unread-badge">{$groupUnreadCounts[group.id]}</span>
                  {/if}
                </div>
              </div>
            {/if}
          </div>
        {/each}
      {/if}
    {/if}
  </div>

  <!-- Sidebar Footer: Palette & Dark Mode Quick Switcher -->
  <div class="sidebar-theme-footer">
    {#if !$sidebarCollapsed}
      <ThemeSwitcher compact={true} />
    {:else}
      <button class="icon-btn danger-icon" title="Đăng xuất" on:click={logout}>
        <LogOut size={16} />
      </button>
    {/if}
  </div>
</aside>

<!-- Modal Chọn Bạn Chat Mới -->
{#if showUsersModal}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="modal-overlay" on:click={() => (showUsersModal = false)}>
    <div class="modal-box paper-card" on:click={(e) => e.stopPropagation()}>
      <div class="modal-top">
        <h3>Bắt đầu cuộc trò chuyện.</h3>
        <button class="close-btn cozy-icon-btn" on:click={() => (showUsersModal = false)}>✕</button>
      </div>

      {#if loadingUsers}
        <p class="empty-state">Đang tải danh bạ người dùng...</p>
      {:else if usersError}
        <p class="error-msg">{usersError}</p>
      {:else if $userDirectory.length === 0}
        <p class="empty-state">Chưa có người dùng nào khác trong hệ thống.</p>
      {:else}
        <div class="user-list">
          {#each $userDirectory as u}
            <div
              class="user-item"
              role="button"
              tabindex="0"
              on:click={() => startChatWithUser(u)}
              on:keydown={(e) => e.key === 'Enter' && startChatWithUser(u)}
            >
              <div class="avatar-container">
                <img src={u.avatar_url} alt="avatar" class="avatar" />
                <span class="user-status-dot" class:online={$onlineUsers.has(u.id)}></span>
              </div>
              <div>
                <p class="u-name">{u.display_name || u.username}</p>
                <p class="u-sub">@{u.username}</p>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}

<!-- Modal Tạo Nhóm Mới -->
{#if showCreateGroupModal}
  <CreateGroupModal onClose={() => (showCreateGroupModal = false)} />
{/if}

<!-- Modal Tham gia bằng liên kết mời -->
{#if showInviteJoinModal}
  <InviteJoinModal onClose={() => (showInviteJoinModal = false)} />
{/if}

<!-- Modal Quản lý liên kết OAuth -->
{#if showSocialModal}
  <SocialAccountsModal onClose={() => (showSocialModal = false)} />
{/if}

<!-- Modal Xác thực Email -->
{#if showEmailVerifyModal}
  <EmailVerificationModal onClose={() => (showEmailVerifyModal = false)} />
{/if}

<!-- Modal Bảo mật phiên & Thiết bị đăng nhập -->
<SecuritySessionsModal isOpen={showSecurityModal} onClose={() => (showSecurityModal = false)} />

<style>
  .mobile-sidebar-scrim {
    display: none;
  }

  .sidebar {
    width: 332px;
    min-width: 332px;
    height: 100vh;
    border-right: 2px solid var(--paper-border);
    display: flex;
    flex-direction: column;
    background: var(--paper-card);
    position: relative;
    z-index: 30;
    transition:
      width 360ms var(--ease-expo-out),
      min-width 360ms var(--ease-expo-out),
      transform 360ms var(--ease-expo-out);
  }

  .sidebar.collapsed {
    width: 78px;
    min-width: 78px;
  }

  /* Deep Contrasting Top Brand Rail */
  .sidebar-nav-brand {
    padding: 12px 14px;
    background: var(--nav-bg);
    color: var(--nav-text);
    border-bottom: 2px solid var(--nav-bg-deep);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .sidebar.collapsed .sidebar-nav-brand {
    flex-direction: column;
    padding: 10px 8px;
    gap: 8px;
  }

  .brand-home-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    background: transparent;
    border: none;
    color: var(--nav-text);
    cursor: pointer;
    padding: 0;
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .brand-home-btn:hover {
    transform: translateY(-1px);
  }

  .brand-title {
    font-size: 18px;
    font-weight: 900;
    letter-spacing: -0.02em;
    color: var(--nav-text);
  }

  .nav-brand-controls {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .nav-square-btn {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    border: 1.5px solid rgba(255, 250, 240, 0.28);
    background: rgba(255, 250, 240, 0.14);
    color: var(--nav-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform var(--dur-fast) var(--ease-spring), background-color 150ms ease;
  }

  .nav-square-btn:hover {
    transform: translateY(-2px);
    background: rgba(255, 250, 240, 0.26);
  }

  .nav-square-btn:active {
    transform: scale(0.9);
  }

  .mobile-close-btn {
    display: none;
  }

  /* User Profile Header */
  .sidebar-header {
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    border-bottom: 1.5px solid var(--paper-border);
    background: var(--paper-soft);
  }

  .sidebar.collapsed .sidebar-header {
    align-items: center;
    padding: 10px 8px;
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .my-avatar {
    width: 40px;
    height: 40px;
    border-radius: 14px;
    object-fit: cover;
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 2px 0 var(--stamp-shadow);
    flex-shrink: 0;
  }

  .user-text {
    min-width: 0;
  }

  .user-info h4 {
    font-size: 14.5px;
    font-weight: 800;
    color: var(--paper-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .online-tag {
    font-size: 11px;
    font-weight: 800;
    color: var(--online-color);
  }

  .header-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .collapsed-actions {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  /* Tactile Square Icon Buttons: hover -2px, active scale 0.9 */
  .icon-btn {
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-ink);
    cursor: pointer;
    border-radius: var(--radius-btn);
    width: 33px;
    height: 33px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition:
      transform var(--dur-fast) var(--ease-spring),
      background-color 150ms ease,
      border-color 150ms ease,
      color 150ms ease;
  }

  .icon-btn:hover {
    transform: translateY(-2px);
    background: color-mix(in srgb, var(--honey-light) 26%, var(--paper-card));
    border-color: var(--honey);
  }

  .icon-btn:active {
    transform: scale(0.9);
  }

  .icon-btn.active-home {
    background: color-mix(in srgb, var(--pastel-sage) 28%, var(--paper-card));
    border-color: var(--accent-primary);
    color: var(--accent-primary);
  }

  .icon-btn.primary-icon {
    background: var(--honey-light);
    border-color: var(--honey-deep);
    color: var(--honey-ink);
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
  }

  .icon-btn.muted,
  .icon-btn.danger-icon:hover {
    color: var(--danger-color);
    border-color: color-mix(in srgb, var(--danger-color) 45%, var(--paper-border));
    background: color-mix(in srgb, var(--danger-color) 12%, var(--paper-card));
  }

  /* Unverified Email Banner */
  .unverified-banner {
    background: color-mix(in srgb, var(--pastel-honey) 28%, var(--paper-card));
    border-bottom: 1.5px solid color-mix(in srgb, var(--honey) 50%, var(--paper-border));
    color: var(--paper-ink);
    padding: 8px 14px;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: background-color 160ms ease;
  }

  .unverified-banner:hover {
    background: color-mix(in srgb, var(--pastel-honey) 42%, var(--paper-card));
  }

  .unverified-banner u {
    font-weight: 900;
    color: var(--accent-primary);
  }

  /* Search Box */
  .search-box {
    margin: 12px 14px 8px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: var(--radius-btn);
    padding: 8px 12px;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: border-color 160ms ease, box-shadow 160ms ease;
  }

  .search-box:focus-within {
    border-color: var(--accent-primary);
    background: var(--paper-card);
    box-shadow: 0 0 0 3px var(--border-focus);
  }

  :global(.search-icon) {
    color: var(--paper-dim);
    flex-shrink: 0;
  }

  .search-box input {
    background: transparent;
    border: none;
    color: var(--paper-ink);
    font-size: 13px;
    font-weight: 700;
    width: 100%;
    outline: none;
  }

  /* Tabs Switcher */
  .sidebar-tabs {
    display: flex;
    gap: 6px;
    padding: 4px 14px 10px;
    border-bottom: 1.5px solid var(--paper-border);
  }

  .tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 7px 10px;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring), background-color 150ms ease, color 150ms ease;
  }

  .tab-btn:hover {
    color: var(--paper-ink);
    transform: translateY(-1px);
  }

  .tab-btn:active {
    transform: translateY(1px);
  }

  .tab-btn.active {
    background: var(--nav-bg);
    color: var(--nav-text);
    border-color: var(--nav-bg-deep);
    box-shadow: 0 2px 0 var(--nav-bg-deep);
  }

  /* Conversation List */
  .conversation-list {
    flex: 1;
    overflow-y: auto;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .sidebar.collapsed .conversation-list {
    align-items: center;
    padding: 10px 6px;
  }

  .conversation-item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 9px 11px;
    border-radius: 16px;
    border: 1.5px solid transparent;
    background: transparent;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform var(--dur-fast) var(--ease-spring),
      box-shadow 180ms ease;
  }

  .sidebar.collapsed .conversation-item {
    padding: 6px;
    justify-content: center;
  }

  .conversation-item:hover {
    background: color-mix(in srgb, var(--pastel-honey) 16%, var(--paper-card));
    border-color: var(--paper-border);
    transform: translateY(-1px);
  }

  .conversation-item.active {
    background: color-mix(in srgb, var(--pastel-sage) 24%, var(--paper-card));
    border-color: var(--accent-primary);
    box-shadow: 0 3px 0 color-mix(in srgb, var(--accent-primary) 26%, var(--stamp-shadow));
  }

  .saved-messages-item {
    background: color-mix(in srgb, var(--pastel-sky) 16%, var(--paper-card));
    border: 1.5px dashed color-mix(in srgb, var(--pastel-sky) 65%, var(--paper-border));
    margin-bottom: 4px;
  }

  .saved-messages-item:hover {
    background: color-mix(in srgb, var(--pastel-sky) 28%, var(--paper-card));
  }

  .saved-avatar-wrap {
    width: 42px;
    height: 42px;
    border-radius: 14px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .saved-name {
    color: var(--paper-ink);
    font-weight: 900 !important;
  }

  .saved-snippet {
    color: var(--paper-muted);
    font-size: 11.5px;
  }

  .draft-tag {
    color: var(--danger-color);
    font-weight: 800;
  }

  .avatar-container {
    position: relative;
    flex-shrink: 0;
  }

  .avatar {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--paper-border-strong);
    display: block;
  }

  .group-avatar-shape {
    border-radius: 14px;
  }

  .user-status-dot {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: var(--offline-color);
    border: 2px solid var(--paper-card);
  }

  .user-status-dot.online {
    background: var(--online-color);
  }

  .mini-unread-dot {
    position: absolute;
    top: -4px;
    right: -4px;
    min-width: 18px;
    height: 18px;
    border-radius: var(--radius-pill);
    background: var(--honey);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    font-size: 10px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 4px;
  }

  .content {
    flex: 1;
    overflow: hidden;
  }

  .top-line {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 3px;
  }

  .name {
    font-size: 13.5px;
    font-weight: 800;
    color: var(--paper-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .group-title {
    color: var(--paper-ink);
  }

  .time {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--paper-dim);
    flex-shrink: 0;
  }

  .bottom-line {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
  }

  .snippet {
    font-size: 12px;
    color: var(--paper-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 175px;
  }

  .member-tag {
    color: var(--accent-primary);
    font-size: 11.5px;
    font-weight: 700;
  }

  .unread-badge {
    background: var(--honey);
    color: var(--honey-ink);
    border: 1.5px solid var(--honey-deep);
    font-size: 10.5px;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
    font-weight: 900;
  }

  .group-unread-badge {
    background: var(--nav-bg);
    color: var(--nav-text);
    border-color: var(--nav-bg-deep);
  }

  .tab-badge {
    background: var(--honey-light);
    color: var(--honey-ink);
    border: 1px solid var(--honey-deep);
    font-size: 10px;
    font-weight: 900;
    padding: 0 6px;
    border-radius: var(--radius-pill);
  }

  .badge-and-menu {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
  }

  .item-more-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: none;
    color: var(--paper-dim);
    opacity: 0;
    transition: opacity 150ms ease, background-color 150ms ease, color 150ms ease;
    cursor: pointer;
    padding: 3px;
    border-radius: 8px;
  }

  .conversation-item:hover .item-more-btn {
    opacity: 1;
  }

  .item-more-btn:hover {
    color: var(--paper-ink);
    background: var(--paper-soft);
  }

  .item-context-menu {
    position: absolute;
    right: 12px;
    bottom: -36px;
    z-index: 99;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: 14px;
    padding: 5px;
    box-shadow: 0 4px 0 var(--stamp-shadow);
    display: flex;
    flex-direction: column;
    min-width: 185px;
    animation: cozyPopIn 180ms var(--ease-spring);
  }

  .context-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border: none;
    background: transparent;
    color: var(--paper-ink);
    font-size: 12px;
    font-weight: 700;
    border-radius: 10px;
    cursor: pointer;
    text-align: left;
    width: 100%;
  }

  .context-item:hover {
    background: color-mix(in srgb, var(--pastel-honey) 26%, var(--paper-card));
  }

  .animate-pulse {
    animation: badgePulse 2.2s infinite;
  }

  @keyframes badgePulse {
    0%,
    100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.07);
    }
  }

  .empty-state {
    padding: 26px 16px;
    text-align: center;
    color: var(--paper-muted);
    font-size: 13px;
    line-height: 1.5;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .empty-group-btns {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 14px;
    width: 100%;
    max-width: 210px;
  }

  .create-group-prompt-btn,
  .join-link-prompt-btn {
    width: 100%;
    padding: 8px 14px;
    font-size: 12.5px;
  }

  /* Sidebar Footer */
  .sidebar-theme-footer {
    padding: 10px 12px;
    border-top: 1.5px solid var(--paper-border);
    background: var(--paper-soft);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* Modal Overlay (New Direct Chat Directory) */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: var(--overlay-scrim);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    padding: 16px;
  }

  .modal-box {
    width: 390px;
    max-width: 94vw;
    border-radius: var(--radius-bento);
    padding: 22px;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 5px 0 var(--stamp-shadow);
    animation: cozyPopIn 260ms var(--ease-spring);
  }

  .modal-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
  }

  .modal-top h3 {
    font-size: 18px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .user-list {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .user-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 10px;
    border-radius: 14px;
    border: 1.5px solid transparent;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease;
  }

  .user-item:hover {
    background: color-mix(in srgb, var(--pastel-honey) 22%, var(--paper-card));
    border-color: var(--paper-border);
  }

  .u-name {
    font-size: 14px;
    color: var(--paper-ink);
    font-weight: 800;
  }

  .u-sub {
    font-size: 12px;
    color: var(--paper-muted);
  }

  .error-msg {
    color: var(--danger-color);
    font-size: 13px;
    font-weight: 700;
    text-align: center;
  }

  /* Mobile Drawer Responsive Behavior */
  @media (max-width: 768px) {
    .mobile-sidebar-scrim {
      display: block;
      position: fixed;
      inset: 0;
      background: var(--overlay-scrim);
      z-index: 44;
    }

    .sidebar {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: min(86vw, 336px) !important;
      min-width: 0 !important;
      transform: translateX(-104%);
      z-index: 45;
      box-shadow: 6px 0 0 rgba(43, 51, 24, 0.18);
    }

    .sidebar.mobile-open {
      transform: translateX(0);
    }

    .desktop-collapse-btn {
      display: none;
    }

    .mobile-close-btn {
      display: inline-flex;
    }
  }
</style>
