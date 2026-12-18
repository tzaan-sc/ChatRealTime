<script>
  import { wrapMarkdown } from '../utils/markdown';
  import {
    Bold,
    Italic,
    Underline,
    Strikethrough,
    Code,
    FileCode,
    EyeOff
  } from 'lucide-svelte';

  export let textareaRef = null;
  export let onContentChange = () => {};

  function applyFormat(type) {
    if (!textareaRef) return;

    let updated = '';
    switch (type) {
      case 'bold':
        updated = wrapMarkdown(textareaRef, '**', '**', 'chữ đậm');
        break;
      case 'italic':
        updated = wrapMarkdown(textareaRef, '*', '*', 'chữ nghiêng');
        break;
      case 'underline':
        updated = wrapMarkdown(textareaRef, '__', '__', 'gạch chân');
        break;
      case 'strike':
        updated = wrapMarkdown(textareaRef, '~~', '~~', 'gạch ngang');
        break;
      case 'code':
        updated = wrapMarkdown(textareaRef, '`', '`', 'mã');
        break;
      case 'block':
        updated = wrapMarkdown(textareaRef, '```javascript\n', '\n```', 'console.log("hello");');
        break;
      case 'spoiler':
        updated = wrapMarkdown(textareaRef, '||', '||', 'nội dung bí mật');
        break;
    }

    if (onContentChange) {
      onContentChange(updated);
    }
  }
</script>

<div class="md-toolbar">
  <button type="button" class="md-btn" on:click={() => applyFormat('bold')} title="In đậm (**text**)">
    <Bold size={14} />
  </button>
  <button type="button" class="md-btn" on:click={() => applyFormat('italic')} title="In nghiêng (*text*)">
    <Italic size={14} />
  </button>
  <button type="button" class="md-btn" on:click={() => applyFormat('underline')} title="Gạch chân (__text__)">
    <Underline size={14} />
  </button>
  <button type="button" class="md-btn" on:click={() => applyFormat('strike')} title="Gạch ngang (~~text~~)">
    <Strikethrough size={14} />
  </button>
  <div class="toolbar-divider"></div>
  <button type="button" class="md-btn" on:click={() => applyFormat('code')} title="Mã đơn dòng (`code`)">
    <Code size={14} />
  </button>
  <button type="button" class="md-btn" on:click={() => applyFormat('block')} title="Khung mã nguồn (```code```)">
    <FileCode size={14} />
  </button>
  <button type="button" class="md-btn spoiler-btn" on:click={() => applyFormat('spoiler')} title="Ẩn nội dung bí mật (||spoiler||)">
    <EyeOff size={14} />
    <span class="btn-label">Spoiler</span>
  </button>
</div>

<style>
  .md-toolbar {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 5px 8px;
    background: var(--paper-soft);
    border-radius: 14px;
    border: 1.5px solid var(--paper-border);
  }

  .md-btn {
    background: transparent;
    border: 1.5px solid transparent;
    color: var(--paper-muted);
    width: 28px;
    height: 28px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform var(--dur-fast) var(--ease-spring), background-color 150ms ease, color 150ms ease;
  }

  .md-btn:hover {
    color: var(--paper-ink);
    background: color-mix(in srgb, var(--pastel-honey) 28%, var(--paper-card));
    border-color: var(--paper-border-strong);
    transform: translateY(-2px);
  }

  .md-btn:active {
    transform: scale(0.9);
  }

  .spoiler-btn {
    width: auto;
    padding: 0 9px;
    gap: 5px;
  }

  .btn-label {
    font-size: 11px;
    font-weight: 800;
  }

  .toolbar-divider {
    width: 1.5px;
    height: 16px;
    background: var(--paper-border);
    margin: 0 4px;
  }
</style>
