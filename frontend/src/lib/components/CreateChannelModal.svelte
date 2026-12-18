<script>
  import { createChannel, createCategory, activeGroup } from '../stores/chat';
  import { Hash, Megaphone, FolderPlus, Plus, X, Loader2 } from 'lucide-svelte';

  export let initialCategoryID = '';
  export let onClose = () => {};
  export let onCreated = () => {};

  let activeTab = 'channel'; // 'channel' | 'category'

  // Form Kênh
  let channelName = '';
  let channelType = 'text'; // 'text' | 'announcement'
  let selectedCategoryID = initialCategoryID || '';
  let channelDescription = '';

  // Form Danh mục
  let categoryName = '';

  let isSubmitting = false;
  let errorMessage = '';

  $: categories = $activeGroup?.categories || [];

  function sanitizeChannelName(val) {
    return val
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9\-_]/g, '');
  }

  function handleNameInput(e) {
    channelName = sanitizeChannelName(e.target.value);
  }

  async function handleSubmit() {
    errorMessage = '';
    if (!$activeGroup) return;

    if (activeTab === 'channel') {
      if (!channelName.trim()) {
        errorMessage = 'Vui lòng nhập tên kênh';
        return;
      }

      isSubmitting = true;
      try {
        await createChannel($activeGroup.id, {
          name: channelName.trim(),
          type: channelType,
          category_id: selectedCategoryID || undefined,
          description: channelDescription.trim() || undefined
        });
        onCreated();
        onClose();
      } catch (err) {
        errorMessage = err.message || 'Không thể tạo kênh';
      } finally {
        isSubmitting = false;
      }
    } else {
      if (!categoryName.trim()) {
        errorMessage = 'Vui lòng nhập tên danh mục';
        return;
      }

      isSubmitting = true;
      try {
        await createCategory($activeGroup.id, categoryName.trim().toUpperCase());
        onCreated();
        onClose();
      } catch (err) {
        errorMessage = err.message || 'Không thể tạo danh mục';
      } finally {
        isSubmitting = false;
      }
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop" on:click|self={onClose}>
  <div class="modal-box glass-card">
    <!-- Header -->
    <div class="modal-header">
      <div class="title-wrap">
        <Plus size={20} class="header-icon" />
        <h3>Thêm mới Không gian</h3>
      </div>
      <button class="close-btn" on:click={onClose} title="Đóng">
        <X size={18} />
      </button>
    </div>

    <!-- Tabs chuyển đổi Kênh / Danh mục -->
    <div class="tab-bar">
      <button
        class="tab-btn"
        class:active={activeTab === 'channel'}
        on:click={() => { activeTab = 'channel'; errorMessage = ''; }}
      >
        <Hash size={15} />
        <span>Tạo Kênh</span>
      </button>
      <button
        class="tab-btn"
        class:active={activeTab === 'category'}
        on:click={() => { activeTab = 'category'; errorMessage = ''; }}
      >
        <FolderPlus size={15} />
        <span>Tạo Danh Mục</span>
      </button>
    </div>

    {#if errorMessage}
      <div class="error-banner">{errorMessage}</div>
    {/if}

    <form on:submit|preventDefault={handleSubmit} class="form-content">
      {#if activeTab === 'channel'}
        <!-- Chọn Loại Kênh -->
        <div class="form-group">
          <label class="group-label">Loại Kênh</label>
          <div class="type-cards">
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <div
              class="type-card"
              class:selected={channelType === 'text'}
              on:click={() => (channelType = 'text')}
            >
              <div class="type-icon-box">
                <Hash size={20} />
              </div>
              <div class="type-info">
                <div class="type-title">Kênh Thảo Luận</div>
                <div class="type-desc">Gửi tin nhắn, hình ảnh, tài liệu và thảo luận tự do</div>
              </div>
              <input type="radio" bind:group={channelType} value="text" class="radio-dot" />
            </div>

            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <div
              class="type-card"
              class:selected={channelType === 'announcement'}
              on:click={() => (channelType = 'announcement')}
            >
              <div class="type-icon-box announcement-icon">
                <Megaphone size={20} />
              </div>
              <div class="type-info">
                <div class="type-title">Kênh Thông Báo (1 Chiều)</div>
                <div class="type-desc">Chỉ Quản trị viên mới có thể đăng bài thông báo quan trọng</div>
              </div>
              <input type="radio" bind:group={channelType} value="announcement" class="radio-dot" />
            </div>
          </div>
        </div>

        <!-- Tên Kênh -->
        <div class="form-group">
          <label for="c-name" class="group-label">Tên Kênh</label>
          <div class="input-with-prefix">
            <span class="prefix">{channelType === 'announcement' ? '📢' : '#'}</span>
            <input
              id="c-name"
              type="text"
              placeholder="ten-kenh-moi"
              value={channelName}
              on:input={handleNameInput}
              required
            />
          </div>
          <span class="hint-text">Chỉ cho phép chữ thường, số, dấu gạch nối (-).</span>
        </div>

        <!-- Chọn Danh Mục Thuộc Về -->
        {#if categories.length > 0}
          <div class="form-group">
            <label for="c-cat" class="group-label">Danh Mục</label>
            <select id="c-cat" bind:value={selectedCategoryID} class="custom-select">
              <option value="">(Không thuộc danh mục nào)</option>
              {#each categories as cat}
                <option value={cat.id}>{cat.name}</option>
              {/each}
            </select>
          </div>
        {/if}

        <!-- Mô Tả Kênh -->
        <div class="form-group">
          <label for="c-desc" class="group-label">Mô Tả Kênh (Tùy chọn)</label>
          <input
            id="c-desc"
            type="text"
            placeholder="Mục đích chính của kênh này..."
            bind:value={channelDescription}
          />
        </div>

      {:else}
        <!-- Form Danh Mục -->
        <div class="form-group">
          <label for="cat-name" class="group-label">Tên Danh Mục</label>
          <input
            id="cat-name"
            type="text"
            placeholder="VÍ DỤ: DỰ ÁN X, TÀI LIỆU..."
            bind:value={categoryName}
            required
          />
          <span class="hint-text">Dùng để nhóm các kênh liên quan lại với nhau (kiểu Discord).</span>
        </div>
      {/if}

      <!-- Actions -->
      <div class="modal-actions">
        <button type="button" class="cancel-btn" on:click={onClose} disabled={isSubmitting}>
          Hủy
        </button>
        <button type="submit" class="submit-btn" disabled={isSubmitting}>
          {#if isSubmitting}
            <Loader2 size={16} class="spinner" />
            <span>Đang tạo...</span>
          {:else}
            <span>{activeTab === 'channel' ? 'Tạo Kênh' : 'Tạo Danh Mục'}</span>
          {/if}
        </button>
      </div>
    </form>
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
    max-width: 480px;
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
    gap: 10px;
  }

  :global(.header-icon) {
    color: var(--accent-primary);
  }

  .modal-header h3 {
    font-size: 17px;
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

  .close-btn:hover {
    color: var(--paper-ink);
    border-color: var(--honey);
  }

  .tab-bar {
    display: flex;
    padding: 8px 16px;
    background: var(--paper-soft);
    border-bottom: 1.5px solid var(--paper-border);
    gap: 8px;
  }

  .tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 8px 12px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    border-radius: var(--radius-btn);
    color: var(--paper-muted);
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .tab-btn.active {
    color: var(--nav-text);
    background: var(--nav-bg);
    border-color: var(--nav-bg-deep);
    box-shadow: 0 2px 0 var(--nav-bg-deep);
  }

  .error-banner {
    margin: 12px 20px 0;
    padding: 9px 12px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    color: var(--danger-deep);
    font-size: 13px;
    font-weight: 700;
  }

  .form-content {
    padding: 18px 20px 20px;
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .group-label {
    font-size: 11.5px;
    font-weight: 900;
    color: var(--paper-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .type-cards {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .type-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border-radius: 14px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease;
  }

  .type-card:hover {
    background: color-mix(in srgb, var(--pastel-honey) 20%, var(--paper-card));
  }

  .type-card.selected {
    background: color-mix(in srgb, var(--pastel-sage) 24%, var(--paper-card));
    border-color: var(--accent-primary);
  }

  .type-icon-box {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--accent-primary);
    flex-shrink: 0;
  }

  .announcement-icon {
    color: var(--honey-deep);
  }

  .type-info {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .type-title {
    font-size: 13.5px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .type-desc {
    font-size: 11.5px;
    color: var(--paper-muted);
    line-height: 1.35;
  }

  .radio-dot {
    accent-color: var(--accent-primary);
    pointer-events: none;
  }

  .input-with-prefix {
    display: flex;
    align-items: center;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-btn);
    overflow: hidden;
  }

  .prefix {
    padding: 0 10px;
    color: var(--paper-muted);
    font-size: 14px;
    font-weight: 800;
    user-select: none;
  }

  .input-with-prefix input {
    flex: 1;
    background: transparent;
    border: none;
    color: var(--paper-ink);
    padding: 10px 12px 10px 0;
    font-size: 14px;
    font-weight: 700;
    outline: none;
  }

  input[type='text'],
  .custom-select {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-btn);
    color: var(--paper-ink);
    padding: 10px 12px;
    font-size: 13.5px;
    font-weight: 700;
    outline: none;
  }

  input[type='text']:focus,
  .custom-select:focus,
  .input-with-prefix:focus-within {
    border-color: var(--accent-primary);
    background: var(--paper-card);
    box-shadow: 0 0 0 3px var(--border-focus);
  }

  .custom-select option {
    background: var(--paper-card);
    color: var(--paper-ink);
  }

  .hint-text {
    font-size: 11px;
    color: var(--paper-dim);
  }

  .modal-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 6px;
  }

  .cancel-btn {
    padding: 9px 16px;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    cursor: pointer;
    font-size: 13px;
    font-weight: 800;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .submit-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 20px;
    border-radius: var(--radius-btn);
    background: var(--accent-primary);
    border: 1.5px solid var(--accent-deep);
    color: #fffaf0;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 3px 0 var(--stamp-shadow-accent);
  }

  .submit-btn:active:not(:disabled) {
    transform: translateY(2px);
    box-shadow: 0 1px 0 var(--stamp-shadow-accent);
  }

  .submit-btn:disabled {
    opacity: 0.55;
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
