<script>
  import { apiRequest } from '../services/api';
  import {
    ShieldAlert,
    Laptop,
    Smartphone,
    Globe,
    LogOut,
    CheckCircle2,
    AlertTriangle,
    RefreshCw,
    X
  } from 'lucide-svelte';

  export let isOpen = false;
  export let onClose = () => {};

  let loading = false;
  let error = '';
  let successMsg = '';
  let devices = [];
  let alerts = [];

  async function loadSecurityData() {
    loading = true;
    error = '';
    try {
      const res = await apiRequest('/auth/security/sessions');
      devices = res.devices || [];
      alerts = res.alerts || [];
    } catch (err) {
      error = err.message || 'Không thể tải thông tin bảo mật phiên';
    } finally {
      loading = false;
    }
  }

  async function handleRevokeOthers() {
    const currentRefresh = localStorage.getItem('refresh_token') || '';
    loading = true;
    error = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/security/revoke-others', 'POST', {
        current_refresh_token: currentRefresh
      });
      successMsg = res.message || 'Đã đăng xuất khỏi tất cả các thiết bị khác thành công!';
      await loadSecurityData();
    } catch (err) {
      error = err.message || 'Lỗi khi thu hồi phiên thiết bị khác';
    } finally {
      loading = false;
    }
  }

  $: if (isOpen) {
    loadSecurityData();
  }
</script>

{#if isOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="sec-backdrop" on:click|self={onClose}>
    <div class="sec-card paper-card">
      <!-- Header -->
      <div class="sec-header">
        <div class="sec-header-left">
          <div class="sec-icon-box">
            <ShieldAlert size={22} />
          </div>
          <div>
            <h2 class="sec-title">
              Bảo mật phiên & Thiết bị.
              <span class="sec-pill">SSO & Rotation</span>
            </h2>
            <p class="sec-sub">Giám sát các phiên làm việc, cảnh báo thiết bị lạ và thu hồi quyền truy cập</p>
          </div>
        </div>
        <button type="button" on:click={onClose} class="cozy-icon-btn" title="Đóng">
          <X size={18} />
        </button>
      </div>

      <!-- Body -->
      <div class="sec-body">
        {#if error}
          <div class="sec-alert error">
            <AlertTriangle size={17} />
            <span>{error}</span>
          </div>
        {/if}

        {#if successMsg}
          <div class="sec-alert success">
            <CheckCircle2 size={17} />
            <span>{successMsg}</span>
          </div>
        {/if}

        <!-- Section 1: Thiết bị đang đăng nhập -->
        <div class="sec-section">
          <div class="sec-section-head">
            <h3>
              <Laptop size={16} />
              <span>Các phiên đang hoạt động ({devices.length})</span>
            </h3>
            <button type="button" class="refresh-btn" on:click={loadSecurityData} disabled={loading}>
              <RefreshCw size={13} class={loading ? 'spin-icon' : ''} />
              <span>Làm mới</span>
            </button>
          </div>

          <div class="sec-list">
            {#if devices.length === 0 && !loading}
              <div class="sec-empty">Chỉ có phiên hiện tại được lưu trữ.</div>
            {/if}

            {#each devices as dev}
              <div class="device-row" class:current={dev.is_current}>
                <div class="device-icon" class:current={dev.is_current}>
                  {#if dev.device_name?.toLowerCase().includes('iphone') || dev.device_name?.toLowerCase().includes('android')}
                    <Smartphone size={20} />
                  {:else}
                    <Laptop size={20} />
                  {/if}
                </div>
                <div class="device-info">
                  <div class="device-name-line">
                    <span class="device-name">{dev.device_name || 'Thiết bị không xác định'}</span>
                    {#if dev.is_current}
                      <span class="current-pill">Phiên hiện tại</span>
                    {/if}
                  </div>
                  <div class="device-meta">
                    <Globe size={13} />
                    <span>{dev.location || dev.ip_address}</span>
                    <span>•</span>
                    <span>Hoạt động: {new Date(dev.last_active).toLocaleString('vi-VN')}</span>
                  </div>
                </div>
              </div>
            {/each}
          </div>

          {#if devices.length > 1}
            <div class="revoke-row">
              <button
                type="button"
                class="stamp-btn stamp-btn-honey revoke-btn"
                on:click={handleRevokeOthers}
                disabled={loading}
              >
                <LogOut size={14} />
                <span>Đăng xuất khỏi tất cả thiết bị khác</span>
              </button>
            </div>
          {/if}
        </div>

        <!-- Section 2: Lịch sử cảnh báo -->
        <div class="sec-section">
          <div class="sec-section-head">
            <h3>
              <AlertTriangle size={16} />
              <span>Lịch sử cảnh báo thiết bị lạ ({alerts.length})</span>
            </h3>
          </div>

          <div class="sec-list">
            {#if alerts.length === 0}
              <div class="sec-safe-box">
                <CheckCircle2 size={16} />
                <span>Tài khoản an toàn. Chưa ghi nhận cảnh báo đăng nhập bất thường nào.</span>
              </div>
            {/if}

            {#each alerts as a}
              <div class="alert-item">
                <ShieldAlert size={17} />
                <div>
                  <p class="alert-msg">{a.message}</p>
                  <p class="alert-meta">
                    Thời gian: {new Date(a.created_at).toLocaleString('vi-VN')} • IP: {a.ip_address}
                  </p>
                </div>
              </div>
            {/each}
          </div>
        </div>

        <!-- Section 3: Giải thích cơ chế bảo mật -->
        <div class="sec-note-box">
          <p class="note-title">🛡️ Cơ chế bảo mật nâng cao đang kích hoạt:</p>
          <ul>
            <li><strong>Refresh Token Rotation:</strong> Mỗi phiên được cấp Refresh Token dùng 1 lần, tự động thu hồi khi phát hiện tái sử dụng.</li>
            <li><strong>Cloudflare & Rate Limiting:</strong> Tự động chặn IP gửi request quá tần suất cho phép để chống tấn công brute-force.</li>
            <li><strong>Cảnh báo thiết bị lạ:</strong> Hệ thống tự động gửi email thông báo khi phát hiện đăng nhập từ IP hoặc trình duyệt mới lạ.</li>
          </ul>
        </div>
      </div>

      <!-- Footer -->
      <div class="sec-footer">
        <button type="button" on:click={onClose} class="stamp-btn stamp-btn-paper close-footer-btn">
          Đóng
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .sec-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 18px;
    background: var(--overlay-scrim);
    backdrop-filter: blur(4px);
  }

  .sec-card {
    width: 100%;
    max-width: 660px;
    max-height: 88vh;
    border-radius: var(--radius-bento);
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 5px 0 var(--stamp-shadow);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .sec-header {
    padding: 18px 22px;
    border-bottom: 1.5px solid var(--paper-border);
    background: var(--paper-soft);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .sec-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .sec-icon-box {
    width: 44px;
    height: 44px;
    border-radius: 14px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .sec-title {
    font-size: 18px;
    font-weight: 900;
    color: var(--paper-ink);
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
  }

  .sec-pill {
    font-size: 11px;
    padding: 2px 9px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--pastel-sky) 28%, var(--paper-card));
    border: 1px solid color-mix(in srgb, var(--pastel-sky) 65%, var(--paper-border));
    color: var(--paper-ink);
  }

  .sec-sub {
    font-size: 12px;
    color: var(--paper-muted);
    margin: 3px 0 0;
  }

  .sec-body {
    padding: 20px 22px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .sec-alert {
    padding: 11px 14px;
    border-radius: 13px;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 9px;
  }

  .sec-alert.error {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    color: var(--danger-deep);
  }

  .sec-alert.success {
    background: color-mix(in srgb, var(--pastel-sage) 28%, var(--paper-card));
    border: 1.5px solid var(--success-color);
    color: var(--paper-ink);
  }

  .sec-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .sec-section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .sec-section-head h3 {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--paper-muted);
    margin: 0;
  }

  .refresh-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-ink);
    font-size: 12px;
    font-weight: 800;
    padding: 5px 10px;
    border-radius: 10px;
    cursor: pointer;
  }

  :global(.spin-icon) {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .sec-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .sec-empty,
  .sec-safe-box {
    padding: 14px;
    border-radius: 14px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-align: center;
  }

  .sec-safe-box {
    background: color-mix(in srgb, var(--pastel-sage) 20%, var(--paper-card));
    color: var(--paper-ink);
  }

  .device-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
  }

  .device-row.current {
    background: color-mix(in srgb, var(--pastel-sky) 20%, var(--paper-card));
    border-color: var(--info-color);
  }

  .device-icon {
    width: 40px;
    height: 40px;
    border-radius: 11px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .device-icon.current {
    background: var(--nav-bg);
    color: var(--nav-text);
    border-color: var(--nav-bg-deep);
  }

  .device-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .device-name-line {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .device-name {
    font-size: 14px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .current-pill {
    font-size: 10.5px;
    font-weight: 900;
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--pastel-sage) 42%, var(--paper-card));
    color: var(--paper-ink);
  }

  .device-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--paper-muted);
    flex-wrap: wrap;
  }

  .revoke-row {
    display: flex;
    justify-content: flex-end;
    margin-top: 4px;
  }

  .revoke-btn {
    padding: 8px 14px;
    font-size: 12.5px;
  }

  .alert-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 14px;
    background: color-mix(in srgb, var(--pastel-honey) 24%, var(--paper-card));
    border: 1.5px solid var(--honey);
    color: var(--paper-ink);
    font-size: 12.5px;
  }

  .alert-msg {
    font-weight: 800;
    margin: 0;
  }

  .alert-meta {
    margin: 3px 0 0;
    font-size: 11.5px;
    color: var(--paper-muted);
  }

  .sec-note-box {
    padding: 14px 16px;
    border-radius: 16px;
    background: var(--paper-soft);
    border: 1.5px dashed var(--paper-border-strong);
    font-size: 12.5px;
    color: var(--paper-muted);
  }

  .note-title {
    font-weight: 900;
    color: var(--paper-ink);
    margin: 0 0 8px;
  }

  .sec-note-box ul {
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    line-height: 1.45;
  }

  .sec-footer {
    padding: 14px 22px;
    border-top: 1.5px solid var(--paper-border);
    background: var(--paper-soft);
    display: flex;
    justify-content: flex-end;
  }

  .close-footer-btn {
    padding: 8px 20px;
    font-size: 13px;
  }
</style>
