<script>
  import { createPoll } from '../stores/chat';
  import { X, Plus, Trash2, BarChart2, CheckCircle2 } from 'lucide-svelte';

  export let groupID = '';
  export let channelID = '';
  export let onClose = () => {};

  let question = '';
  let options = ['', ''];
  let multipleChoice = false;
  let isAnonymous = false;
  let isSubmitting = false;
  let errorMessage = '';

  function addOption() {
    if (options.length < 8) {
      options = [...options, ''];
    }
  }

  function removeOption(index) {
    if (options.length > 2) {
      options = options.filter((_, i) => i !== index);
    }
  }

  async function handleSubmit() {
    if (!question.trim()) {
      errorMessage = 'Vui lòng nhập câu hỏi thăm dò ý kiến';
      return;
    }

    const filteredOptions = options.map((o) => o.trim()).filter(Boolean);
    if (filteredOptions.length < 2) {
      errorMessage = 'Cần ít nhất 2 phương án lựa chọn';
      return;
    }

    isSubmitting = true;
    errorMessage = '';

    try {
      await createPoll(groupID, {
        question: question.trim(),
        options: filteredOptions,
        multiple_choice: multipleChoice,
        is_anonymous: isAnonymous,
        channel_id: channelID || ''
      });
      onClose();
    } catch (err) {
      errorMessage = err.message || 'Không thể tạo cuộc bình chọn';
    } finally {
      isSubmitting = false;
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop" on:click={onClose}>
  <div class="modal-card glass-card" on:click={(e) => e.stopPropagation()}>
    <!-- Header -->
    <div class="modal-header">
      <div class="header-title">
        <div class="header-icon-wrap">
          <BarChart2 size={18} />
        </div>
        <div>
          <h3>Tạo cuộc bình chọn</h3>
          <span class="sub-text">Khảo sát ý kiến thành viên trong kênh</span>
        </div>
      </div>
      <button class="close-btn" on:click={onClose} title="Đóng">
        <X size={18} />
      </button>
    </div>

    <!-- Error Banner -->
    {#if errorMessage}
      <div class="error-banner">{errorMessage}</div>
    {/if}

    <!-- Form -->
    <div class="modal-body">
      <!-- Question -->
      <div class="form-group">
        <label for="poll-question">Câu hỏi / Chủ đề bình chọn:</label>
        <textarea
          id="poll-question"
          rows="2"
          placeholder="Ví dụ: Trưa nay ăn gì? / Thống nhất lịch họp sprint..."
          bind:value={question}
        ></textarea>
      </div>

      <!-- Options -->
      <div class="form-group">
        <label>Các phương án lựa chọn:</label>
        <div class="options-list">
          {#each options as opt, index}
            <div class="option-row">
              <span class="opt-num">{index + 1}</span>
              <input
                type="text"
                placeholder={`Phương án ${index + 1}...`}
                bind:value={options[index]}
              />
              {#if options.length > 2}
                <button
                  type="button"
                  class="remove-opt-btn"
                  on:click={() => removeOption(index)}
                  title="Xóa phương án này"
                >
                  <Trash2 size={14} />
                </button>
              {/if}
            </div>
          {/each}
        </div>

        {#if options.length < 8}
          <button type="button" class="add-opt-btn" on:click={addOption}>
            <Plus size={14} />
            <span>Thêm phương án</span>
          </button>
        {/if}
      </div>

      <!-- Settings / Toggles -->
      <div class="settings-box">
        <label class="toggle-row">
          <div class="toggle-info">
            <span class="toggle-label">Cho phép chọn nhiều phương án</span>
            <span class="toggle-desc">Thành viên có thể tick chọn nhiều hơn 1 câu trả lời</span>
          </div>
          <input type="checkbox" bind:checked={multipleChoice} class="checkbox-custom" />
        </label>

        <label class="toggle-row">
          <div class="toggle-info">
            <span class="toggle-label">Bình chọn ẩn danh</span>
            <span class="toggle-desc">Không hiển thị tên và avatar của người tham gia bầu chọn</span>
          </div>
          <input type="checkbox" bind:checked={isAnonymous} class="checkbox-custom" />
        </label>
      </div>
    </div>

    <!-- Footer -->
    <div class="modal-footer">
      <button class="cancel-btn" on:click={onClose} disabled={isSubmitting}>Hủy</button>
      <button class="submit-btn" on:click={handleSubmit} disabled={isSubmitting}>
        {#if isSubmitting}
          <span>Đang tạo...</span>
        {:else}
          <CheckCircle2 size={16} />
          <span>Tạo bình chọn</span>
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
    gap: 14px;
    box-shadow: 0 5px 0 var(--stamp-shadow);
    max-height: 90vh;
    overflow-y: auto;
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 12px;
    border-bottom: 1.5px solid var(--paper-border);
  }

  .header-title {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .header-icon-wrap {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--pastel-lavender) 26%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-lavender) 60%, var(--paper-border));
    color: var(--accent-primary);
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

  .error-banner {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    color: var(--danger-deep);
    font-size: 12.5px;
    font-weight: 700;
    padding: 8px 12px;
    border-radius: 10px;
  }

  .modal-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-group label {
    font-size: 12px;
    color: var(--paper-muted);
    font-weight: 800;
  }

  .form-group textarea {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    padding: 9px 11px;
    border-radius: var(--radius-btn);
    font-size: 13.5px;
    font-weight: 700;
    outline: none;
    resize: none;
  }

  .form-group textarea:focus {
    border-color: var(--accent-primary);
    background: var(--paper-card);
  }

  .options-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .option-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .opt-num {
    font-size: 11.5px;
    font-weight: 900;
    color: var(--paper-muted);
    width: 18px;
    text-align: center;
  }

  .option-row input {
    flex: 1;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    padding: 8px 10px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    outline: none;
  }

  .option-row input:focus {
    border-color: var(--accent-primary);
    background: var(--paper-card);
  }

  .remove-opt-btn {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    cursor: pointer;
    padding: 5px;
    border-radius: 8px;
    display: flex;
  }

  .remove-opt-btn:hover {
    color: var(--danger-color);
    border-color: var(--danger-color);
  }

  .add-opt-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: var(--paper-soft);
    border: 1.5px dashed var(--paper-border-strong);
    color: var(--accent-primary);
    padding: 8px;
    border-radius: 10px;
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
  }

  .add-opt-btn:hover {
    border-color: var(--accent-primary);
    background: color-mix(in srgb, var(--pastel-honey) 18%, var(--paper-card));
  }

  .settings-box {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: 14px;
    padding: 11px 13px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    cursor: pointer;
  }

  .toggle-info {
    display: flex;
    flex-direction: column;
  }

  .toggle-label {
    font-size: 12.5px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .toggle-desc {
    font-size: 11px;
    color: var(--paper-muted);
  }

  .checkbox-custom {
    width: 17px;
    height: 17px;
    accent-color: var(--accent-primary);
    cursor: pointer;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 10px;
    padding-top: 12px;
    border-top: 1.5px solid var(--paper-border);
  }

  .cancel-btn {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    font-size: 13px;
    font-weight: 800;
    padding: 8px 14px;
    border-radius: var(--radius-btn);
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .submit-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--accent-primary);
    border: 1.5px solid var(--accent-deep);
    color: #fffaf0;
    font-size: 13px;
    font-weight: 800;
    padding: 8px 18px;
    border-radius: var(--radius-btn);
    cursor: pointer;
    box-shadow: 0 3px 0 var(--stamp-shadow-accent);
  }

  .submit-btn:active:not(:disabled) {
    transform: translateY(2px);
    box-shadow: 0 1px 0 var(--stamp-shadow-accent);
  }

  .submit-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
