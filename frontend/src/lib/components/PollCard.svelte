<script>
  import { onMount } from 'svelte';
  import { currentUser } from '../stores/auth';
  import { votePoll, closePoll, getPoll } from '../stores/chat';
  import { BarChart2, Check, Lock, EyeOff, CheckSquare, Square, Circle, CheckCircle2 } from 'lucide-svelte';

  export let message = {};

  let poll = message.poll || null;
  let isVoting = false;
  let isClosing = false;
  let errorMsg = '';

  $: if (message.poll) {
    poll = message.poll;
  }

  $: myId = $currentUser?.id;
  $: isCreator = poll && myId && poll.created_by === myId;
  $: isClosed = poll?.is_closed;
  $: totalVotes = poll?.total_votes || 0;

  // Tổng số lượt vote (tổng các option)
  $: sumOptionVotes = (poll?.options || []).reduce((acc, opt) => acc + (opt.vote_count || 0), 0);

  onMount(async () => {
    if (!poll && message.poll_id && message.group_id) {
      try {
        poll = await getPoll(message.group_id, message.poll_id);
      } catch (err) {
        console.error('Lỗi tải thông tin bình chọn:', err);
      }
    }
  });

  async function handleVote(optionId) {
    if (isClosed || isVoting || !poll?.id) return;
    isVoting = true;
    errorMsg = '';
    try {
      const updated = await votePoll(message.group_id, poll.id, optionId);
      poll = updated;
    } catch (err) {
      errorMsg = err.message || 'Không thể bỏ phiếu';
    } finally {
      isVoting = false;
    }
  }

  async function handleClosePoll() {
    if (isClosed || isClosing || !poll?.id) return;
    if (!confirm('Bạn có chắc muốn kết thúc cuộc bình chọn này?')) return;
    isClosing = true;
    try {
      const updated = await closePoll(message.group_id, poll.id);
      poll = updated;
    } catch (err) {
      alert('Lỗi đóng bình chọn: ' + err.message);
    } finally {
      isClosing = false;
    }
  }

  function getPercentage(voteCount) {
    if (!sumOptionVotes || sumOptionVotes === 0) return 0;
    return Math.round((voteCount / sumOptionVotes) * 100);
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="poll-card glass-card" class:closed={isClosed}>
  <!-- Poll Header -->
  <div class="poll-header">
    <div class="header-left">
      <BarChart2 size={16} class="poll-icon" />
      <span class="poll-title">{poll?.question || message.content || 'Khảo sát'}</span>
    </div>
    <div class="header-tags">
      {#if isClosed}
        <span class="tag tag-closed"><Lock size={10} /> Đã đóng</span>
      {:else}
        <span class="tag tag-open">Đang mở</span>
      {/if}

      {#if poll?.is_anonymous}
        <span class="tag tag-anon" title="Bình chọn ẩn danh"><EyeOff size={10} /> Ẩn danh</span>
      {/if}

      {#if poll?.multiple_choice}
        <span class="tag tag-multi">Nhiều lựa chọn</span>
      {/if}
    </div>
  </div>

  {#if errorMsg}
    <div class="poll-error">{errorMsg}</div>
  {/if}

  <!-- Options List -->
  <div class="options-container">
    {#each poll?.options || [] as opt}
      {@const hasVoted = myId && (opt.voter_ids || []).includes(myId)}
      {@const pct = getPercentage(opt.vote_count || 0)}

      <div
        class="poll-option-row"
        class:voted={hasVoted}
        class:disabled={isClosed}
        on:click={() => handleVote(opt.id)}
      >
        <!-- Background Progress Bar -->
        <div class="progress-fill" style="width: {pct}%;"></div>

        <div class="option-content">
          <div class="option-left">
            <div class="check-box" class:checked={hasVoted}>
              {#if poll?.multiple_choice}
                {#if hasVoted}
                  <CheckSquare size={14} />
                {:else}
                  <Square size={14} />
                {/if}
              {:else}
                {#if hasVoted}
                  <CheckCircle2 size={14} />
                {:else}
                  <Circle size={14} />
                {/if}
              {/if}
            </div>
            <span class="opt-text">{opt.text}</span>
          </div>

          <div class="option-right">
            <span class="vote-count">{opt.vote_count || 0} phiếu</span>
            <span class="vote-pct">{pct}%</span>
          </div>
        </div>
      </div>
    {/each}
  </div>

  <!-- Poll Footer -->
  <div class="poll-footer">
    <span class="footer-stats">
      {totalVotes} người đã tham gia ({sumOptionVotes} lượt bầu)
    </span>

    {#if isCreator && !isClosed}
      <button class="close-poll-btn" on:click={handleClosePoll} disabled={isClosing}>
        {isClosing ? 'Đang đóng...' : 'Đóng bình chọn'}
      </button>
    {/if}
  </div>
</div>

<style>
  .poll-card {
    width: 100%;
    max-width: 460px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-card);
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 11px;
    margin: 4px 0;
    box-shadow: 0 3px 0 var(--stamp-shadow);
    color: var(--paper-ink);
  }

  .poll-card.closed {
    opacity: 0.88;
  }

  .poll-header {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .header-left {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    color: var(--accent-primary);
  }

  .poll-title {
    font-size: 14.5px;
    font-weight: 900;
    color: var(--paper-ink);
    line-height: 1.35;
  }

  .header-tags {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .tag {
    font-size: 10.5px;
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }

  .tag-open {
    background: color-mix(in srgb, var(--pastel-sage) 30%, var(--paper-card));
    color: var(--paper-ink);
    border: 1px solid color-mix(in srgb, var(--pastel-sage) 70%, var(--paper-border));
  }

  .tag-closed {
    background: var(--paper-soft);
    color: var(--paper-muted);
    border: 1px solid var(--paper-border);
  }

  .tag-anon {
    background: color-mix(in srgb, var(--pastel-honey) 30%, var(--paper-card));
    color: var(--paper-ink);
    border: 1px solid var(--honey);
  }

  .tag-multi {
    background: color-mix(in srgb, var(--pastel-lavender) 28%, var(--paper-card));
    color: var(--paper-ink);
    border: 1px solid color-mix(in srgb, var(--pastel-lavender) 65%, var(--paper-border));
  }

  .poll-error {
    font-size: 12px;
    color: var(--danger-color);
    background: color-mix(in srgb, var(--danger-color) 12%, var(--paper-card));
    padding: 6px 10px;
    border-radius: 9px;
  }

  .options-container {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .poll-option-row {
    position: relative;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    overflow: hidden;
    cursor: pointer;
    transition: border-color 150ms ease, transform var(--dur-fast) var(--ease-spring);
  }

  .poll-option-row:hover:not(.disabled) {
    border-color: var(--accent-primary);
    transform: translateY(-1px);
  }

  .poll-option-row.voted {
    border-color: var(--accent-primary);
  }

  .poll-option-row.disabled {
    cursor: default;
  }

  .progress-fill {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    background: color-mix(in srgb, var(--pastel-honey) 42%, transparent);
    transition: width 360ms var(--ease-spring);
    z-index: 1;
  }

  .poll-option-row.voted .progress-fill {
    background: color-mix(in srgb, var(--pastel-sage) 45%, transparent);
  }

  .option-content {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 12px;
    gap: 8px;
  }

  .option-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
  }

  .check-box {
    color: var(--paper-dim);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .check-box.checked {
    color: var(--accent-primary);
  }

  .opt-text {
    font-size: 13px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .option-right {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .vote-count {
    font-size: 11px;
    color: var(--paper-muted);
  }

  .vote-pct {
    font-size: 12px;
    font-weight: 900;
    color: var(--paper-ink);
    min-width: 34px;
    text-align: right;
  }

  .poll-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    color: var(--paper-muted);
    padding-top: 6px;
    border-top: 1.5px dashed var(--paper-border);
  }

  .close-poll-btn {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    color: var(--danger-color);
    font-size: 11px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 9px;
    cursor: pointer;
  }
</style>
