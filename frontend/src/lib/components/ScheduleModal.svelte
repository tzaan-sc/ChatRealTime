<script>
  import { X, Clock, Calendar, Check } from 'lucide-svelte';
  import { apiRequest } from '../services/api';
  import { token } from '../stores/auth';

  export let receiverID = '';
  export let groupID = '';
  export let channelID = '';
  export let content = '';
  export let isSilent = false;
  export let onScheduled = () => {};
  export let onClose = () => {};

  let scheduledDate = '';
  let isLoading = false;
  let errorMessage = '';

  // Khởi tạo ngày giờ mặc định là +30 phút
  const defaultDate = new Date(Date.now() + 30 * 60 * 1000);
  scheduledDate = formatDateTimeLocal(defaultDate);

  function formatDateTimeLocal(d) {
    const pad = (n) => (n < 10 ? '0' + n : n);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function setPreset(minutes) {
    const d = new Date(Date.now() + minutes * 60 * 1000);
    scheduledDate = formatDateTimeLocal(d);
  }

  function setTomorrowMorning() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    scheduledDate = formatDateTimeLocal(d);
  }

  async function handleSchedule() {
    if (!content.trim()) {
      errorMessage = 'Nội dung tin nhắn không được để trống';
      return;
    }

    const targetTime = new Date(scheduledDate);
    if (isNaN(targetTime.getTime())) {
      errorMessage = 'Thời gian hẹn không hợp lệ';
      return;
    }

    if (targetTime.getTime() <= Date.now()) {
      errorMessage = 'Thời gian hẹn phải ở tương lai';
      return;
    }

    isLoading = true;
    errorMessage = '';

    try {
      const payload = {
        content: content,
        type: 'text',
        is_silent: isSilent,
        scheduled_at: targetTime.toISOString()
      };

      if (groupID) {
        payload.group_id = groupID;
        if (channelID) {
          payload.channel_id = channelID;
        }
      } else {
        payload.receiver_id = receiverID;
      }

      await apiRequest('/chat/scheduled', 'POST', payload, $token);
      onScheduled();
      onClose();
    } catch (e) {
      errorMessage = e.message || 'Không thể lên lịch gửi tin';
    } finally {
      isLoading = false;
    }
  }
</script>

<div class="modal-backdrop" on:click|self={onClose}>
  <div class="modal-box glass-card">
    <div class="modal-header">
      <div class="title-wrap">
        <Clock size={18} class="clock-icon" />
        <h3>Lên lịch gửi tin nhắn</h3>
      </div>
      <button class="close-btn" on:click={onClose}>
        <X size={18} />
      </button>
    </div>

    <div class="modal-body">
      <div class="snippet-preview">
        <span class="preview-label">Tin nhắn:</span>
        <p class="preview-text">{content}</p>
      </div>

      <div class="presets-row">
        <button class="preset-btn" on:click={() => setPreset(5)}>+5 phút</button>
        <button class="preset-btn" on:click={() => setPreset(30)}>+30 phút</button>
        <button class="preset-btn" on:click={() => setPreset(60)}>+1 giờ</button>
        <button class="preset-btn" on:click={setTomorrowMorning}>Sáng mai (09:00)</button>
      </div>

      <div class="picker-group">
        <label for="schedule-time">Hoặc chọn thời gian tùy ý:</label>
        <input
          id="schedule-time"
          type="datetime-local"
          bind:value={scheduledDate}
          class="datetime-input"
        />
      </div>

      {#if errorMessage}
        <div class="error-msg">{errorMessage}</div>
      {/if}
    </div>

    <div class="modal-footer">
      <button class="btn-cancel" on:click={onClose}>Hủy</button>
      <button class="btn-confirm" disabled={isLoading} on:click={handleSchedule}>
        {#if isLoading}
          Đang lưu...
        {:else}
          <Check size={16} /> Lên lịch gửi
        {/if}
      </button>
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
    width: 410px;
    max-width: 92vw;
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
    padding: 15px 18px;
    border-bottom: 1.5px solid var(--paper-border);
  }

  .title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--honey-deep);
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

  .modal-body {
    padding: 16px 18px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .snippet-preview {
    padding: 9px 11px;
    background: color-mix(in srgb, var(--pastel-honey) 20%, var(--paper-card));
    border-radius: 10px;
    border-left: 3.5px solid var(--honey);
  }

  .preview-label {
    font-size: 11px;
    font-weight: 800;
    color: var(--paper-muted);
  }

  .preview-text {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--paper-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .presets-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 7px;
  }

  .preset-btn {
    padding: 8px 10px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-ink);
    border-radius: var(--radius-btn);
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring), background-color 150ms ease;
  }

  .preset-btn:hover {
    background: color-mix(in srgb, var(--pastel-honey) 30%, var(--paper-card));
    border-color: var(--honey);
    transform: translateY(-1px);
  }

  .picker-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .picker-group label {
    font-size: 12px;
    font-weight: 800;
    color: var(--paper-muted);
  }

  .datetime-input {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-btn);
    color: var(--paper-ink);
    padding: 9px 12px;
    font-size: 13px;
    font-weight: 700;
    outline: none;
  }

  .error-msg {
    color: var(--danger-color);
    font-size: 12px;
    font-weight: 800;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 18px 16px;
    border-top: 1.5px solid var(--paper-border);
  }

  .btn-cancel {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    padding: 8px 14px;
    border-radius: var(--radius-btn);
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .btn-confirm {
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    font-weight: 900;
    padding: 8px 16px;
    border-radius: var(--radius-btn);
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    box-shadow: 0 3px 0 var(--stamp-shadow-honey);
  }

  .btn-confirm:active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 var(--stamp-shadow-honey);
  }

  .btn-confirm:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
