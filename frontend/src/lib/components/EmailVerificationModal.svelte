<script>
  import { currentUser, token, loginSuccess } from '../stores/auth';
  import { apiRequest } from '../services/api';
  import { MailCheck, CheckCircle2, AlertCircle, X, Send } from 'lucide-svelte';

  export let onClose = () => {};

  let otp = '';
  let loading = false;
  let errorMsg = '';
  let successMsg = '';
  let demoOtp = '';
  let sentOtp = false;

  async function handleSendOTP() {
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/send-verification', 'POST', {
        email: $currentUser.email
      });
      demoOtp = res.demo_otp || '';
      sentOtp = true;
      successMsg = res.message || 'Mã xác thực đã được gửi tới email của bạn!';
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  async function handleVerify() {
    if (!otp || otp.length !== 6) {
      errorMsg = 'Vui lòng nhập đầy đủ mã OTP 6 chữ số';
      return;
    }
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/verify-email', 'POST', {
        email: $currentUser.email,
        otp: otp
      });

      // Update current user store with email_verified = true
      const updatedUser = { ...$currentUser, email_verified: true };
      loginSuccess(updatedUser, $token);
      successMsg = res.message || 'Xác thực email thành công!';
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-overlay" on:click={onClose}>
  <div class="modal-box glass-card" on:click={(e) => e.stopPropagation()}>
    <div class="modal-header">
      <div class="header-left">
        <MailCheck size={22} class="mail-icon" />
        <div>
          <h3>Xác thực địa chỉ Email</h3>
          <p class="subtitle">Kích hoạt bảo mật tài khoản và nhận thông báo</p>
        </div>
      </div>
      <button class="close-btn" on:click={onClose}>
        <X size={18} />
      </button>
    </div>

    {#if errorMsg}
      <div class="error-badge">{errorMsg}</div>
    {/if}
    {#if successMsg}
      <div class="success-badge">{successMsg}</div>
    {/if}

    <div class="verification-body">
      <div class="email-info-card">
        <span class="label">Địa chỉ email tài khoản:</span>
        <span class="email-text">{$currentUser?.email}</span>
        {#if $currentUser?.email_verified}
          <div class="verified-badge">
            <CheckCircle2 size={15} /> Đã kích hoạt bảo mật
          </div>
        {:else}
          <div class="unverified-badge">
            <AlertCircle size={15} /> Chưa được xác thực
          </div>
        {/if}
      </div>

      {#if !$currentUser?.email_verified}
        {#if demoOtp}
          <div class="demo-otp-box">
            <span>✨ Mã OTP kích hoạt: <strong>{demoOtp}</strong></span>
            <button type="button" class="btn-copy-otp" on:click={() => { otp = demoOtp; }}>
              Tự điền
            </button>
          </div>
        {/if}

        {#if !sentOtp}
          <div class="send-prompt">
            <p>Bấm nút bên dưới để nhận mã OTP xác thực qua email. Mã có hiệu lực trong vòng 24 giờ.</p>
            <button
              type="button"
              class="btn-primary"
              disabled={loading}
              on:click={handleSendOTP}
            >
              <Send size={16} /> {loading ? 'Đang gửi...' : 'Gửi mã OTP kích hoạt'}
            </button>
          </div>
        {:else}
          <form on:submit|preventDefault={handleVerify} class="otp-form">
            <div class="input-group">
              <label for="verify-email-otp">Nhập mã OTP (6 chữ số)</label>
              <input
                id="verify-email-otp"
                type="text"
                maxlength="6"
                bind:value={otp}
                placeholder="123456"
                required
                style="letter-spacing: 0.25em; font-size: 18px; font-weight: 700; text-align: center;"
              />
            </div>
            <button type="submit" class="btn-primary" disabled={loading || otp.length !== 6}>
              {loading ? 'Đang xác thực...' : 'Xác nhận Kích hoạt Email'}
            </button>
            <button
              type="button"
              class="btn-resend"
              disabled={loading}
              on:click={handleSendOTP}
            >
              Gửi lại mã OTP
            </button>
          </form>
        {/if}
      {:else}
        <div class="already-verified-box">
          <p>Email này đã được xác thực an toàn. Bạn có thể sử dụng đầy đủ các tính năng khôi phục tài khoản và bảo mật nâng cao!</p>
        </div>
      {/if}
    </div>

    <div class="modal-footer">
      <button class="btn-done" on:click={onClose}>Đóng</button>
    </div>
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: var(--overlay-scrim);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }

  .modal-box {
    width: 100%;
    max-width: 480px;
    border-radius: var(--radius-bento);
    padding: 24px;
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 5px 0 var(--stamp-shadow);
    animation: cozyPopIn 240ms var(--ease-spring);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    border-bottom: 1.5px solid var(--paper-border);
    padding-bottom: 14px;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  :global(.mail-icon) {
    color: var(--accent-primary);
  }

  .modal-header h3 {
    font-size: 17px;
    font-weight: 900;
    color: var(--paper-ink);
    margin: 0;
  }

  .subtitle {
    font-size: 12px;
    color: var(--paper-muted);
    margin: 2px 0 0;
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

  .error-badge {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    color: var(--danger-deep);
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 14px;
  }

  .success-badge {
    background: color-mix(in srgb, var(--success-color) 16%, var(--paper-card));
    color: var(--paper-ink);
    border: 1.5px solid var(--success-color);
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 14px;
  }

  .email-info-card {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: 14px;
    padding: 14px 16px;
    margin-bottom: 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .email-info-card .label {
    font-size: 12px;
    color: var(--paper-muted);
  }

  .email-info-card .email-text {
    font-size: 15px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .verified-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 800;
    color: var(--paper-ink);
    background: color-mix(in srgb, var(--pastel-sage) 36%, var(--paper-card));
    padding: 4px 11px;
    border-radius: var(--radius-pill);
    width: fit-content;
    margin-top: 6px;
  }

  .unverified-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 800;
    color: var(--honey-ink);
    background: var(--honey-light);
    padding: 4px 11px;
    border-radius: var(--radius-pill);
    width: fit-content;
    margin-top: 6px;
  }

  .demo-otp-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: color-mix(in srgb, var(--pastel-honey) 26%, var(--paper-card));
    border: 1.5px dashed var(--honey-deep);
    color: var(--paper-ink);
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13px;
    margin-bottom: 14px;
  }

  .btn-copy-otp {
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 9px;
    cursor: pointer;
    font-size: 12px;
  }

  .send-prompt p {
    font-size: 13px;
    color: var(--paper-muted);
    line-height: 1.5;
    margin-bottom: 14px;
  }

  .input-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 14px;
  }

  .input-group label {
    font-size: 12.5px;
    font-weight: 800;
    color: var(--paper-muted);
  }

  .input-group input {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-btn);
    padding: 12px;
    color: var(--paper-ink);
    outline: none;
  }

  .input-group input:focus {
    border-color: var(--accent-primary);
    background: var(--paper-card);
  }

  .btn-primary {
    width: 100%;
    padding: 11px;
    background: var(--accent-primary);
    border: 1.5px solid var(--accent-deep);
    border-radius: var(--radius-btn);
    color: #fffaf0;
    font-weight: 800;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 14px;
    box-shadow: 0 3px 0 var(--stamp-shadow-accent);
  }

  .btn-primary:active:not(:disabled) {
    transform: translateY(2px);
    box-shadow: 0 1px 0 var(--stamp-shadow-accent);
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-resend {
    width: 100%;
    margin-top: 8px;
    background: var(--paper-soft);
    border: 1.5px dashed var(--paper-border-strong);
    color: var(--paper-muted);
    padding: 9px;
    border-radius: var(--radius-btn);
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }

  .already-verified-box {
    background: color-mix(in srgb, var(--pastel-sage) 22%, var(--paper-card));
    border: 1.5px solid var(--success-color);
    border-radius: 12px;
    padding: 14px;
    color: var(--paper-ink);
    font-size: 13px;
    line-height: 1.5;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    border-top: 1.5px solid var(--paper-border);
    padding-top: 14px;
    margin-top: 16px;
  }

  .btn-done {
    padding: 8px 20px;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    font-weight: 800;
    cursor: pointer;
    font-size: 13px;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }
</style>
