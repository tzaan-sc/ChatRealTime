<script>
  import { currentUser } from '../stores/auth';
  import { rsvpGroupEvent } from '../stores/chat';
  import { Calendar, Clock, MapPin, Users, Check, HelpCircle, XCircle } from 'lucide-svelte';

  export let message = {};

  let event = message.event || null;
  let isUpdating = false;

  $: if (message.event) {
    event = message.event;
  }

  $: myId = $currentUser?.id;
  $: myStatus = (event?.attendees || []).find((a) => a.user_id === myId)?.status;

  $: goingCount = (event?.attendees || []).filter((a) => a.status === 'going').length;
  $: maybeCount = (event?.attendees || []).filter((a) => a.status === 'maybe').length;
  $: declinedCount = (event?.attendees || []).filter((a) => a.status === 'declined').length;

  $: startTime = event?.start_time ? new Date(event.start_time) : null;
  $: isPast = startTime ? startTime < new Date() : false;

  async function handleRSVP(status) {
    if (!event?.id || !message.group_id || isUpdating) return;
    isUpdating = true;
    try {
      const updated = await rsvpGroupEvent(message.group_id, event.id, status);
      if (updated) {
        event = updated;
      }
    } catch (err) {
      alert('Lỗi cập nhật phản hồi: ' + err.message);
    } finally {
      isUpdating = false;
    }
  }

  function formatEventTime(date) {
    if (!date) return '';
    return date.toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
</script>

<div class="event-card glass-card">
  <!-- Top Banner / Date Box -->
  <div class="event-top">
    <div class="date-badge">
      <span class="month">{startTime ? startTime.toLocaleDateString([], { month: 'short' }).toUpperCase() : 'SỰ KIỆN'}</span>
      <span class="day">{startTime ? startTime.getDate() : '📅'}</span>
    </div>

    <div class="event-main-info">
      <div class="event-header-line">
        <span class="event-tag">📅 Lịch hẹn nhóm</span>
        {#if isPast}
          <span class="past-tag">Đã qua</span>
        {/if}
      </div>
      <h4 class="event-title">{event?.title || message.content}</h4>
      <div class="meta-row">
        <Clock size={13} class="meta-icon" />
        <span>{formatEventTime(startTime)}</span>
      </div>
      {#if event?.location}
        <div class="meta-row">
          <MapPin size={13} class="meta-icon" />
          <span>{event.location}</span>
        </div>
      {/if}
    </div>
  </div>

  {#if event?.description}
    <p class="event-desc">{event.description}</p>
  {/if}

  <!-- Attendees count -->
  <div class="attendees-bar">
    <div class="attendee-avatars">
      <Users size={14} class="users-icon" />
      <span><b>{goingCount}</b> người tham gia</span>
    </div>

    <!-- RSVP Buttons -->
    <div class="rsvp-actions">
      <button
        class="rsvp-btn going-btn"
        class:active={myStatus === 'going'}
        on:click={() => handleRSVP('going')}
        disabled={isUpdating}
        title="Tôi sẽ tham gia"
      >
        <Check size={13} />
        <span>Tham gia ({goingCount})</span>
      </button>

      <button
        class="rsvp-btn maybe-btn"
        class:active={myStatus === 'maybe'}
        on:click={() => handleRSVP('maybe')}
        disabled={isUpdating}
        title="Có thể tham gia"
      >
        <HelpCircle size={13} />
        <span>Có thể ({maybeCount})</span>
      </button>

      <button
        class="rsvp-btn decline-btn"
        class:active={myStatus === 'declined'}
        on:click={() => handleRSVP('declined')}
        disabled={isUpdating}
        title="Không thể tham gia"
      >
        <XCircle size={13} />
        <span>Từ chối</span>
      </button>
    </div>
  </div>
</div>

<style>
  .event-card {
    width: 100%;
    max-width: 460px;
    background: var(--paper-card);
    border: 1.5px solid color-mix(in srgb, var(--pastel-sage) 60%, var(--paper-border));
    border-radius: var(--radius-card);
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 4px 0;
    box-shadow: 0 3px 0 var(--stamp-shadow);
    color: var(--paper-ink);
  }

  .event-top {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .date-badge {
    width: 52px;
    height: 54px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    border-radius: 13px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
  }

  .date-badge .month {
    font-size: 10px;
    font-weight: 900;
    color: var(--honey-ink);
  }

  .date-badge .day {
    font-size: 19px;
    font-weight: 900;
    color: var(--honey-ink);
    line-height: 1;
  }

  .event-main-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .event-header-line {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .event-tag {
    font-size: 10.5px;
    font-weight: 800;
    color: var(--accent-primary);
  }

  .past-tag {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: var(--radius-pill);
    background: var(--paper-soft);
    color: var(--paper-muted);
  }

  .event-title {
    margin: 0;
    font-size: 15px;
    font-weight: 900;
    color: var(--paper-ink);
    line-height: 1.3;
  }

  .meta-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--paper-muted);
  }

  .event-desc {
    font-size: 12.5px;
    color: var(--paper-muted);
    margin: 0;
    line-height: 1.45;
    background: var(--paper-soft);
    padding: 7px 10px;
    border-radius: 10px;
    border: 1px solid var(--paper-border);
  }

  .attendees-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    padding-top: 8px;
    border-top: 1.5px dashed var(--paper-border);
  }

  .attendee-avatars {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    color: var(--paper-muted);
  }

  .rsvp-actions {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .rsvp-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 5px 9px;
    border-radius: 9px;
    font-size: 11px;
    font-weight: 800;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-ink);
    cursor: pointer;
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .rsvp-btn:hover {
    transform: translateY(-1px);
  }

  .going-btn.active {
    background: color-mix(in srgb, var(--pastel-sage) 36%, var(--paper-card));
    border-color: var(--success-color);
    color: var(--paper-ink);
  }

  .maybe-btn.active {
    background: color-mix(in srgb, var(--pastel-honey) 36%, var(--paper-card));
    border-color: var(--honey-deep);
    color: var(--paper-ink);
  }

  .decline-btn.active {
    background: color-mix(in srgb, var(--danger-color) 20%, var(--paper-card));
    border-color: var(--danger-color);
    color: var(--danger-color);
  }
</style>
