<script>
  import { onMount, onDestroy } from 'svelte';
  import { X, Download, ExternalLink } from 'lucide-svelte';

  export let imageUrl = '';
  export let fileName = 'image';
  export let onClose = () => {};

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      onClose();
    }
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeydown);
    // Khóa cuộn trang khi modal đang mở
    document.body.style.overflow = 'hidden';
  });

  onDestroy(() => {
    window.removeEventListener('keydown', handleKeydown);
    document.body.style.overflow = '';
  });
</script>

{#if imageUrl}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="lightbox-overlay" on:click={onClose} role="dialog" aria-modal="true" tabindex="-1">
    <div class="lightbox-container" on:click={(e) => e.stopPropagation()}>
      <div class="lightbox-header">
        <span class="file-title">{fileName}</span>
        <div class="action-buttons">
          <a
            href={imageUrl}
            download={fileName}
            target="_blank"
            rel="noopener noreferrer"
            class="action-btn"
            title="Tải ảnh về máy"
          >
            <Download size={18} />
          </a>
          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="action-btn"
            title="Mở tab mới"
          >
            <ExternalLink size={18} />
          </a>
          <button class="action-btn close-btn" on:click={onClose} title="Đóng (Esc)">
            <X size={20} />
          </button>
        </div>
      </div>

      <div class="image-wrapper">
        <img src={imageUrl} alt={fileName} class="lightbox-img" />
      </div>
    </div>
  </div>
{/if}

<style>
  .lightbox-overlay {
    position: fixed;
    inset: 0;
    background: var(--overlay-scrim);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 99999;
    padding: 24px;
    animation: fadeIn 0.2s ease-out;
  }

  .lightbox-container {
    display: flex;
    flex-direction: column;
    max-width: 90vw;
    max-height: 90vh;
    border-radius: var(--radius-bento);
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 6px 0 var(--stamp-shadow);
    overflow: hidden;
  }

  .lightbox-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 18px;
    background: var(--paper-soft);
    border-bottom: 1.5px solid var(--paper-border);
  }

  .file-title {
    font-size: 13.5px;
    font-weight: 800;
    color: var(--paper-ink);
    max-width: 400px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .action-buttons {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .action-btn {
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    width: 34px;
    height: 34px;
    border-radius: var(--radius-btn);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    text-decoration: none;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .action-btn:hover {
    transform: translateY(-2px);
    background: var(--honey-light);
  }

  .close-btn:hover {
    background: color-mix(in srgb, var(--danger-color) 20%, var(--paper-card));
    color: var(--danger-color);
  }

  .image-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    overflow: auto;
    max-height: calc(90vh - 60px);
  }

  .lightbox-img {
    max-width: 100%;
    max-height: 78vh;
    border-radius: 14px;
    object-fit: contain;
    user-select: none;
    border: 1.5px solid var(--paper-border);
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.97);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
</style>
