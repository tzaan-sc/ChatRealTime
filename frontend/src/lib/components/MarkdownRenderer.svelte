<script>
  import { parseMarkdown } from '../utils/markdown';

  export let content = '';

  $: renderedHtml = parseMarkdown(content);
</script>

<div class="markdown-body">
  {@html renderedHtml}
</div>

<style>
  .markdown-body {
    word-break: break-word;
    line-height: 1.55;
    font-size: 14px;
  }

  :global(.md-inline-code) {
    background: rgba(43, 51, 24, 0.14);
    color: inherit;
    padding: 2px 6px;
    border-radius: 6px;
    font-family: var(--font-mono);
    font-size: 0.88em;
    border: 1px solid rgba(43, 51, 24, 0.18);
  }

  :global(.md-code-block) {
    margin: 8px 0;
    border-radius: 12px;
    overflow: hidden;
    background: #23271d;
    border: 1.5px solid #3c4332;
  }

  :global(.code-header) {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px 10px;
    background: rgba(255, 250, 240, 0.06);
    border-bottom: 1px solid rgba(255, 250, 240, 0.12);
    font-size: 11px;
    color: #d6d0bd;
    text-transform: uppercase;
    font-weight: 800;
  }

  :global(.copy-code-btn) {
    background: rgba(244, 202, 92, 0.18);
    border: 1px solid rgba(244, 202, 92, 0.4);
    color: #f4ca5c;
    cursor: pointer;
    font-size: 11px;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 6px;
  }

  :global(.copy-code-btn:hover) {
    background: rgba(244, 202, 92, 0.3);
  }

  :global(.md-code-block pre) {
    margin: 0;
    padding: 10px 12px;
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: 12.5px;
    color: #f6f1e3;
  }

  :global(.md-spoiler) {
    background: rgba(43, 51, 24, 0.25);
    color: transparent !important;
    user-select: none;
    cursor: pointer;
    border-radius: 6px;
    padding: 1px 6px;
    filter: blur(5px);
    transition: filter 0.25s, color 0.25s, background 0.25s;
    display: inline-block;
  }

  :global(.md-spoiler.revealed) {
    color: inherit !important;
    filter: blur(0);
    background: color-mix(in srgb, var(--pastel-honey) 30%, transparent);
    user-select: text;
    border: 1px dashed var(--honey);
  }

  :global(.md-link) {
    color: inherit;
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 2px;
    word-break: break-all;
    font-weight: 800;
  }
</style>
