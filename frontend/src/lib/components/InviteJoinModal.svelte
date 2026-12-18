<script>
  import { previewInvite, joinViaInvite, selectGroup, userGroups } from '../stores/chat';
  import { X, Users, Link2, ShieldCheck, Check, Loader2, AlertCircle } from 'lucide-svelte';

  export let initialCode = '';
  export let onClose = () => {};

  let inputCode = initialCode || '';
  let isLoadingPreview = false;
  let isSubmitting = false;
  let previewData = null;
  let errorMessage = '';
  let successMessage = '';

  if (initialCode) {
    loadPreview(initialCode);
  }

  function extractCode(str) {
    if (!str) return '';
    // Hỗ trợ cả url dạng http://.../join/inv_xxx hoặc mã inv_xxx
    const match = str.match(/inv_[a-zA-Z0-9]+/);
    return match ? match[0] : str.trim();
  }

  async function loadPreview(raw) {
    const code = extractCode(raw);
    if (!code) {
      previewData = null;
      return;
    }
    isLoadingPreview = true;
    errorMessage = '';
    try {
      previewData = await previewInvite(code);
    } catch (err) {
      errorMessage = err.message || 'Mã mời không hợp lệ hoặc đã hết hạn';
      previewData = null;
    } finally {
      isLoadingPreview = false;
    }
  }

  async function handleJoin() {
    if (!previewData || !previewData.code) return;
    isSubmitting = true;
    errorMessage = '';
    try {
      const res = await joinViaInvite(previewData.code);
      if (res.is_joined) {
        successMessage = 'Đã tham gia nhóm thành công!';
        setTimeout(() => {
          const joinedGroup = $userGroups.find((g) => g.id === previewData.group_id);
          if (joinedGroup) {
            selectGroup(joinedGroup);
          }
          onClose();
        }, 1000);
      } else if (res.requires_approval) {
        successMessage = 'Đã gửi yêu cầu tham gia! Vui lòng chờ Quản trị viên duyệt.';
        setTimeout(onClose, 2000);
      }
    } catch (err) {
      errorMessage = err.message || 'Không thể tham gia nhóm';
    } finally {
      isSubmitting = false;
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop" on:click|self={onClose}>
  <div class="modal-box glass-card">
    <div class="modal-header">
      <div class="title-wrap">
        <Link2 size={18} class="header-icon" />
        <h3>Tham gia Nhóm bằng Liên kết</h3>
      </div>
      <button class="close-btn" on:click={onClose} title="Đóng">
        <X size={18} />
      </button>
    </div>

    <div class="modal-body">
      <!-- Input mã hoặc dán link -->
      <div class="input-section">
        <label for="invite-link-input" class="input-label">Dán đường dẫn mời hoặc mã mời</label>
        <div class="input-row">
          <input
            id="invite-link-input"
            type="text"
            placeholder="vd: inv_1234567890 hoặc link mời..."
            bind:value={inputCode}
            on:input={() => loadPreview(inputCode)}
          />
          <button
            class="check-btn"
            on:click={() => loadPreview(inputCode)}
            disabled={!inputCode.trim() || isLoadingPreview}
          >
            {#if isLoadingPreview}
              <Loader2 size={15} class="spinner" />
            {:else}
              Kiểm tra
            {/if}
          </button>
        </div>
      </div>

      {#if errorMessage}
        <div class="alert-box error">
          <AlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      {/if}

      {#if successMessage}
        <div class="alert-box success">
          <Check size={16} />
          <span>{successMessage}</span>
        </div>
      {/if}

      <!-- Xem trước nhóm -->
      {#if previewData}
        <div class="preview-card glass-card">
          <img
            src={previewData.group_avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${previewData.group_id}`}
            alt="Group Avatar"
            class="group-avatar"
          />
          <div class="preview-info">
            <h4 class="group-name">{previewData.group_name}</h4>
            <div class="group-stats">
              <span class="stat-item">
                <Users size={13} /> {previewData.member_count} thành viên
              </span>
              {#if previewData.inviter_name}
                <span class="inviter-tag">Mời bởi {previewData.inviter_name}</span>
              {/if}
            </div>

            {#if previewData.require_approval}
              <div class="approval-badge">
                <ShieldCheck size={13} />
                <span>Cần Quản trị viên duyệt trước khi vào</span>
              </div>
            {/if}
          </div>
        </div>

        {#if previewData.is_already_member}
          <div class="info-note">Bạn đã là thành viên của nhóm này rồi.</div>
        {:else if previewData.has_pending_req}
          <div class="info-note warning">Đơn xin gia nhập của bạn đang chờ Quản trị viên duyệt.</div>
        {/if}
      {/if}
    </div>

    <div class="modal-footer">
      <button class="cancel-btn" on:click={onClose} disabled={isSubmitting}>Hủy</button>
      {#if previewData && !previewData.is_already_member && !previewData.has_pending_req}
        <button
          class="submit-btn"
          on:click={handleJoin}
          disabled={isSubmitting || previewData.is_expired || previewData.is_maxedOut}
        >
          {#if isSubmitting}
            <Loader2 size={16} class="spinner" />
            <span>Đang tham gia...</span>
          {:else}
            <span>{previewData.require_approval ? 'Gửi yêu cầu tham gia' : 'Tham gia nhóm'}</span>
          {/if}
        </button>
      {/if}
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
    z-index: 10000;
    padding: 16px;
  }

  .modal-box {
    width: 100%;
    max-width: 440px;
    border-radius: var(--radius-bento);
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 5px 0 var(--stamp-shadow);
    overflow: hidden;
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .modal-header {
    padding: 16px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid var(--paper-border);
  }

  .title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  :global(.header-icon) {
    color: var(--accent-primary);
  }

  .modal-header h3 {
    font-size: 16.5px;
    font-weight: 900;
    color: var(--paper-ink);
    margin: 0;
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

  .modal-body {
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .input-label {
    display: block;
    font-size: 11.5px;
    font-weight: 900;
    color: var(--paper-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 6px;
  }

  .input-row {
    display: flex;
    gap: 8px;
  }

  .input-row input {
    flex: 1;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-btn);
    color: var(--paper-ink);
    padding: 9px 12px;
    font-size: 13px;
    font-weight: 700;
    outline: none;
  }

  .input-row input:focus {
    border-color: var(--accent-primary);
    background: var(--paper-card);
  }

  .check-btn {
    padding: 0 15px;
    border-radius: var(--radius-btn);
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    font-size: 12.5px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
  }

  .check-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .alert-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 700;
  }

  .alert-box.error {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    color: var(--danger-deep);
  }

  .alert-box.success {
    background: color-mix(in srgb, var(--pastel-sage) 28%, var(--paper-card));
    border: 1.5px solid var(--success-color);
    color: var(--paper-ink);
  }

  .preview-card {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px;
    border-radius: 18px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
  }

  .group-avatar {
    width: 54px;
    height: 54px;
    border-radius: 14px;
    object-fit: cover;
    border: 1.5px solid var(--paper-border-strong);
  }

  .preview-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .group-name {
    font-size: 16px;
    font-weight: 900;
    color: var(--paper-ink);
    margin: 0;
  }

  .group-stats {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: var(--paper-muted);
  }

  .stat-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .inviter-tag {
    color: var(--accent-primary);
    font-weight: 800;
  }

  .approval-badge {
    margin-top: 4px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 800;
    color: var(--honey-deep);
  }

  .info-note {
    font-size: 12px;
    font-weight: 700;
    text-align: center;
    color: var(--paper-ink);
    padding: 8px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--pastel-sky) 24%, var(--paper-card));
  }

  .info-note.warning {
    background: color-mix(in srgb, var(--pastel-honey) 28%, var(--paper-card));
  }

  .modal-footer {
    padding: 14px 20px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    border-top: 1.5px solid var(--paper-border);
  }

  .cancel-btn {
    padding: 8px 16px;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    font-weight: 800;
    cursor: pointer;
    font-size: 13px;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .submit-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 18px;
    border-radius: var(--radius-btn);
    background: var(--accent-primary);
    border: 1.5px solid var(--accent-deep);
    color: #fffaf0;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 3px 0 var(--stamp-shadow-accent);
  }

  .submit-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  :global(.spinner) {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
