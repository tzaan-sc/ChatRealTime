<script>
  import { onMount } from 'svelte';
  import { getGroupAnalytics } from '../stores/chat';
  import {
    X,
    TrendingUp,
    MessageSquare,
    Users,
    Activity,
    Clock,
    Hash,
    Award,
    FileText,
    Image,
    Mic,
    BarChart2,
    Calendar,
    Shield
  } from 'lucide-svelte';

  export let groupID = '';
  export let groupName = 'Cộng đồng';
  export let onClose = () => {};

  let analytics = null;
  let isLoading = true;
  let errorMessage = '';

  onMount(async () => {
    try {
      analytics = await getGroupAnalytics(groupID);
    } catch (err) {
      errorMessage = err.message || 'Không thể tải dữ liệu thống kê';
    } finally {
      isLoading = false;
    }
  });

  $: maxDailyCount = Math.max(
    ...(analytics?.daily_activity || []).map((d) => d.count),
    1
  );

  function formatDateLabel(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}`;
    }
    return dateStr;
  }

  function getTypeIcon(type) {
    switch (type) {
      case 'image':
        return Image;
      case 'file':
        return FileText;
      case 'voice':
        return Mic;
      case 'poll':
        return BarChart2;
      case 'event':
        return Calendar;
      default:
        return MessageSquare;
    }
  }

  function getTypeName(type) {
    switch (type) {
      case 'image':
        return 'Hình ảnh';
      case 'file':
        return 'Tài liệu / Tệp';
      case 'voice':
        return 'Tin nhắn thoại';
      case 'poll':
        return 'Bình chọn / Poll';
      case 'event':
        return 'Sự kiện / Lịch hẹn';
      default:
        return 'Văn bản (Text)';
    }
  }

  function getTypeColor(type) {
    switch (type) {
      case 'image':
        return '#38bdf8';
      case 'file':
        return '#a78bfa';
      case 'voice':
        return '#f43f5e';
      case 'poll':
        return '#818cf8';
      case 'event':
        return '#34d399';
      default:
        return '#60a5fa';
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop" on:click={onClose}>
  <div class="modal-card glass-card" on:click={(e) => e.stopPropagation()}>
    <!-- Modal Header -->
    <div class="modal-header">
      <div class="header-left">
        <div class="header-icon-wrap">
          <TrendingUp size={20} />
        </div>
        <div>
          <h3>Thống kê & Hoạt động nhóm</h3>
          <span class="sub-text">{analytics?.group_name || groupName}</span>
        </div>
      </div>
      <button class="close-btn" on:click={onClose} title="Đóng">
        <X size={18} />
      </button>
    </div>

    <!-- Modal Content -->
    {#if isLoading}
      <div class="loading-state">
        <div class="spinner"></div>
        <span>Đang tính toán và tổng hợp dữ liệu...</span>
      </div>
    {:else if errorMessage}
      <div class="error-banner">{errorMessage}</div>
    {:else}
      <div class="analytics-scroll">
        <!-- KPI Cards Grid -->
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-icon-wrap icon-msg">
              <MessageSquare size={18} />
            </div>
            <div class="kpi-info">
              <span class="kpi-num">{analytics?.total_messages?.toLocaleString() || 0}</span>
              <span class="kpi-label">Tổng tin nhắn</span>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap icon-members">
              <Users size={18} />
            </div>
            <div class="kpi-info">
              <span class="kpi-num">{analytics?.total_members || 0}</span>
              <span class="kpi-label">Thành viên nhóm</span>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap icon-active">
              <Activity size={18} />
            </div>
            <div class="kpi-info">
              <span class="kpi-num">{analytics?.active_members_7d || 0}</span>
              <span class="kpi-label">Tích cực (7 ngày)</span>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap icon-time">
              <Clock size={18} />
            </div>
            <div class="kpi-info">
              <span class="kpi-num">{analytics?.peak_hour}:00 - {analytics?.peak_hour + 1}:00</span>
              <span class="kpi-label">Giờ sôi nổi nhất</span>
            </div>
          </div>
        </div>

        <!-- 7-Day Activity Chart -->
        <div class="chart-section glass-card">
          <div class="chart-header">
            <h4>Biểu đồ hoạt động tin nhắn 7 ngày qua</h4>
            <span class="chart-sub">Số lượng tin nhắn được gửi mỗi ngày</span>
          </div>

          <div class="bars-container">
            {#each analytics?.daily_activity || [] as day}
              {@const heightPercent = Math.max((day.count / maxDailyCount) * 100, 4)}
              <div class="bar-col">
                <div class="bar-tooltip">{day.count} tin</div>
                <div class="bar-track">
                  <div class="bar-fill" style="height: {heightPercent}%;"></div>
                </div>
                <span class="bar-date">{formatDateLabel(day.date)}</span>
              </div>
            {/each}
          </div>
        </div>

        <!-- Two Column Section -->
        <div class="two-col-grid">
          <!-- Content Type Breakdown -->
          <div class="col-card glass-card">
            <div class="card-head">
              <h4>Phân bố loại nội dung</h4>
            </div>
            <div class="distribution-list">
              {#if (analytics?.message_type_stats || []).length === 0}
                <div class="empty-text">Chưa có dữ liệu</div>
              {:else}
                {#each analytics?.message_type_stats || [] as item}
                  {@const Icon = getTypeIcon(item.type)}
                  {@const color = getTypeColor(item.type)}
                  <div class="dist-row">
                    <div class="dist-left">
                      <svelte:component this={Icon} size={14} style="color: {color};" />
                      <span class="dist-name">{getTypeName(item.type)}</span>
                    </div>
                    <div class="dist-right">
                      <span class="dist-count">{item.count}</span>
                      <span class="dist-pct">({item.percentage}%)</span>
                    </div>
                  </div>
                  <div class="dist-bar-track">
                    <div class="dist-bar-fill" style="width: {item.percentage}%; background-color: {color};"></div>
                  </div>
                {/each}
              {/if}
            </div>
          </div>

          <!-- Channel Activity Breakdown -->
          <div class="col-card glass-card">
            <div class="card-head">
              <h4>Kênh hoạt động nhiều nhất</h4>
            </div>
            <div class="distribution-list">
              {#if (analytics?.channel_stats || []).length === 0}
                <div class="empty-text">Chưa có dữ liệu kênh</div>
              {:else}
                {#each analytics?.channel_stats || [] as ch}
                  <div class="dist-row">
                    <div class="dist-left">
                      <Hash size={14} class="chan-hash-icon" />
                      <span class="dist-name">{ch.channel_name}</span>
                    </div>
                    <div class="dist-right">
                      <span class="dist-count">{ch.message_count}</span>
                      <span class="dist-pct">({ch.percentage}%)</span>
                    </div>
                  </div>
                  <div class="dist-bar-track">
                    <div class="dist-bar-fill" style="width: {ch.percentage}%; background: #10b981;"></div>
                  </div>
                {/each}
              {/if}
            </div>
          </div>
        </div>

        <!-- Top Contributors Leaderboard -->
        <div class="leaderboard-section glass-card">
          <div class="card-head">
            <div class="head-with-icon">
              <Award size={16} class="award-icon" />
              <h4>Top thành viên tích cực nhất</h4>
            </div>
            <span class="chart-sub">Dựa trên tổng số tin nhắn đóng góp</span>
          </div>

          {#if (analytics?.top_members || []).length === 0}
            <div class="empty-text">Chưa có thành viên nào gửi tin nhắn trong nhóm</div>
          {:else}
            <div class="leaderboard-list">
              {#each analytics?.top_members || [] as member, index}
                <div class="member-rank-row" class:top-1={index === 0}>
                  <div class="rank-badge-wrap">
                    {#if index === 0}
                      <span class="medal-gold">🥇</span>
                    {:else if index === 1}
                      <span class="medal-silver">🥈</span>
                    {:else if index === 2}
                      <span class="medal-bronze">🥉</span>
                    {:else}
                      <span class="rank-num">#{index + 1}</span>
                    {/if}
                  </div>

                  <img
                    src={member.avatar_url || `https://api.dicebear.com/7.x/identicon/svg?seed=${member.user_id}`}
                    alt=""
                    class="member-avatar"
                  />

                  <div class="member-details">
                    <div class="name-line">
                      <span class="member-name">{member.display_name || member.username}</span>
                      {#if member.role === 'owner'}
                        <span class="role-pill owner">👑 Chủ phòng</span>
                      {:else if member.role === 'admin'}
                        <span class="role-pill admin">🛡️ Admin</span>
                      {:else if member.role === 'moderator'}
                        <span class="role-pill mod">⚔️ Mod</span>
                      {/if}
                    </div>
                    <span class="member-uname">@{member.username}</span>
                  </div>

                  <div class="member-score">
                    <span class="score-count">{member.message_count.toLocaleString()}</span>
                    <span class="score-unit">tin nhắn</span>
                  </div>
                </div>
              {/each}
            </div>
          {/if}
        </div>
      </div>
    {/if}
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
    max-width: 680px;
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    border-radius: var(--radius-bento);
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-shadow: 0 5px 0 var(--stamp-shadow);
    max-height: 90vh;
    overflow: hidden;
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 12px;
    border-bottom: 1.5px solid var(--paper-border);
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .header-icon-wrap {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .header-left h3 {
    margin: 0;
    font-size: 17px;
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

  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 56px 0;
    gap: 12px;
    color: var(--paper-muted);
    font-size: 13px;
  }

  .spinner {
    width: 28px;
    height: 28px;
    border: 3px solid var(--paper-border);
    border-top-color: var(--accent-primary);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .error-banner {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    color: var(--danger-deep);
    font-size: 13px;
    font-weight: 700;
    padding: 10px 14px;
    border-radius: 12px;
  }

  .analytics-scroll {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding-right: 4px;
    max-height: calc(90vh - 84px);
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
  }

  @media (max-width: 600px) {
    .kpi-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  .kpi-card {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: 16px;
    padding: 12px;
    display: flex;
    align-items: center;
    gap: 10px;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .kpi-icon-wrap {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .icon-msg {
    background: color-mix(in srgb, var(--pastel-lavender) 32%, var(--paper-card));
    color: var(--accent-primary);
  }

  .icon-members {
    background: color-mix(in srgb, var(--pastel-sage) 35%, var(--paper-card));
    color: var(--success-color);
  }

  .icon-active {
    background: color-mix(in srgb, var(--pastel-honey) 40%, var(--paper-card));
    color: var(--honey-deep);
  }

  .icon-time {
    background: color-mix(in srgb, var(--pastel-peach) 36%, var(--paper-card));
    color: #a84839;
  }

  .kpi-info {
    display: flex;
    flex-direction: column;
  }

  .kpi-num {
    font-size: 15px;
    font-weight: 900;
    color: var(--paper-ink);
    line-height: 1.2;
  }

  .kpi-label {
    font-size: 11px;
    color: var(--paper-muted);
    margin-top: 2px;
  }

  .chart-section,
  .col-card,
  .leaderboard-section {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: 18px;
    padding: 15px 16px;
    display: flex;
    flex-direction: column;
    gap: 11px;
    box-shadow: 0 3px 0 var(--stamp-shadow);
  }

  .chart-header h4,
  .card-head h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .chart-sub {
    font-size: 11.5px;
    color: var(--paper-muted);
  }

  .bars-container {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 8px;
    height: 120px;
    align-items: flex-end;
    padding-top: 18px;
  }

  .bar-col {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100%;
    justify-content: flex-end;
    gap: 6px;
  }

  .bar-track {
    width: 100%;
    max-width: 26px;
    height: 85px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    border-radius: 9px;
    display: flex;
    align-items: flex-end;
    overflow: hidden;
  }

  .bar-fill {
    width: 100%;
    background: linear-gradient(180deg, var(--honey-light) 0%, var(--accent-primary) 100%);
    border-radius: 6px 6px 0 0;
    transition: height 0.4s var(--ease-spring);
  }

  .bar-tooltip {
    position: absolute;
    top: -4px;
    background: var(--nav-bg);
    color: var(--nav-text);
    font-size: 10px;
    font-weight: 800;
    padding: 2px 6px;
    border-radius: 6px;
    opacity: 0;
    transition: 0.15s;
    pointer-events: none;
    white-space: nowrap;
  }

  .bar-col:hover .bar-tooltip {
    opacity: 1;
    top: -12px;
  }

  .bar-date {
    font-size: 10.5px;
    font-weight: 800;
    color: var(--paper-muted);
  }

  .two-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  @media (max-width: 600px) {
    .two-col-grid {
      grid-template-columns: 1fr;
    }
  }

  .distribution-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .dist-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
  }

  .dist-left {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--paper-ink);
  }

  .dist-name {
    font-weight: 800;
  }

  .dist-right {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .dist-count {
    font-weight: 900;
    color: var(--paper-ink);
  }

  .dist-pct {
    color: var(--paper-muted);
    font-size: 11px;
  }

  .dist-bar-track {
    width: 100%;
    height: 6px;
    background: var(--paper-card);
    border: 1px solid var(--paper-border);
    border-radius: var(--radius-pill);
    overflow: hidden;
  }

  .dist-bar-fill {
    height: 100%;
    border-radius: var(--radius-pill);
    transition: width 0.3s ease;
  }

  .head-with-icon {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--honey-deep);
  }

  .leaderboard-list {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .member-rank-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 13px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
  }

  .member-rank-row.top-1 {
    background: color-mix(in srgb, var(--pastel-honey) 26%, var(--paper-card));
    border-color: var(--honey);
  }

  .rank-badge-wrap {
    width: 24px;
    text-align: center;
    font-size: 14px;
  }

  .rank-num {
    font-size: 12px;
    color: var(--paper-muted);
    font-weight: 800;
  }

  .member-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
    border: 1.5px solid var(--paper-border-strong);
  }

  .member-details {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .name-line {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .member-name {
    font-size: 13px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .member-uname {
    font-size: 11px;
    color: var(--paper-dim);
  }

  .role-pill {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: var(--radius-pill);
    font-weight: 800;
  }

  .role-pill.owner,
  .role-pill.admin {
    background: var(--honey-light);
    color: var(--honey-ink);
  }

  .role-pill.mod {
    background: color-mix(in srgb, var(--pastel-sky) 36%, var(--paper-card));
    color: var(--paper-ink);
  }

  .member-score {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }

  .score-count {
    font-size: 13.5px;
    font-weight: 900;
    color: var(--accent-primary);
  }

  .score-unit {
    font-size: 10px;
    color: var(--paper-dim);
  }

  .empty-text {
    font-size: 12px;
    color: var(--paper-muted);
    text-align: center;
    padding: 12px 0;
  }
</style>
