<script>
  import { currentUser, token, loginSuccess } from '../stores/auth';
  import { apiRequest } from '../services/api';
  import { ShieldCheck, Check, Plus, Trash2, X, ExternalLink } from 'lucide-svelte';

  export let onClose = () => {};

  let loading = false;
  let errorMsg = '';
  let successMsg = '';

  const allProviders = [
    { id: 'google', name: 'Google', desc: 'Đăng nhập 1-chạm & bảo mật xác thực', color: '#ea4335' },
    { id: 'facebook', name: 'Facebook', desc: 'Đồng bộ danh tính mạng xã hội Meta', color: '#1877f2' },
    { id: 'github', name: 'GitHub', desc: 'Tài khoản nhà phát triển & mã nguồn', color: '#24292e' },
    { id: 'apple', name: 'Apple ID', desc: 'Bảo mật quyền riêng tư chuẩn Apple', color: '#4b5563' },
    { id: 'discord', name: 'Discord', desc: 'Cộng đồng game & kênh trò chuyện', color: '#5865f2' }
  ];

  // Kiểm tra tài khoản đã liên kết provider nào
  $: linkedMap = ($currentUser?.oauth_accounts || []).reduce((acc, item) => {
    acc[item.provider] = item;
    return acc;
  }, {});

  async function handleLink(providerId) {
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const email = `${$currentUser.username}.${providerId}@gmail.com`;
      const payload = {
        provider: providerId,
        email: email,
        name: $currentUser.display_name || $currentUser.username,
        avatar_url: $currentUser.avatar_url,
        provider_id: `${providerId}_${$currentUser.id}`
      };

      await apiRequest('/auth/oauth/link', 'POST', payload, $token);
      
      // Refresh user profile
      const meRes = await apiRequest('/auth/me', 'GET', null, $token);
      loginSuccess(meRes.data, $token);
      successMsg = `Đã liên kết thành công với tài khoản ${providerId.toUpperCase()}!`;
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  async function handleUnlink(providerId) {
    if (!confirm(`Bạn có chắc chắn muốn gỡ liên kết tài khoản ${providerId.toUpperCase()}?`)) return;
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      await apiRequest(`/auth/oauth/unlink/${providerId}`, 'DELETE', null, $token);
      
      // Refresh user profile
      const meRes = await apiRequest('/auth/me', 'GET', null, $token);
      loginSuccess(meRes.data, $token);
      successMsg = `Đã gỡ liên kết tài khoản ${providerId.toUpperCase()} thành công.`;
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
        <ShieldCheck size={22} class="shield-icon" />
        <div>
          <h3>Liên kết mạng xã hội & Danh tính</h3>
          <p class="subtitle">Quản lý các tài khoản bên thứ 3 dùng để đăng nhập</p>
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

    <div class="provider-list">
      {#each allProviders as prov}
        {@const isLinked = !!linkedMap[prov.id]}
        {@const linkedItem = linkedMap[prov.id]}
        <div class="provider-row" class:is-linked={isLinked}>
          <div class="prov-info">
            <div class="prov-avatar-badge" style="border-color: {prov.color}">
              <span class="prov-name-char">{prov.name.charAt(0)}</span>
            </div>
            <div>
              <div class="prov-title-line">
                <span class="prov-title">{prov.name}</span>
                {#if isLinked}
                  <span class="badge-linked">
                    <Check size={12} /> Đã liên kết
                  </span>
                {/if}
              </div>
              <p class="prov-desc">
                {isLinked ? `Email: ${linkedItem.email}` : prov.desc}
              </p>
            </div>
          </div>

          <div class="prov-action">
            {#if isLinked}
              <button
                class="btn-unlink"
                title="Gỡ liên kết"
                disabled={loading}
                on:click={() => handleUnlink(prov.id)}
              >
                <Trash2 size={15} /> Gỡ
              </button>
            {:else}
              <button
                class="btn-link"
                disabled={loading}
                on:click={() => handleLink(prov.id)}
              >
                <Plus size={15} /> Liên kết
              </button>
            {/if}
          </div>
        </div>
      {/each}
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
    max-width: 520px;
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

  :global(.shield-icon) {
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

  .provider-list {
    display: flex;
    flex-direction: column;
    gap: 9px;
    margin-bottom: 18px;
  }

  .provider-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
  }

  .provider-row.is-linked {
    background: color-mix(in srgb, var(--pastel-sage) 20%, var(--paper-card));
    border-color: var(--success-color);
  }

  .prov-info {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .prov-avatar-badge {
    width: 36px;
    height: 36px;
    border-radius: 11px;
    background: var(--paper-card);
    border: 2px solid;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 900;
    color: var(--paper-ink);
    font-size: 14px;
  }

  .prov-title-line {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .prov-title {
    font-size: 14px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .badge-linked {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 800;
    color: var(--paper-ink);
    background: color-mix(in srgb, var(--pastel-sage) 40%, var(--paper-card));
    padding: 2px 8px;
    border-radius: var(--radius-pill);
  }

  .prov-desc {
    font-size: 12px;
    color: var(--paper-muted);
    margin: 3px 0 0;
  }

  .btn-link {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 7px 14px;
    border-radius: 10px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
  }

  .btn-unlink {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 7px 12px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    color: var(--danger-color);
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    border-top: 1.5px solid var(--paper-border);
    padding-top: 14px;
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
