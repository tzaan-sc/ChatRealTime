<script>
  import { onMount } from 'svelte';
  import { currentUser } from '../stores/auth';
  import {
    groupEvents,
    getGroupEvents,
    createGroupEvent,
    rsvpGroupEvent,
    deleteGroupEvent
  } from '../stores/chat';
  import {
    X,
    Calendar,
    Plus,
    Clock,
    MapPin,
    Users,
    Trash2,
    Check,
    HelpCircle,
    XCircle,
    ChevronRight
  } from 'lucide-svelte';

  export let groupID = '';
  export let channels = [];
  export let onClose = () => {};

  let activeTab = 'upcoming'; // 'upcoming' | 'create'
  let isLoading = true;
  let isCreating = false;
  let errorMessage = '';

  // Form fields
  let title = '';
  let description = '';
  let location = '';
  let startTime = '';
  let endTime = '';
  let selectedChannelID = channels?.[0]?.id || '';

  $: myId = $currentUser?.id;

  onMount(async () => {
    // Đặt mặc định thời gian bắt đầu là 1 tiếng nữa
    const now = new Date();
    now.setHours(now.getHours() + 1);
    now.setMinutes(0);
    startTime = formatDateTimeInput(now);

    const end = new Date(now);
    end.setHours(end.getHours() + 1);
    endTime = formatDateTimeInput(end);

    await loadEvents();
  });

  function formatDateTimeInput(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  async function loadEvents() {
    isLoading = true;
    try {
      await getGroupEvents(groupID);
    } catch (err) {
      errorMessage = err.message || 'Không thể tải sự kiện nhóm';
    } finally {
      isLoading = false;
    }
  }

  async function handleCreateEvent() {
    if (!title.trim()) {
      alert('Vui lòng nhập tiêu đề sự kiện');
      return;
    }
    if (!startTime) {
      alert('Vui lòng chọn thời gian bắt đầu');
      return;
    }

    isCreating = true;
    try {
      await createGroupEvent(groupID, {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        start_time: new Date(startTime).toISOString(),
        end_time: endTime ? new Date(endTime).toISOString() : null,
        channel_id: selectedChannelID
      });
      // Reset form & về danh sách
      title = '';
      description = '';
      location = '';
      activeTab = 'upcoming';
      await loadEvents();
    } catch (err) {
      alert('Lỗi tạo sự kiện: ' + err.message);
    } finally {
      isCreating = false;
    }
  }

  async function handleRSVP(event, status) {
    try {
      await rsvpGroupEvent(groupID, event.id, status);
    } catch (err) {
      alert('Lỗi phản hồi sự kiện: ' + err.message);
    }
  }

  async function handleDeleteEvent(eventId) {
    if (!confirm('Bạn có chắc muốn xóa sự kiện này?')) return;
    try {
      await deleteGroupEvent(groupID, eventId);
    } catch (err) {
      alert('Lỗi xóa sự kiện: ' + err.message);
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop" on:click={onClose}>
  <div class="modal-card glass-card" on:click={(e) => e.stopPropagation()}>
    <!-- Modal Header -->
    <div class="modal-header">
      <div class="header-title">
        <div class="icon-wrap">
          <Calendar size={18} />
        </div>
        <div>
          <h3>Sự kiện & Lịch hẹn chung</h3>
          <span class="sub-text">Quản lý các hoạt động và buổi họp của nhóm</span>
        </div>
      </div>
      <button class="close-btn" on:click={onClose} title="Đóng">
        <X size={18} />
      </button>
    </div>

    <!-- Tab Bar -->
    <div class="tab-bar">
      <button
        class="tab-btn"
        class:active={activeTab === 'upcoming'}
        on:click={() => (activeTab = 'upcoming')}
      >
        <span>Sự kiện sắp tới</span>
        <span class="tab-pill">{$groupEvents.length}</span>
      </button>

      <button
        class="tab-btn"
        class:active={activeTab === 'create'}
        on:click={() => (activeTab = 'create')}
      >
        <Plus size={14} />
        <span>Tạo sự kiện mới</span>
      </button>
    </div>

    <!-- Tab Content -->
    {#if activeTab === 'upcoming'}
      <div class="events-scroll-container">
        {#if isLoading}
          <div class="loading-state">Đang tải danh sách sự kiện...</div>
        {:else if $groupEvents.length === 0}
          <div class="empty-state">
            <div class="empty-icon-wrap">
              <Calendar size={28} />
            </div>
            <p>Chưa có sự kiện nào sắp tới trong nhóm.</p>
            <button class="create-prompt-btn" on:click={() => (activeTab = 'create')}>
              + Tạo sự kiện đầu tiên
            </button>
          </div>
        {:else}
          <div class="events-list">
            {#each $groupEvents as event}
              {@const myStatus = (event.attendees || []).find((a) => a.user_id === myId)?.status}
              {@const goingCount = (event.attendees || []).filter((a) => a.status === 'going').length}
              {@const maybeCount = (event.attendees || []).filter((a) => a.status === 'maybe').length}
              {@const startDate = event.start_time ? new Date(event.start_time) : null}
              {@const isCreator = event.created_by === myId}

              <div class="event-item glass-card">
                <div class="event-item-top">
                  <div class="date-badge">
                    <span class="month">{startDate ? startDate.toLocaleDateString([], { month: 'short' }).toUpperCase() : ''}</span>
                    <span class="day">{startDate ? startDate.getDate() : ''}</span>
                  </div>

                  <div class="item-details">
                    <div class="item-title-line">
                      <h4>{event.title}</h4>
                      {#if isCreator}
                        <button
                          class="del-event-btn"
                          on:click={() => handleDeleteEvent(event.id)}
                          title="Xóa sự kiện"
                        >
                          <Trash2 size={13} />
                        </button>
                      {/if}
                    </div>

                    <div class="item-meta">
                      <span class="meta-entry">
                        <Clock size={12} />
                        {startDate ? startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                      {#if event.location}
                        <span class="meta-entry">
                          <MapPin size={12} />
                          {event.location}
                        </span>
                      {/if}
                    </div>

                    {#if event.description}
                      <p class="item-desc">{event.description}</p>
                    {/if}
                  </div>
                </div>

                <!-- Attendees & RSVP -->
                <div class="item-bottom">
                  <div class="attendee-summary">
                    <Users size={13} />
                    <span><b>{goingCount}</b> người tham gia</span>
                  </div>

                  <div class="rsvp-btn-row">
                    <button
                      class="rsvp-mini-btn"
                      class:active={myStatus === 'going'}
                      on:click={() => handleRSVP(event, 'going')}
                    >
                      <Check size={12} />
                      <span>Tham gia</span>
                    </button>
                    <button
                      class="rsvp-mini-btn"
                      class:active={myStatus === 'maybe'}
                      on:click={() => handleRSVP(event, 'maybe')}
                    >
                      <HelpCircle size={12} />
                      <span>Có thể</span>
                    </button>
                    <button
                      class="rsvp-mini-btn"
                      class:active={myStatus === 'declined'}
                      on:click={() => handleRSVP(event, 'declined')}
                    >
                      <XCircle size={12} />
                      <span>Từ chối</span>
                    </button>
                  </div>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    {:else}
      <!-- CREATE EVENT FORM -->
      <div class="create-form-container">
        <div class="form-group">
          <label for="event-title">Tiêu đề sự kiện / Lịch hẹn:</label>
          <input
            id="event-title"
            type="text"
            placeholder="Ví dụ: Họp Sprint Review, Voice hangout tối thứ 7..."
            bind:value={title}
          />
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="event-start">Thời gian bắt đầu:</label>
            <input id="event-start" type="datetime-local" bind:value={startTime} />
          </div>

          <div class="form-group">
            <label for="event-end">Thời gian kết thúc (Tùy chọn):</label>
            <input id="event-end" type="datetime-local" bind:value={endTime} />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="event-loc">Địa điểm / Phòng họp:</label>
            <input
              id="event-loc"
              type="text"
              placeholder="Kênh thoại #chung, Google Meet, Phòng A..."
              bind:value={location}
            />
          </div>

          <div class="form-group">
            <label for="event-chan">Đăng thông báo lên kênh:</label>
            <select id="event-chan" bind:value={selectedChannelID}>
              {#each channels as ch}
                <option value={ch.id}>#{ch.name}</option>
              {/each}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="event-desc">Mô tả chi tiết nội dung sự kiện:</label>
          <textarea
            id="event-desc"
            rows="3"
            placeholder="Nội dung thảo luận, tài liệu cần chuẩn bị..."
            bind:value={description}
          ></textarea>
        </div>

        <div class="form-actions">
          <button class="back-text-btn" on:click={() => (activeTab = 'upcoming')}>Hủy</button>
          <button class="create-submit-btn" on:click={handleCreateEvent} disabled={isCreating}>
            <Calendar size={15} />
            <span>{isCreating ? 'Đang tạo...' : 'Tạo sự kiện ngay'}</span>
          </button>
        </div>
      </div>
    {/if}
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
    max-width: 530px;
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    border-radius: var(--radius-bento);
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 13px;
    box-shadow: 0 5px 0 var(--stamp-shadow);
    max-height: 88vh;
    overflow: hidden;
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 10px;
    border-bottom: 1.5px solid var(--paper-border);
  }

  .header-title {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .icon-wrap {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--pastel-sage) 30%, var(--paper-card));
    border: 1.5px solid var(--success-color);
    color: var(--success-color);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .header-title h3 {
    margin: 0;
    font-size: 16.5px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .sub-text {
    font-size: 11.5px;
    color: var(--paper-muted);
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

  .tab-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    border-bottom: 1.5px solid var(--paper-border);
    padding-bottom: 8px;
  }

  .tab-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 13px;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
  }

  .tab-btn.active {
    color: var(--nav-text);
    background: var(--nav-bg);
    border-color: var(--nav-bg-deep);
  }

  .tab-pill {
    font-size: 11px;
    padding: 1px 6px;
    border-radius: var(--radius-pill);
    background: var(--honey-light);
    color: var(--honey-ink);
  }

  .events-scroll-container {
    max-height: 420px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-right: 2px;
  }

  .loading-state {
    text-align: center;
    color: var(--paper-muted);
    font-size: 13px;
    padding: 30px 0;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 32px 20px;
    text-align: center;
    gap: 9px;
  }

  .empty-icon-wrap {
    width: 52px;
    height: 52px;
    border-radius: 16px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--paper-muted);
  }

  .empty-state p {
    font-size: 13px;
    color: var(--paper-muted);
    margin: 0;
  }

  .create-prompt-btn {
    margin-top: 6px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    padding: 7px 15px;
    border-radius: var(--radius-btn);
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 3px 0 var(--stamp-shadow-honey);
  }

  .events-list {
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .event-item {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: 16px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .event-item-top {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .date-badge {
    width: 46px;
    height: 48px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    border-radius: 11px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .date-badge .month {
    font-size: 9px;
    font-weight: 900;
    color: var(--honey-ink);
  }

  .date-badge .day {
    font-size: 17px;
    font-weight: 900;
    color: var(--honey-ink);
    line-height: 1;
  }

  .item-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .item-title-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .item-title-line h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .del-event-btn {
    background: transparent;
    border: none;
    color: var(--paper-dim);
    cursor: pointer;
    padding: 4px;
    border-radius: 7px;
  }

  .del-event-btn:hover {
    color: var(--danger-color);
  }

  .item-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 11.5px;
    color: var(--paper-muted);
  }

  .meta-entry {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .item-desc {
    font-size: 12px;
    color: var(--paper-muted);
    margin: 4px 0 0;
    line-height: 1.4;
  }

  .item-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;
    padding-top: 8px;
    border-top: 1.5px dashed var(--paper-border);
  }

  .attendee-summary {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    color: var(--paper-muted);
  }

  .rsvp-btn-row {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .rsvp-mini-btn {
    display: flex;
    align-items: center;
    gap: 3px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-ink);
    font-size: 11px;
    font-weight: 800;
    padding: 4px 8px;
    border-radius: 8px;
    cursor: pointer;
  }

  .rsvp-mini-btn.active {
    background: color-mix(in srgb, var(--pastel-sage) 36%, var(--paper-card));
    border-color: var(--success-color);
  }

  .create-form-container {
    max-height: 420px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-right: 2px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .form-group label {
    font-size: 12px;
    color: var(--paper-muted);
    font-weight: 800;
  }

  .form-group input,
  .form-group select,
  .form-group textarea {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    padding: 8px 11px;
    border-radius: var(--radius-btn);
    font-size: 12.5px;
    font-weight: 700;
    outline: none;
  }

  .form-group select option {
    background: var(--paper-card);
    color: var(--paper-ink);
  }

  .form-group textarea {
    resize: none;
  }

  .form-row-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .form-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 4px;
    padding-top: 10px;
    border-top: 1.5px solid var(--paper-border);
  }

  .back-text-btn {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    font-size: 12.5px;
    font-weight: 800;
    padding: 7px 14px;
    border-radius: var(--radius-btn);
    cursor: pointer;
  }

  .create-submit-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--accent-primary);
    border: 1.5px solid var(--accent-deep);
    color: #fffaf0;
    font-size: 12.5px;
    font-weight: 800;
    padding: 8px 16px;
    border-radius: var(--radius-btn);
    cursor: pointer;
    box-shadow: 0 3px 0 var(--stamp-shadow-accent);
  }

  .create-submit-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 560px) {
    .form-row-2 {
      grid-template-columns: 1fr;
    }
  }
</style>
