<script>
  import {
    conversations,
    userGroups,
    onlineUsers,
    drafts,
    selectConversation,
    selectGroup,
    openSavedMessages
  } from '../stores/chat';
  import { currentUser } from '../stores/auth';
  import {
    cozyActivity,
    adjustDailyGoal,
    incrementCollectedStickers,
    mobileSidebarOpen
  } from '../stores/theme';
  import { pickRandomCloudSticker } from '../utils/cozyMotion';
  import MascotCat from './MascotCat.svelte';
  import {
    MessageCircle,
    Users,
    Bookmark,
    Sparkles,
    Plus,
    Minus,
    Menu
  } from 'lucide-svelte';

  const DAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const FLAG_COLORS = ['#f4a48a', '#f4ca5c', '#a9c686', '#8ecae6', '#b9a8ec', '#eca0b8', '#efa53a'];

  // Clickable Cloud Easter Egg: drops kawaii goal stickers!
  let cloudPuffing = false;
  let droppedStickers = [];
  let swungFlagIdx = -1;

  $: sentToday = $cozyActivity.messagesSentToday || 0;
  $: dailyGoal = $cozyActivity.dailyGoal || 12;
  $: goalPct = Math.min(100, Math.round((sentToday / Math.max(1, dailyGoal)) * 100));
  $: streakDays = $cozyActivity.streakDays || [true, true, true, false, false, false, false];
  $: activeStreakCount = streakDays.filter(Boolean).length;

  // Inbox Zen / Teacup liquid level (%): combines read conversations + daily goal warmth
  $: totalConvs = $conversations.length;
  $: unreadConvs = $conversations.filter((c) => (c.unread_count || 0) > 0).length;
  $: inboxReadPct =
    totalConvs > 0 ? Math.round(((totalConvs - unreadConvs) / totalConvs) * 100) : goalPct;
  $: cupPct = Math.max(14, Math.min(96, Math.round((goalPct * 0.55) + (inboxReadPct * 0.45))));
  // SVG wave Y offset inside cup (lower y = fuller cup, range 72 down to 14)
  $: waveTopY = 72 - Math.round((cupPct / 100) * 56);

  $: onlineCount = $onlineUsers.size;
  $: draftCount = Object.keys($drafts || {}).length;
  $: recentConvs = $conversations.slice(0, 3);
  $: recentGroups = $userGroups.slice(0, 2);

  function handleCloudClick() {
    cloudPuffing = false;
    requestAnimationFrame(() => {
      cloudPuffing = true;
    });
    const sticker = pickRandomCloudSticker();
    droppedStickers = [...droppedStickers.slice(-5), sticker];
    setTimeout(() => {
      cloudPuffing = false;
    }, 460);
  }

  function collectSticker(id) {
    droppedStickers = droppedStickers.filter((s) => s.id !== id);
    incrementCollectedStickers();
  }

  function bounceFlag(idx) {
    swungFlagIdx = idx;
    setTimeout(() => {
      if (swungFlagIdx === idx) swungFlagIdx = -1;
    }, 650);
  }
</script>

<section class="cozy-dashboard paper-canvas" aria-label="Bảng tổng quan MochiChat">
  <!-- Mobile Drawer Button (shown on narrow screens) -->
  <div class="dashboard-topbar">
    <button
      type="button"
      class="mobile-menu-btn cozy-icon-btn"
      on:click={() => mobileSidebarOpen.set(true)}
      title="Mở danh sách hội thoại"
    >
      <Menu size={18} />
    </button>

    <div class="greeting-block">
      <span class="greeting-pill cozy-pill">
        <Sparkles size={13} />
        <span>Góc ấm áp của {$currentUser?.display_name || $currentUser?.username}</span>
      </span>
      <h1>Hôm nay.</h1>
      <p class="greeting-sub">
        Chọn một cuộc trò chuyện bên trái hoặc thả nhẹ đám mây để nhận sticker động viên nhé!
      </p>
    </div>

    <!-- Interactive Clickable Cloud Easter Egg -->
    <div class="cloud-easter-stage">
      <button
        type="button"
        class="interactive-cloud-btn"
        class:puff={cloudPuffing}
        on:click={handleCloudClick}
        title="Bấm đám mây để thả sticker mục tiêu rơi xuống!"
      >
        <svg viewBox="0 0 156 84" class="cloud-svg" fill="none" aria-hidden="true">
          <path
            d="M32 68 H124 C139 68 148 58 148 45 C148 33 139 24 126 24 C122 11 109 4 94 6 C83 7 74 13 69 21 C62 14 51 11 40 14 C27 18 19 29 19 41 C11 43 6 49 6 57 C6 63 11 68 19 68 Z"
            fill="#fffefa"
            stroke="#2b3318"
            stroke-width="3.2"
            stroke-linejoin="round"
          />
          <!-- Cute kawaii cloud face -->
          <circle cx="62" cy="44" r="3" fill="#2b3318" />
          <circle cx="94" cy="44" r="3" fill="#2b3318" />
          <ellipse cx="52" cy="49" rx="5.5" ry="3.2" fill="#f59aa4" opacity="0.8" />
          <ellipse cx="104" cy="49" rx="5.5" ry="3.2" fill="#f59aa4" opacity="0.8" />
          <path d="M72 47 Q78 53 84 47" stroke="#2b3318" stroke-width="2.6" stroke-linecap="round" fill="none" />
        </svg>
        <span class="cloud-hint">Bấm thả sticker! ({$cozyActivity.stickersCollected || 0})</span>
      </button>

      <!-- Falling Collectible Stickers -->
      <div class="sticker-rain-zone" aria-live="polite">
        {#each droppedStickers as st (st.id)}
          <button
            type="button"
            class="falling-sticker"
            style="left: {st.leftPct}%; --drop-y: {st.dropY}; --drop-rot: {st.rot}; --st-tint: {st.tint};"
            on:click={() => collectSticker(st.id)}
            title="Bấm để nhặt sticker!"
          >
            <span class="st-emoji">{st.emoji}</span>
            <span class="st-label">{st.label}</span>
          </button>
        {/each}
      </div>
    </div>
  </div>

  <!-- Staggered Kawaii Tactile Bento Grid -->
  <div class="bento-grid">
    <!-- BENTO 1: Daily Goal Progress Bar with Running Cat Head -->
    <article
      class="bento-card bento-vibrant-honey bento-goal"
      style="--bento-tint: var(--pastel-honey); --stagger: 0;"
    >
      <div class="card-head-row">
        <div>
          <span class="card-eyebrow">🎯 Nhịp trò chuyện</span>
          <h2>Mục tiêu.</h2>
        </div>
        <div class="goal-stepper">
          <button
            type="button"
            class="cozy-icon-btn mini-step"
            on:click={() => adjustDailyGoal(-2)}
            title="Giảm mục tiêu"
            aria-label="Giảm mục tiêu ngày"
          >
            <Minus size={13} />
          </button>
          <span class="goal-ratio">{sentToday}/{dailyGoal}</span>
          <button
            type="button"
            class="cozy-icon-btn mini-step"
            on:click={() => adjustDailyGoal(2)}
            title="Tăng mục tiêu"
            aria-label="Tăng mục tiêu ngày"
          >
            <Plus size={13} />
          </button>
        </div>
      </div>

      <p class="card-desc">
        Bé Mochi sẽ chạy dọc thanh tiến độ mỗi khi bạn gửi tin nhắn hôm nay!
      </p>

      <!-- Progress Track with Running Cat Head -->
      <div class="cat-progress-wrap">
        <div class="cat-progress-track">
          <div class="cat-progress-fill" style="width: {Math.max(8, goalPct)}%;"></div>
          <div
            class="cat-runner-head"
            style="left: calc({Math.max(8, Math.min(96, goalPct))}% - 22px);"
            title="Tiến độ hôm nay: {goalPct}%"
          >
            <MascotCat pose="head" mood={goalPct >= 100 ? 'petted' : 'happy'} size={42} />
          </div>
        </div>
        <div class="progress-foot">
          <span>{goalPct >= 100 ? '🎉 Hoàn thành rực rỡ!' : 'Cố lên, Mochi đang chạy!'}</span>
          <strong>{goalPct}%</strong>
        </div>
      </div>
    </article>

    <!-- BENTO 2: 7-Day Streak Clothesline with 7 Swaying Flags -->
    <article
      class="bento-card bento-vibrant-lavender bento-streak"
      style="--bento-tint: var(--pastel-lavender); --stagger: 1;"
    >
      <div class="card-head-row">
        <div>
          <span class="card-eyebrow">🎏 Chuỗi kết nối</span>
          <h2>7 ngày.</h2>
        </div>
        <span class="streak-pill">{activeStreakCount}/7 lá cờ</span>
      </div>

      <p class="card-desc">
        Mỗi ngày ghé trò chuyện treo thêm một lá cờ nhỏ lắc lư trong gió.
      </p>

      <!-- Clothesline & 7 Swaying Pennants -->
      <div class="clothesline-stage">
        <svg class="clothesline-rope" viewBox="0 0 320 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M4 6 Q160 24 316 6" stroke="var(--paper-ink)" stroke-width="2.4" fill="none" stroke-linecap="round" />
        </svg>

        <div class="flags-row">
          {#each DAY_LABELS as label, idx}
            {@const isLit = !!streakDays[idx]}
            <button
              type="button"
              class="pennant-wrap"
              class:lit={isLit}
              class:extra-swing={swungFlagIdx === idx}
              style="--flag-color: {FLAG_COLORS[idx]}; --flag-delay: {idx * 180}ms;"
              on:click={() => bounceFlag(idx)}
              title="{label}: {isLit ? 'Đã trò chuyện!' : 'Chưa treo cờ'}"
            >
              <span class="wooden-peg"></span>
              <span class="pennant-flag">
                <span class="flag-day">{label}</span>
                <span class="flag-mark">{isLit ? '🐾' : '·'}</span>
              </span>
            </button>
          {/each}
        </div>
      </div>
    </article>

    <!-- BENTO 3: Daily Goal Teacup with Rising Animated Waves -->
    <article
      class="bento-card bento-vibrant-sky bento-cup"
      style="--bento-tint: var(--pastel-sky); --stagger: 2;"
    >
      <div class="card-head-row">
        <div>
          <span class="card-eyebrow">🍵 Cốc năng lượng</span>
          <h2>Hộp thư.</h2>
        </div>
        <span class="cup-pct-badge">{cupPct}%</span>
      </div>

      <div class="cup-visual-row">
        <!-- Ceramic Mug with Animated Dual-Wave Liquid -->
        <div class="teacup-container" aria-label="Cốc năng lượng {cupPct}%">
          <svg viewBox="0 0 132 108" class="teacup-svg" fill="none">
            <defs>
              <clipPath id="cozyCupClip">
                <path d="M22 26 H94 V68 C94 86 78 96 58 96 C38 96 22 86 22 68 Z" />
              </clipPath>
            </defs>

            <!-- Steam curls -->
            <path class="steam-line s1" d="M42 18 Q38 11 43 5" stroke="var(--paper-muted)" stroke-width="2.4" stroke-linecap="round" />
            <path class="steam-line s2" d="M58 16 Q54 9 59 3" stroke="var(--paper-muted)" stroke-width="2.4" stroke-linecap="round" />
            <path class="steam-line s3" d="M74 18 Q70 11 75 5" stroke="var(--paper-muted)" stroke-width="2.4" stroke-linecap="round" />

            <!-- Cup Handle -->
            <path
              d="M95 36 C113 36, 114 68, 94 70"
              stroke="#2b3318"
              stroke-width="7.5"
              stroke-linecap="round"
              fill="none"
            />
            <path
              d="M95 36 C111 36, 112 67, 94 70"
              stroke="#fffefa"
              stroke-width="3.2"
              stroke-linecap="round"
              fill="none"
            />

            <!-- Cup Interior -->
            <path d="M22 26 H94 V68 C94 86 78 96 58 96 C38 96 22 86 22 68 Z" fill="#fffaf0" />

            <!-- Animated Liquid Waves Clipped Inside Cup -->
            <g clip-path="url(#cozyCupClip)">
              <g style="transform: translateY({waveTopY}px); transition: transform 500ms var(--ease-spring);">
                <g class="wave-layer wave-back">
                  <path
                    d="M0 10 Q18 2 36 10 T72 10 T108 10 T144 10 T180 10 V110 H0 Z"
                    fill="#f4ca5c"
                    opacity="0.72"
                  />
                </g>
                <g class="wave-layer wave-front">
                  <path
                    d="M0 12 Q18 19 36 12 T72 12 T108 12 T144 12 T180 12 V110 H0 Z"
                    fill="#efa53a"
                  />
                </g>
              </g>
            </g>

            <!-- Cup Outline & Cute Face -->
            <path
              d="M22 26 H94 V68 C94 86 78 96 58 96 C38 96 22 86 22 68 Z"
              stroke="#2b3318"
              stroke-width="3.2"
              stroke-linejoin="round"
              fill="none"
            />
            <circle cx="48" cy="58" r="2.6" fill="#2b3318" />
            <circle cx="68" cy="58" r="2.6" fill="#2b3318" />
            <ellipse cx="41" cy="63" rx="4.2" ry="2.5" fill="#f59aa4" opacity="0.85" />
            <ellipse cx="75" cy="63" rx="4.2" ry="2.5" fill="#f59aa4" opacity="0.85" />
            <path d="M54 62 Q58 66 62 62" stroke="#2b3318" stroke-width="2.2" stroke-linecap="round" fill="none" />
          </svg>
        </div>

        <div class="cup-stats">
          <div class="cup-stat-row">
            <span>Đã đọc hộp thư</span>
            <strong>{inboxReadPct}%</strong>
          </div>
          <div class="cup-stat-row">
            <span>Đang trực tuyến</span>
            <strong class="online-num">{onlineCount} bạn</strong>
          </div>
          <div class="cup-stat-row">
            <span>Bản nháp đang lưu</span>
            <strong>{draftCount}</strong>
          </div>
        </div>
      </div>
    </article>

    <!-- BENTO 4: Quick Jump & Cozy Shortcuts -->
    <article
      class="bento-card bento-vibrant-sage bento-shortcuts"
      style="--bento-tint: var(--pastel-sage); --stagger: 3;"
    >
      <div class="card-head-row">
        <div>
          <span class="card-eyebrow">📬 Lối tắt nhanh</span>
          <h2>Trò chuyện.</h2>
        </div>
        <MascotCat pose="pencil" size={58} />
      </div>

      <div class="shortcut-chips">
        <button type="button" class="shortcut-tile stamp-btn stamp-btn-paper" on:click={openSavedMessages}>
          <Bookmark size={16} />
          <span>Tin nhắn đã lưu (Cloud)</span>
        </button>

        {#each recentConvs as conv}
          <button
            type="button"
            class="shortcut-tile stamp-btn stamp-btn-paper"
            on:click={() => selectConversation(conv)}
          >
            <img src={conv.other_user?.avatar_url} alt="" class="mini-av" />
            <span class="sc-name">{conv.other_user?.display_name || conv.other_user?.username}</span>
            {#if conv.unread_count > 0}
              <span class="sc-badge">{conv.unread_count}</span>
            {/if}
          </button>
        {/each}

        {#each recentGroups as grp}
          <button
            type="button"
            class="shortcut-tile stamp-btn stamp-btn-paper"
            on:click={() => selectGroup(grp)}
          >
            <Users size={15} />
            <span class="sc-name">{grp.name}</span>
          </button>
        {/each}

        {#if recentConvs.length === 0 && recentGroups.length === 0}
          <div class="empty-shortcut-note">
            <MessageCircle size={15} />
            <span>Bấm dấu + trên thanh bên trái để thêm bạn trò chuyện đầu tiên nhé!</span>
          </div>
        {/if}
      </div>
    </article>

    <!-- BENTO 5: Community Spotlight Banner -->
    <article
      class="bento-card bento-vibrant-peach bento-community"
      style="--bento-tint: var(--pastel-peach); --stagger: 4;"
    >
      <div class="community-inner">
        <MascotCat pose="grad" size={76} />
        <div class="community-copy">
          <h3>Mẹo nhỏ từ Mochi.</h3>
          <p>
            Bạn có thể <strong>dán ảnh trực tiếp bằng Ctrl + V</strong>, gõ <code>||nội dung||</code> để tạo Spoiler bí mật, hoặc kéo bé Mochi ở góc dưới phải đi bất kỳ đâu trên màn hình!
          </p>
        </div>
        <div class="community-counts">
          <div class="count-pill">
            <strong>{$conversations.length}</strong>
            <span>Cá nhân</span>
          </div>
          <div class="count-pill">
            <strong>{$userGroups.length}</strong>
            <span>Nhóm</span>
          </div>
        </div>
      </div>
    </article>
  </div>
</section>

<style>
  .cozy-dashboard {
    flex: 1;
    height: 100vh;
    overflow-y: auto;
    padding: 28px 34px 96px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .dashboard-topbar {
    position: relative;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
    min-height: 120px;
  }

  .mobile-menu-btn {
    display: none;
  }

  .greeting-block {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    max-width: 560px;
  }

  .greeting-pill {
    background: color-mix(in srgb, var(--honey-light) 30%, var(--paper-card));
    border-color: color-mix(in srgb, var(--honey) 52%, var(--paper-border));
  }

  .greeting-block h1 {
    font-size: clamp(30px, 3.6vw, 42px);
    line-height: 1.05;
    color: var(--paper-ink);
  }

  .greeting-sub {
    font-size: 14px;
    color: var(--paper-muted);
    line-height: 1.5;
  }

  /* Interactive Cloud Easter Egg */
  .cloud-easter-stage {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 190px;
    z-index: 6;
  }

  .interactive-cloud-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    transition: transform 220ms var(--ease-spring);
  }

  .interactive-cloud-btn:hover {
    transform: translateY(-4px) scale(1.04);
  }

  .interactive-cloud-btn.puff {
    animation: cozySquish 450ms var(--ease-spring);
  }

  .cloud-svg {
    width: 138px;
    height: auto;
    filter: drop-shadow(0 4px 0 var(--stamp-shadow));
    animation: cozyFloat 4.2s ease-in-out infinite;
  }

  .cloud-hint {
    font-size: 11px;
    font-weight: 800;
    color: var(--paper-ink);
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    padding: 3px 10px;
    border-radius: var(--radius-pill);
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .sticker-rain-zone {
    position: absolute;
    top: 52px;
    left: -70px;
    right: -30px;
    height: 150px;
    pointer-events: none;
    overflow: visible;
  }

  .falling-sticker {
    position: absolute;
    top: 0;
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--st-tint, var(--pastel-honey)) 35%, var(--paper-card));
    border: 2px solid var(--paper-ink);
    box-shadow: 0 3px 0 var(--paper-ink);
    color: var(--paper-ink);
    font-size: 11.5px;
    font-weight: 900;
    white-space: nowrap;
    cursor: pointer;
    animation: stickerDrop 780ms var(--ease-spring) forwards;
    transition: transform 140ms var(--ease-spring);
  }

  .falling-sticker:hover {
    transform: scale(1.08);
  }

  /* Staggered Bento Grid */
  .bento-grid {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 18px;
  }

  .bento-grid > article {
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    animation: cozyPopIn 480ms var(--ease-spring) backwards;
    animation-delay: calc(var(--stagger, 0) * 90ms);
  }

  .bento-goal {
    grid-column: span 6;
  }

  .bento-streak {
    grid-column: span 6;
  }

  .bento-cup {
    grid-column: span 5;
  }

  .bento-shortcuts {
    grid-column: span 7;
  }

  .bento-community {
    grid-column: span 12;
  }

  .card-head-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .card-eyebrow {
    display: inline-block;
    font-size: 11.5px;
    font-weight: 800;
    color: var(--paper-muted);
    margin-bottom: 2px;
  }

  .bento-grid h2 {
    font-size: 23px;
    font-weight: 900;
    line-height: 1.1;
  }

  .card-desc {
    font-size: 13px;
    color: var(--paper-muted);
    line-height: 1.45;
  }

  /* Bento 1: Goal Progress Bar with Cat Head */
  .goal-stepper {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .mini-step {
    width: 28px;
    height: 28px;
    border-radius: 10px;
  }

  .goal-ratio {
    font-size: 14px;
    font-weight: 900;
    color: var(--paper-ink);
    min-width: 44px;
    text-align: center;
  }

  .cat-progress-wrap {
    margin-top: auto;
    padding-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .cat-progress-track {
    position: relative;
    height: 18px;
    border-radius: var(--radius-pill);
    background: var(--paper-card);
    border: 2px solid var(--paper-ink);
    box-shadow: inset 0 2px 0 rgba(0, 0, 0, 0.08);
  }

  .cat-progress-fill {
    height: 100%;
    border-radius: var(--radius-pill);
    background: linear-gradient(90deg, var(--honey-light) 0%, var(--honey) 65%, var(--accent-primary) 100%);
    transition: width 460ms var(--ease-spring);
  }

  .cat-runner-head {
    position: absolute;
    top: -15px;
    transition: left 460ms var(--ease-spring);
    filter: drop-shadow(0 2px 0 rgba(43, 51, 24, 0.2));
    animation: cozyFloat 2.4s ease-in-out infinite;
  }

  .progress-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    color: var(--paper-muted);
  }

  .progress-foot strong {
    font-size: 15px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  /* Bento 2: 7-Day Clothesline Flags */
  .streak-pill {
    padding: 5px 12px;
    border-radius: var(--radius-pill);
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    font-size: 12px;
    font-weight: 900;
    color: var(--paper-ink);
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .clothesline-stage {
    position: relative;
    padding-top: 10px;
    margin-top: auto;
  }

  .clothesline-rope {
    position: absolute;
    top: 4px;
    left: 0;
    width: 100%;
    height: 24px;
    pointer-events: none;
  }

  .flags-row {
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    padding-top: 4px;
  }

  .pennant-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: transparent;
    border: none;
    cursor: pointer;
    transform-origin: top center;
    animation: flagSway 3.2s ease-in-out infinite;
    animation-delay: var(--flag-delay, 0ms);
    padding: 0;
  }

  .pennant-wrap.extra-swing {
    animation: cozySquish 480ms var(--ease-spring);
  }

  .wooden-peg {
    width: 7px;
    height: 11px;
    border-radius: 3px;
    background: #d89b56;
    border: 1.5px solid #2b3318;
    margin-bottom: -3px;
    z-index: 2;
  }

  .pennant-flag {
    width: 100%;
    max-width: 44px;
    height: 54px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    padding-top: 7px;
    gap: 3px;
    background: var(--paper-card);
    border: 1.8px solid var(--paper-border-strong);
    border-radius: 5px 5px 18px 18px;
    color: var(--paper-dim);
    box-shadow: 0 3px 0 var(--stamp-shadow);
    transition: transform 200ms var(--ease-spring), background-color 200ms ease;
  }

  .pennant-wrap.lit .pennant-flag {
    background: var(--flag-color);
    border-color: #2b3318;
    color: #2b3318;
    box-shadow: 0 3px 0 rgba(43, 51, 24, 0.35);
  }

  .pennant-wrap:hover .pennant-flag {
    transform: translateY(-3px);
  }

  .flag-day {
    font-size: 10.5px;
    font-weight: 900;
  }

  .flag-mark {
    font-size: 12px;
    line-height: 1;
  }

  /* Bento 3: Teacup with Rising Animated Waves */
  .cup-pct-badge {
    padding: 5px 12px;
    border-radius: var(--radius-pill);
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    font-size: 13px;
    font-weight: 900;
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
  }

  .cup-visual-row {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: auto;
  }

  .teacup-container {
    width: 118px;
    flex-shrink: 0;
  }

  .teacup-svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .wave-front {
    animation: waveShift 3.6s linear infinite;
  }

  .wave-back {
    animation: waveShift 5.2s linear infinite reverse;
  }

  .steam-line {
    animation: steamRise 2.6s ease-in-out infinite;
  }

  .steam-line.s2 {
    animation-delay: 0.6s;
  }

  .steam-line.s3 {
    animation-delay: 1.2s;
  }

  .cup-stats {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .cup-stat-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 7px 11px;
    border-radius: 12px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    font-size: 12.5px;
    color: var(--paper-muted);
  }

  .cup-stat-row strong {
    color: var(--paper-ink);
    font-weight: 900;
  }

  .online-num {
    color: var(--online-color) !important;
  }

  /* Bento 4: Quick Shortcuts */
  .shortcut-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
    margin-top: auto;
  }

  .shortcut-tile {
    padding: 9px 14px;
    font-size: 13px;
    max-width: 100%;
  }

  .mini-av {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    object-fit: cover;
    border: 1.5px solid var(--paper-border-strong);
  }

  .sc-name {
    max-width: 150px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sc-badge {
    background: var(--honey);
    color: var(--honey-ink);
    font-size: 11px;
    font-weight: 900;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
  }

  .empty-shortcut-note {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 14px;
    background: var(--paper-card);
    border: 1.5px dashed var(--paper-border-strong);
    font-size: 12.5px;
    color: var(--paper-muted);
  }

  /* Bento 5: Community Tip Banner */
  .community-inner {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
  }

  .community-copy {
    flex: 1;
    min-width: 220px;
  }

  .community-copy h3 {
    font-size: 18px;
    margin-bottom: 4px;
  }

  .community-copy p {
    font-size: 13.5px;
    color: var(--paper-muted);
    line-height: 1.5;
  }

  .community-copy code {
    padding: 2px 6px;
    border-radius: 6px;
    background: var(--paper-card);
    border: 1px solid var(--paper-border-strong);
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--paper-ink);
  }

  .community-counts {
    display: flex;
    gap: 10px;
  }

  .count-pill {
    min-width: 78px;
    padding: 10px 14px;
    border-radius: 18px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    box-shadow: 0 3px 0 var(--stamp-shadow);
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .count-pill strong {
    font-size: 20px;
    font-weight: 900;
    color: var(--paper-ink);
    line-height: 1.1;
  }

  .count-pill span {
    font-size: 11px;
    font-weight: 700;
    color: var(--paper-muted);
  }

  /* Responsive */
  @media (max-width: 1080px) {
    .bento-goal,
    .bento-streak,
    .bento-cup,
    .bento-shortcuts {
      grid-column: span 12;
    }
  }

  @media (max-width: 768px) {
    .cozy-dashboard {
      padding: 18px 16px 104px;
    }

    .mobile-menu-btn {
      display: inline-flex;
    }

    .cup-visual-row {
      flex-direction: column;
      align-items: stretch;
    }

    .teacup-container {
      margin: 0 auto;
    }
  }
</style>
