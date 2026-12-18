<script>
  import { onMount } from 'svelte';
  import { apiRequest } from '../services/api';
  import { loginSuccess } from '../stores/auth';
  import { loadConversations } from '../stores/chat';
  import { skyTimeMode, toggleSkyTimeMode } from '../stores/theme';
  import { getNextMascotQuote, createHeartParticles } from '../utils/cozyMotion';
  import MascotCat from './MascotCat.svelte';
  import ThemeSwitcher from './ThemeSwitcher.svelte';
  import { Sun, Moon, Sparkles, Heart, ArrowDown } from 'lucide-svelte';

  let isLogin = true;
  let username = '';
  let email = '';
  let password = '';
  let displayName = '';
  let errorMsg = '';
  let successMsg = '';
  let loading = false;

  // View switch: 'auth' | 'forgot'
  let authView = 'auth';
  let authMethod = 'password'; // 'password' | 'magic_link' | 'phone' | 'sso'
  let forgotEmail = '';
  let forgotOtp = '';
  let forgotNewPassword = '';
  let forgotConfirmPassword = '';
  let forgotStep = 1; // 1: Nhập email, 2: Nhập OTP & đổi pass
  let demoForgotOtp = '';

  // State Magic Link
  let magicEmail = '';
  let demoMagicToken = '';
  let magicSent = false;

  // State Phone OTP
  let phone = '';
  let phoneOtp = '';
  let phoneDisplayName = '';
  let phoneStep = 1; // 1: Nhập SĐT, 2: Nhập OTP
  let demoPhoneOtp = '';

  // State Enterprise SSO
  let ssoEmail = '';
  let ssoStep = 1; // 1: Nhập email công ty, 2: Xác nhận tổ chức & SSO Login
  let ssoInfo = null;

  // Cloudflare Turnstile / Bot Verification
  let botVerified = true;
  let captchaToken = 'cf-turnstile-dummy-pass';

  // Trạng thái Social OAuth Modal
  let activeSocialProvider = null; // 'google', 'facebook', 'github', 'apple', 'discord'
  let socialEmail = '';
  let socialName = '';
  let socialAvatar = '';
  let socialToken = '';

  // Cozy Storybook Landing UI State (Navbar scroll pill + Pettable Mascot Easter Egg)
  let landingScrollEl;
  let isNavScrolled = false;
  let heroMood = 'happy';
  let heroSquishing = false;
  let petCount = 0;
  let mascotQuote = 'Chạm nhẹ để xoa đầu Mochi nhé! Meow~';
  let petHearts = [];
  let petResetTimer = null;

  const stars = [
    { left: '8%', top: '14%', size: 10, delay: '0s' },
    { left: '19%', top: '26%', size: 7, delay: '0.6s' },
    { left: '31%', top: '12%', size: 12, delay: '1.2s' },
    { left: '46%', top: '20%', size: 8, delay: '0.3s' },
    { left: '62%', top: '10%', size: 11, delay: '0.9s' },
    { left: '77%', top: '22%', size: 9, delay: '1.5s' },
    { left: '88%', top: '13%', size: 12, delay: '0.4s' },
    { left: '93%', top: '31%', size: 7, delay: '1.1s' },
    { left: '14%', top: '42%', size: 8, delay: '1.7s' },
    { left: '53%', top: '36%', size: 9, delay: '0.7s' }
  ];

  const fallingFlakes = [
    { left: '6%', delay: '0s', dur: '11s', size: 13 },
    { left: '18%', delay: '2.4s', dur: '13s', size: 11 },
    { left: '32%', delay: '1.1s', dur: '10.5s', size: 14 },
    { left: '47%', delay: '4.2s', dur: '12.5s', size: 12 },
    { left: '64%', delay: '0.8s', dur: '14s', size: 13 },
    { left: '78%', delay: '3.1s', dur: '11.5s', size: 11 },
    { left: '90%', delay: '1.9s', dur: '13.5s', size: 14 }
  ];

  function handleLandingScroll(e) {
    isNavScrolled = (e.currentTarget?.scrollTop || 0) > 28;
  }

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handlePetMascot() {
    petCount += 1;
    heroMood = 'petted';
    heroSquishing = false;
    requestAnimationFrame(() => {
      heroSquishing = true;
    });
    mascotQuote = getNextMascotQuote();
    const batch = createHeartParticles(7);
    petHearts = [...petHearts, ...batch];

    clearTimeout(petResetTimer);
    petResetTimer = setTimeout(() => {
      heroMood = 'happy';
      heroSquishing = false;
    }, 1150);

    setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      petHearts = petHearts.filter((h) => !ids.has(h.id));
    }, 1300);
  }

  // Tài khoản mẫu demo cho từng provider để test nhanh 1-chạm
  const socialPresets = {
    google: [
      { name: 'Alex Google (Dev)', email: 'alex.google@gmail.com', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80' },
      { name: 'Michael Google (Tech)', email: 'michael.g@gmail.com', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80' }
    ],
    facebook: [
      { name: 'Sarah Facebook (Design)', email: 'sarah.meta@facebook.com', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80' },
      { name: 'David Facebook (Marketing)', email: 'david.fb@meta.com', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80' }
    ],
    github: [
      { name: 'Linus Octocat', email: 'octocat.linux@github.com', avatar: 'https://avatars.githubusercontent.com/u/583231?v=4' },
      { name: 'Elena Codecraft', email: 'elena.dev@github.com', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80' }
    ],
    apple: [
      { name: 'Apple VIP User', email: 'steve.apple@icloud.com', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80' }
    ],
    discord: [
      { name: 'Gamer Wumpus', email: 'wumpus.chat@discord.gg', avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100&auto=format&fit=crop&q=80' }
    ]
  };

  async function handleSubmit() {
    errorMsg = '';
    successMsg = '';
    loading = true;
    try {
      if (isLogin) {
        const res = await apiRequest('/auth/login', 'POST', {
          username,
          password,
          captcha_token: captchaToken
        });
        loginSuccess(res.data.user, res.data.token, res.data.refresh_token, res.data.security_alert);
      } else {
        const res = await apiRequest('/auth/register', 'POST', {
          username,
          email,
          password,
          display_name: displayName || username,
          captcha_token: captchaToken
        });
        loginSuccess(res.data.user, res.data.token, res.data.refresh_token, res.data.security_alert);
      }
      loadConversations();
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  function openSocialModal(provider) {
    activeSocialProvider = provider;
    errorMsg = '';
    successMsg = '';
    const presets = socialPresets[provider] || [];
    if (presets.length > 0) {
      socialName = presets[0].name;
      socialEmail = presets[0].email;
      socialAvatar = presets[0].avatar;
    } else {
      socialName = '';
      socialEmail = '';
      socialAvatar = '';
    }
    socialToken = '';
  }

  function selectPreset(preset) {
    socialName = preset.name;
    socialEmail = preset.email;
    socialAvatar = preset.avatar;
  }

  async function handleSocialLogin() {
    if (!socialEmail && !socialToken) {
      errorMsg = 'Vui lòng chọn hoặc nhập Email liên kết';
      return;
    }
    loading = true;
    errorMsg = '';
    try {
      const payload = {
        provider: activeSocialProvider,
        email: socialEmail,
        name: socialName,
        avatar_url: socialAvatar,
        provider_id: `${activeSocialProvider}_${socialEmail.replace(/[@.]/g, '_')}`,
        token: socialToken
      };

      const res = await apiRequest('/auth/oauth', 'POST', payload);
      activeSocialProvider = null;
      loginSuccess(res.data.user, res.data.token, res.data.refresh_token, res.data.security_alert);
      loadConversations();
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  async function handleSendForgotOtp() {
    if (!forgotEmail) {
      errorMsg = 'Vui lòng nhập địa chỉ email của bạn';
      return;
    }
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/forgot-password', 'POST', {
        email: forgotEmail,
        captcha_token: captchaToken
      });
      demoForgotOtp = res.demo_otp || '';
      forgotStep = 2;
      successMsg = res.message || 'Mã OTP đặt lại mật khẩu đã được gửi!';
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  async function handleResetPassword() {
    if (!forgotOtp) {
      errorMsg = 'Vui lòng nhập mã OTP 6 chữ số';
      return;
    }
    if (!forgotNewPassword || forgotNewPassword.length < 6) {
      errorMsg = 'Mật khẩu mới phải có tối thiểu 6 ký tự';
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      errorMsg = 'Mật khẩu xác nhận không khớp!';
      return;
    }

    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/reset-password', 'POST', {
        email: forgotEmail,
        otp: forgotOtp,
        new_password: forgotNewPassword
      });
      authView = 'auth';
      isLogin = true;
      successMsg = res.message || 'Đặt lại mật khẩu thành công! Hãy đăng nhập ngay.';
      forgotStep = 1;
      forgotOtp = '';
      forgotNewPassword = '';
      forgotConfirmPassword = '';
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  // --- Magic Link Logic ---
  async function handleSendMagicLink() {
    if (!magicEmail) {
      errorMsg = 'Vui lòng nhập địa chỉ email nhận Magic Link';
      return;
    }
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/magic-link/send', 'POST', {
        email: magicEmail,
        captcha_token: captchaToken
      });
      demoMagicToken = res.demo_token || '';
      magicSent = true;
      successMsg = res.message || 'Đường dẫn đăng nhập đã được gửi tới email của bạn!';
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  async function handleVerifyMagicLink(tokenVal) {
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/magic-link/verify', 'POST', { token: tokenVal });
      loginSuccess(res.data.user, res.data.token, res.data.refresh_token, res.data.security_alert);
      loadConversations();
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  // --- Phone OTP Logic ---
  async function handleSendPhoneOtp() {
    if (!phone || phone.length < 9) {
      errorMsg = 'Vui lòng nhập số điện thoại hợp lệ (9 - 15 số)';
      return;
    }
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/phone/send-otp', 'POST', {
        phone,
        captcha_token: captchaToken
      });
      demoPhoneOtp = res.demo_otp || '';
      phoneStep = 2;
      successMsg = res.message || 'Mã OTP đã được gửi tới số điện thoại!';
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  async function handleVerifyPhoneOtp() {
    if (!phoneOtp || phoneOtp.length !== 6) {
      errorMsg = 'Vui lòng nhập đầy đủ mã OTP 6 chữ số';
      return;
    }
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/phone/verify', 'POST', {
        phone,
        otp: phoneOtp,
        display_name: phoneDisplayName
      });
      loginSuccess(res.data.user, res.data.token, res.data.refresh_token, res.data.security_alert);
      loadConversations();
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  // --- Enterprise SSO Logic ---
  const ssoPresets = [
    { email: 'admin@fpt.vn', org: 'Tập đoàn FPT', provider: 'Okta / SAML 2.0' },
    { email: 'techlead@viettel.com.vn', org: 'Tập đoàn Viettel', provider: 'Azure AD / SAML 2.0' },
    { email: 'developer@vng.com.vn', org: 'VNG Corporation', provider: 'Google Workspace OIDC' },
    { email: 'alex@acme.com', org: 'Acme Global Enterprise', provider: 'Okta Enterprise SSO' }
  ];

  async function handleSSOInitiate() {
    if (!ssoEmail || !ssoEmail.includes('@')) {
      errorMsg = 'Vui lòng nhập địa chỉ email doanh nghiệp hợp lệ (ví dụ: name@company.com)';
      return;
    }
    loading = true;
    errorMsg = '';
    successMsg = '';
    try {
      const res = await apiRequest('/auth/sso/initiate', 'POST', { work_email: ssoEmail });
      ssoInfo = res.data;
      ssoStep = 2;
      successMsg = `Đã xác thực nhà cung cấp danh tính IdP cho: ${res.data.organization}`;
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  async function handleSSOCallback() {
    loading = true;
    errorMsg = '';
    try {
      const res = await apiRequest('/auth/sso/callback', 'POST', {
        work_email: ssoEmail,
        sso_token: 'saml_assertion_valid_token_verified',
        provider: ssoInfo?.sso_type || 'saml'
      });
      loginSuccess(res.data.user, res.data.token, res.data.refresh_token, res.data.security_alert);
      loadConversations();
    } catch (err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  onMount(async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const magicToken = urlParams.get('magic_token');
    if (magicToken) {
      await handleVerifyMagicLink(magicToken);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  });
</script>

<div
  class="storybook-landing"
  class:night-sky={$skyTimeMode === 'night'}
  bind:this={landingScrollEl}
  on:scroll={handleLandingScroll}
>
  <!-- Interactive Day/Night Sky Backdrop -->
  <div class="sky-backdrop" aria-hidden="true">
    {#if $skyTimeMode === 'day'}
      <!-- Warm Sun -->
      <div class="sky-sun"></div>
    {:else}
      <!-- Cozy Crescent Moon & Twinkling Stars -->
      <div class="sky-moon"></div>
      {#each stars as st}
        <span
          class="sky-star"
          style="left: {st.left}; top: {st.top}; width: {st.size}px; height: {st.size}px; animation-delay: {st.delay};"
        >✦</span>
      {/each}
    {/if}

    <!-- Drifting Fluffy SVG Clouds -->
    <svg class="drift-cloud cloud-1" viewBox="0 0 180 72" fill="none">
      <path
        d="M32 60 H148 C162 60 170 50 170 39 C170 29 161 21 150 21 C146 10 134 4 120 5 C109 6 101 11 96 18 C90 12 80 9 70 11 C56 14 48 24 47 35 C34 35 24 42 24 51 C24 56 27 60 32 60 Z"
        fill="currentColor"
      />
    </svg>
    <svg class="drift-cloud cloud-2" viewBox="0 0 180 72" fill="none">
      <path
        d="M32 60 H148 C162 60 170 50 170 39 C170 29 161 21 150 21 C146 10 134 4 120 5 C109 6 101 11 96 18 C90 12 80 9 70 11 C56 14 48 24 47 35 C34 35 24 42 24 51 C24 56 27 60 32 60 Z"
        fill="currentColor"
      />
    </svg>
    <svg class="drift-cloud cloud-3" viewBox="0 0 180 72" fill="none">
      <path
        d="M32 60 H148 C162 60 170 50 170 39 C170 29 161 21 150 21 C146 10 134 4 120 5 C109 6 101 11 96 18 C90 12 80 9 70 11 C56 14 48 24 47 35 C34 35 24 42 24 51 C24 56 27 60 32 60 Z"
        fill="currentColor"
      />
    </svg>

    <!-- Falling Petals (Day) / Snowflakes (Night) -->
    {#each fallingFlakes as f}
      <span
        class="sky-flake"
        style="left: {f.left}; animation-delay: {f.delay}; animation-duration: {f.dur}; font-size: {f.size}px;"
      >
        {$skyTimeMode === 'day' ? '🌸' : '❄️'}
      </span>
    {/each}
  </div>

  <!-- Floating Navbar: Transparent at top -> Floating Creamy White Pill on scroll! -->
  <header class="floating-nav-wrap" class:scrolled={isNavScrolled}>
    <nav class="floating-nav">
      <a href="#hero-top" class="nav-brand" on:click|preventDefault={() => scrollToSection('hero-top')}>
        <MascotCat pose="logo" size={38} />
        <div class="brand-wordmark">
          <span class="brand-name">MochiChat.</span>
          <span class="brand-tag">Realtime Paper</span>
        </div>
      </a>

      <div class="nav-links">
        <button type="button" class="nav-link-btn" on:click={() => scrollToSection('features-bento')}>
          Tính năng
        </button>
        <button type="button" class="nav-link-btn" on:click={() => scrollToSection('auth-panel')}>
          Đăng nhập
        </button>
      </div>

      <div class="nav-controls">
        <button
          type="button"
          class="sky-toggle-pill stamp-btn stamp-btn-paper"
          on:click={toggleSkyTimeMode}
          title="Đổi bầu trời Ngày / Đêm"
        >
          {#if $skyTimeMode === 'day'}
            <Sun size={15} />
            <span class="sky-toggle-label">Ban ngày</span>
          {:else}
            <Moon size={15} />
            <span class="sky-toggle-label">Đêm sao</span>
          {/if}
        </button>
        <ThemeSwitcher compact={true} />
      </div>
    </nav>
  </header>

  <!-- Hero Split Section -->
  <section id="hero-top" class="hero-stage">
    <!-- Left Column: Storybook Intro & Giant Pettable Mascot -->
    <div class="hero-story-col">
      <div class="story-eyebrow cozy-pill">
        <Sparkles size={14} />
        <span>Không gian trò chuyện thời gian thực ấm áp</span>
      </div>

      <h1 class="hero-headline">
        Góc chat nhỏ.<br />
        <span class="headline-honey">Gần nhau hơn.</span>
      </h1>

      <p class="hero-lead">
        Nhắn tin tức thì, gọi thoại & video P2P mượt mà, tạo bình chọn nhóm và lưu giữ ghi chú cá nhân trong một cuốn sổ giấy kem thật êm dịu.
      </p>

      <!-- Giant Pettable Mochi Mascot Stage -->
      <div class="pettable-stage">
        <div class="speech-bubble" role="status" aria-live="polite">
          <span>{mascotQuote}</span>
          {#if petCount > 0}
            <span class="pet-counter"><Heart size={12} fill="currentColor" /> {petCount}</span>
          {/if}
        </div>

        <div class="mascot-interactive-zone">
          <div class="heart-burst-layer" aria-hidden="true">
            {#each petHearts as h (h.id)}
              <span
                class="burst-heart"
                style="left: {h.left}%; top: {h.top}%; --dx: {h.dx}; --dx2: {h.dx2}; animation-delay: {h.delay};"
              >
                {h.symbol}
              </span>
            {/each}
          </div>

          <button
            type="button"
            class="giant-mascot-btn"
            class:squish={heroSquishing}
            on:click={handlePetMascot}
            aria-label="Xoa đầu linh vật mèo xám Mochi"
            title="Bấm để xoa đầu bé Mochi!"
          >
            <MascotCat pose="hero" mood={heroMood} size={172} />
          </button>

          <div class="pet-caption">
            <span>👆 Bấm để xoa đầu bé Mochi • Nhún squish & thả tim!</span>
          </div>
        </div>
      </div>

      <div class="hero-scroll-hint">
        <button type="button" class="stamp-btn stamp-btn-paper explore-btn" on:click={() => scrollToSection('features-bento')}>
          <span>Khám phá tính năng</span>
          <ArrowDown size={15} />
        </button>
      </div>
    </div>

    <!-- Right Column: Storybook Paper Auth Card -->
    <div id="auth-panel" class="hero-auth-col">
      <div class="auth-card-wrapper">
        <div class="card-peeking-cat" aria-hidden="true">
          <MascotCat pose="peek" mood={loading ? 'excited' : 'happy'} size={102} />
        </div>

        <div class="auth-card paper-card">
          <div class="brand">
            <h2>{authView === 'forgot' ? 'Khôi phục mật khẩu.' : (isLogin ? 'Đăng nhập.' : 'Tạo tài khoản.')}</h2>
            <p class="subtitle">Trải nghiệm nhắn tin thời gian thực cực mượt</p>
          </div>

          {#if errorMsg}
            <div class="error-badge">{errorMsg}</div>
          {/if}
          {#if successMsg}
            <div class="success-badge">{successMsg}</div>
          {/if}

          {#if authView === 'auth'}
            <!-- Social Sign-in Buttons -->
            <div class="social-auth-section">
              <div class="social-btn-grid">
                <button
                  type="button"
                  class="social-btn btn-google"
                  title="Đăng nhập bằng tài khoản Google"
                  on:click={() => openSocialModal('google')}
                >
                  <svg class="social-icon" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"/>
                    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"/>
                    <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.8s.2-2.1.4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"/>
                    <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"/>
                  </svg>
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  class="social-btn btn-facebook"
                  title="Đăng nhập bằng Facebook"
                  on:click={() => openSocialModal('facebook')}
                >
                  <svg class="social-icon" viewBox="0 0 24 24" fill="#1877F2">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  <span>Facebook</span>
                </button>

                <button
                  type="button"
                  class="social-btn btn-github"
                  title="Đăng nhập bằng GitHub"
                  on:click={() => openSocialModal('github')}
                >
                  <svg class="social-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                  </svg>
                  <span>GitHub</span>
                </button>
              </div>

              <div class="social-mini-row">
                <button
                  type="button"
                  class="social-mini-btn"
                  title="Đăng nhập bằng Apple ID"
                  on:click={() => openSocialModal('apple')}
                >
                  <svg class="mini-icon" viewBox="0 0 170 170" fill="currentColor">
                    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.6-7.85-11.75-14.42-6.53-10.43-11.59-21.75-15.18-33.95-3.59-12.2-5.39-23.71-5.39-34.54 0-15.88 4.14-28.77 12.42-38.67 8.28-9.9 18.23-14.93 29.86-15.08 4.58 0 9.87 1.25 15.86 3.75 6 2.5 10.15 3.79 12.44 3.86 1.74 0 6.07-1.39 12.99-4.17 6.92-2.78 12.78-4.04 17.58-3.79 13.29.87 23.83 5.43 31.62 13.68-11.55 6.97-17.21 16.7-16.98 29.21.23 9.79 4.04 17.9 11.44 24.32 7.4 6.42 16.32 10.01 26.76 10.77-2.39 7.4-5.31 15.02-8.77 22.86zM119.22 31.84c0-7.39 2.67-14.34 8.01-20.85 5.34-6.51 12.02-10.66 20.04-12.45.22 1.09.33 2.18.33 3.27 0 7.18-2.73 14.19-8.19 21.03-5.46 6.84-12.27 10.98-20.44 12.42-.11-1.09-.17-2.18-.17-3.42z"/>
                  </svg>
                  <span>Apple</span>
                </button>
                <button
                  type="button"
                  class="social-mini-btn"
                  title="Đăng nhập bằng Discord"
                  on:click={() => openSocialModal('discord')}
                >
                  <svg class="mini-icon" viewBox="0 0 24 24" fill="#5865F2">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                  </svg>
                  <span>Discord</span>
                </button>
              </div>
            </div>

            <!-- Thanh chọn phương thức đăng nhập -->
            <div class="method-selector">
              <button
                type="button"
                class="method-tab"
                class:active={authMethod === 'password'}
                on:click={() => { authMethod = 'password'; errorMsg = ''; successMsg = ''; }}
              >
                <span>🔑 Tài khoản</span>
              </button>
              <button
                type="button"
                class="method-tab"
                class:active={authMethod === 'magic_link'}
                on:click={() => { authMethod = 'magic_link'; errorMsg = ''; successMsg = ''; }}
              >
                <span>🪄 Magic Link</span>
              </button>
              <button
                type="button"
                class="method-tab"
                class:active={authMethod === 'phone'}
                on:click={() => { authMethod = 'phone'; errorMsg = ''; successMsg = ''; }}
              >
                <span>📱 Số ĐT</span>
              </button>
              <button
                type="button"
                class="method-tab"
                class:active={authMethod === 'sso'}
                on:click={() => { authMethod = 'sso'; errorMsg = ''; successMsg = ''; }}
              >
                <span>🏢 Doanh nghiệp</span>
              </button>
            </div>

            {#if authMethod === 'password'}
              <form on:submit|preventDefault={handleSubmit}>
                <div class="input-group">
                  <label for="auth-username">Tên đăng nhập</label>
                  <input id="auth-username" type="text" bind:value={username} placeholder="vd: alex99" required />
                </div>

                {#if !isLogin}
                  <div class="input-group">
                    <label for="auth-email">Email</label>
                    <input id="auth-email" type="email" bind:value={email} placeholder="alex@gmail.com" required />
                  </div>
                  <div class="input-group">
                    <label for="auth-display-name">Tên hiển thị</label>
                    <input id="auth-display-name" type="text" bind:value={displayName} placeholder="Alex Nguyen" />
                  </div>
                {/if}

                <div class="input-group">
                  <div class="label-row">
                    <label for="auth-password">Mật khẩu</label>
                    {#if isLogin}
                      <button
                        type="button"
                        class="forgot-link"
                        on:click={() => { authView = 'forgot'; errorMsg = ''; successMsg = ''; }}
                      >
                        Quên mật khẩu?
                      </button>
                    {/if}
                  </div>
                  <input id="auth-password" type="password" bind:value={password} placeholder="••••••••" required />
                </div>

                <!-- Turnstile / Bot Protection Badge -->
                <div class="turnstile-badge">
                  <div class="turnstile-left">
                    <input type="checkbox" id="turnstile-chk" checked={botVerified} on:change={(e) => (botVerified = e.target.checked)} />
                    <label for="turnstile-chk" class="turnstile-label">
                      <span class="chk-check">✓</span>
                      <span>Xác minh tôi không phải là người máy</span>
                    </label>
                  </div>
                  <div class="turnstile-right">
                    <span class="cf-logo">Cloudflare</span>
                    <span class="cf-sub">Turnstile & Rate Limit</span>
                  </div>
                </div>

                <button type="submit" class="btn-primary stamp-btn" disabled={loading || !botVerified}>
                  {loading ? 'Đang xử lý...' : (isLogin ? 'Đăng Nhập Ngay' : 'Tạo Tài Khoản')}
                </button>
              </form>

              <div class="switch-mode">
                <span>{isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}</span>
                <button type="button" on:click={() => { isLogin = !isLogin; errorMsg = ''; successMsg = ''; }}>
                  {isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}
                </button>
              </div>
            {:else if authMethod === 'magic_link'}
              <div class="magic-link-section">
                <p class="magic-desc">
                  Đăng nhập không cần mật khẩu. Nhập email của bạn, chúng tôi sẽ gửi một liên kết ma thuật để đăng nhập tức thì chỉ với 1 cú click!
                </p>
                {#if demoMagicToken}
                  <div class="demo-otp-box">
                    <span>🪄 Link ma thuật đã sẵn sàng!</span>
                    <button
                      type="button"
                      class="btn-copy-otp"
                      on:click={() => handleVerifyMagicLink(demoMagicToken)}
                    >
                      Click Đăng nhập ngay
                    </button>
                  </div>
                {/if}
                <form on:submit|preventDefault={handleSendMagicLink}>
                  <div class="input-group">
                    <label for="magic-email">Địa chỉ Email</label>
                    <input
                      id="magic-email"
                      type="email"
                      bind:value={magicEmail}
                      placeholder="vd: alex@gmail.com"
                      required
                    />
                  </div>
                  <button type="submit" class="btn-primary stamp-btn" disabled={loading}>
                    {loading ? 'Đang gửi...' : 'Gửi Magic Link Đăng Nhập'}
                  </button>
                </form>
              </div>
            {:else if authMethod === 'phone'}
              <div class="phone-auth-section">
                <p class="magic-desc">
                  Xác thực bằng số điện thoại. Mã OTP sẽ được gửi qua SMS / Zalo ZNS để đăng nhập nhanh không cần mật khẩu.
                </p>
                {#if demoPhoneOtp}
                  <div class="demo-otp-box">
                    <span>📱 Mã OTP SMS: <strong>{demoPhoneOtp}</strong></span>
                    <button
                      type="button"
                      class="btn-copy-otp"
                      on:click={() => { phoneOtp = demoPhoneOtp; }}
                    >
                      Tự điền
                    </button>
                  </div>
                {/if}
                {#if phoneStep === 1}
                  <form on:submit|preventDefault={handleSendPhoneOtp}>
                    <div class="input-group">
                      <label for="phone-input">Số điện thoại</label>
                      <input
                        id="phone-input"
                        type="tel"
                        bind:value={phone}
                        placeholder="vd: 0987654321"
                        required
                      />
                    </div>
                    <button type="submit" class="btn-primary stamp-btn" disabled={loading}>
                      {loading ? 'Đang gửi mã...' : 'Nhận mã OTP qua SMS'}
                    </button>
                  </form>
                {:else}
                  <form on:submit|preventDefault={handleVerifyPhoneOtp}>
                    <div class="input-group">
                      <label for="phone-otp-input">Mã OTP (6 số gửi tới {phone})</label>
                      <input
                        id="phone-otp-input"
                        type="text"
                        maxlength="6"
                        bind:value={phoneOtp}
                        placeholder="123456"
                        required
                        class="otp-code-input"
                      />
                    </div>
                    <div class="input-group">
                      <label for="phone-name-input">Tên hiển thị (nếu là tài khoản mới)</label>
                      <input
                        id="phone-name-input"
                        type="text"
                        bind:value={phoneDisplayName}
                        placeholder="Alex Phone"
                      />
                    </div>
                    <button type="submit" class="btn-primary stamp-btn" disabled={loading || phoneOtp.length !== 6}>
                      {loading ? 'Đang xác thực...' : 'Xác nhận & Đăng nhập'}
                    </button>
                    <button
                      type="button"
                      class="btn-resend"
                      disabled={loading}
                      on:click={handleSendPhoneOtp}
                    >
                      Gửi lại mã OTP
                    </button>
                  </form>
                {/if}
              </div>
            {:else if authMethod === 'sso'}
              <div class="sso-auth-section">
                <p class="magic-desc">
                  Đăng nhập một lần cho tổ chức/doanh nghiệp qua <strong>SAML 2.0 / OIDC / Okta / Azure AD</strong>.
                </p>

                <div class="sso-presets-box">
                  <span class="sso-presets-title">Chọn nhanh tổ chức mẫu demo:</span>
                  <div class="sso-presets-list">
                    {#each ssoPresets as p}
                      <button
                        type="button"
                        class="sso-preset-chip"
                        on:click={() => { ssoEmail = p.email; handleSSOInitiate(); }}
                      >
                        <span class="chip-org">{p.org}</span>
                        <span class="chip-mail">{p.email}</span>
                      </button>
                    {/each}
                  </div>
                </div>

                {#if ssoStep === 1}
                  <form on:submit|preventDefault={handleSSOInitiate}>
                    <div class="input-group">
                      <label for="sso-email">Email Doanh nghiệp / Tổ chức</label>
                      <input
                        id="sso-email"
                        type="email"
                        bind:value={ssoEmail}
                        placeholder="name@company.com"
                        required
                      />
                    </div>
                    <button type="submit" class="btn-primary stamp-btn" disabled={loading}>
                      {loading ? 'Đang kiểm tra...' : 'Xác thực Tổ chức (Identity Provider)'}
                    </button>
                  </form>
                {:else}
                  <div class="sso-verified-box">
                    <div class="sso-idp-header">
                      <span class="sso-icon">🏢</span>
                      <div>
                        <h4>{ssoInfo?.organization || 'Tổ chức Doanh nghiệp'}</h4>
                        <p class="sso-idp-sub">Giao thức: {ssoInfo?.sso_type || 'SAML 2.0 / OIDC'} • Tên miền: @{ssoInfo?.domain}</p>
                      </div>
                    </div>
                    <div class="sso-user-target">
                      <span>Tài khoản xác thực: <strong>{ssoEmail}</strong></span>
                    </div>
                    <button
                      type="button"
                      class="btn-primary stamp-btn"
                      disabled={loading}
                      on:click={handleSSOCallback}
                    >
                      {loading ? 'Đang kết nối IdP...' : 'Đăng nhập ngay qua SSO Doanh nghiệp'}
                    </button>
                    <button
                      type="button"
                      class="btn-resend"
                      on:click={() => { ssoStep = 1; ssoInfo = null; }}
                    >
                      Nhập email tổ chức khác
                    </button>
                  </div>
                {/if}
              </div>
            {/if}
          {:else}
            <!-- MÀN HÌNH QUÊN MẬT KHẨU -->
            <div class="forgot-container">
              <div class="forgot-header-info">
                <p class="subtitle">
                  {forgotStep === 1
                    ? 'Nhập địa chỉ email đăng ký để nhận mã OTP xác minh'
                    : `Nhập mã OTP gửi tới ${forgotEmail} và thiết lập mật khẩu mới`}
                </p>
              </div>

              {#if demoForgotOtp}
                <div class="demo-otp-box">
                  <span>✨ Mã OTP mô phỏng: <strong>{demoForgotOtp}</strong></span>
                  <button type="button" class="btn-copy-otp" on:click={() => { forgotOtp = demoForgotOtp; }}>
                    Tự điền
                  </button>
                </div>
              {/if}

              {#if forgotStep === 1}
                <form on:submit|preventDefault={handleSendForgotOtp}>
                  <div class="input-group">
                    <label for="forgot-email">Địa chỉ Email</label>
                    <input
                      id="forgot-email"
                      type="email"
                      bind:value={forgotEmail}
                      placeholder="vd: alex@gmail.com"
                      required
                    />
                  </div>
                  <button type="submit" class="btn-primary stamp-btn" disabled={loading}>
                    {loading ? 'Đang gửi mã...' : 'Gửi mã OTP qua Email'}
                  </button>
                </form>
              {:else}
                <form on:submit|preventDefault={handleResetPassword}>
                  <div class="input-group">
                    <label for="forgot-otp">Mã OTP (6 chữ số)</label>
                    <input
                      id="forgot-otp"
                      type="text"
                      maxlength="6"
                      bind:value={forgotOtp}
                      placeholder="123456"
                      required
                      class="otp-code-input"
                    />
                  </div>
                  <div class="input-group">
                    <label for="forgot-new-pw">Mật khẩu mới (tối thiểu 6 ký tự)</label>
                    <input
                      id="forgot-new-pw"
                      type="password"
                      bind:value={forgotNewPassword}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div class="input-group">
                    <label for="forgot-confirm-pw">Xác nhận mật khẩu mới</label>
                    <input
                      id="forgot-confirm-pw"
                      type="password"
                      bind:value={forgotConfirmPassword}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <button type="submit" class="btn-primary stamp-btn" disabled={loading}>
                    {loading ? 'Đang cập nhật...' : 'Xác nhận Đặt lại Mật khẩu'}
                  </button>
                  <button
                    type="button"
                    class="btn-resend"
                    disabled={loading}
                    on:click={handleSendForgotOtp}
                  >
                    Gửi lại mã OTP
                  </button>
                </form>
              {/if}

              <div class="back-to-login">
                <button type="button" on:click={() => { authView = 'auth'; errorMsg = ''; successMsg = ''; forgotStep = 1; }}>
                  ← Quay lại màn hình Đăng nhập
                </button>
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </section>

  <!-- Feature Bento Showcase (triggers transparent -> pill navbar when scrolled!) -->
  <section id="features-bento" class="features-section">
    <div class="section-head">
      <span class="cozy-pill section-badge">✨ Có gì thú vị?</span>
      <h2>Mọi cuộc trò chuyện đều ấm áp.</h2>
      <p>Thiết kế như trang sổ giấy thủ công với đầy đủ sức mạnh thời gian thực từ Go, Redis & WebRTC.</p>
    </div>

    <div class="feature-bento-grid">
      <article class="bento-card bento-vibrant-sage feature-tile" style="--bento-tint: var(--pastel-sage); --stagger: 0;">
        <div class="tile-mascot">
          <MascotCat pose="envelope" size={86} />
        </div>
        <h3>Tin nhắn tức thì.</h3>
        <p>Gửi văn bản Markdown, ảnh dán Ctrl+V, voice note, trả lời trích dẫn, luồng thảo luận và thả biểu cảm cực vui.</p>
      </article>

      <article class="bento-card bento-vibrant-honey feature-tile" style="--bento-tint: var(--pastel-honey); --stagger: 1;">
        <div class="tile-mascot">
          <MascotCat pose="headset" size={86} />
        </div>
        <h3>Gọi thoại & Video.</h3>
        <p>Kết nối P2P WebRTC trực tiếp sắc nét, hỗ trợ chia sẻ màn hình, tắt/mở micro & camera tức thì.</p>
      </article>

      <article class="bento-card bento-vibrant-lavender feature-tile" style="--bento-tint: var(--pastel-lavender); --stagger: 2;">
        <div class="tile-mascot">
          <MascotCat pose="grad" size={86} />
        </div>
        <h3>Cộng đồng & Kênh.</h3>
        <p>Tổ chức danh mục kênh, bình chọn khảo sát, lịch hẹn sự kiện RSVP, phân quyền Admin/Mod và thống kê nhóm.</p>
      </article>

      <article class="bento-card bento-vibrant-peach feature-tile" style="--bento-tint: var(--pastel-peach); --stagger: 3;">
        <div class="tile-mascot">
          <MascotCat pose="pencil" size={86} />
        </div>
        <h3>Sổ tay & Nhắc việc.</h3>
        <p>Tự động lưu bản nháp đa thiết bị, hẹn giờ gửi tin nhắn, nhắc việc thông minh và Hộp thư lưu trữ cá nhân.</p>
      </article>
    </div>

    <footer class="landing-footer">
      <MascotCat pose="logo" size={32} />
      <span>MochiChat. — Cozy Storybook Paper & Kawaii Tactile Bento</span>
    </footer>
  </section>
</div>

<!-- Modal Giả lập / Xác thực OAuth mạng xã hội -->
{#if activeSocialProvider}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="modal-overlay" on:click={() => (activeSocialProvider = null)}>
    <div class="social-modal paper-card" on:click={(e) => e.stopPropagation()}>
      <div class="social-modal-header">
        <div class="provider-badge {activeSocialProvider}">
          <span class="provider-title">Kết nối {activeSocialProvider.toUpperCase()} OAuth</span>
        </div>
        <button type="button" class="close-x cozy-icon-btn" on:click={() => (activeSocialProvider = null)}>✕</button>
      </div>

      <p class="social-hint">
        Hệ thống hỗ trợ xác thực tài khoản 1-chạm. Bạn có thể chọn tài khoản mẫu bên dưới hoặc nhập thông tin cá nhân để đăng nhập ngay:
      </p>

      <div class="presets-section">
        <span class="section-tag">Tài khoản đề xuất nhanh:</span>
        <div class="presets-grid">
          {#each (socialPresets[activeSocialProvider] || []) as preset}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <div
              class="preset-item"
              class:selected={socialEmail === preset.email}
              role="button"
              tabindex="0"
              on:click={() => selectPreset(preset)}
            >
              <img src={preset.avatar} alt="avatar" class="preset-avatar" />
              <div class="preset-info">
                <span class="p-name">{preset.name}</span>
                <span class="p-email">{preset.email}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <div class="custom-oauth-form">
        <div class="input-group">
          <label for="social-email">Email tài khoản</label>
          <input id="social-email" type="email" bind:value={socialEmail} placeholder="name@domain.com" />
        </div>
        <div class="input-group">
          <label for="social-name">Họ và tên hiển thị</label>
          <input id="social-name" type="text" bind:value={socialName} placeholder="Nguyễn Văn A" />
        </div>
        <div class="input-group">
          <label for="social-avatar">Link Avatar (tùy chọn)</label>
          <input id="social-avatar" type="url" bind:value={socialAvatar} placeholder="https://..." />
        </div>
      </div>

      <div class="social-actions">
        <button type="button" class="btn-cancel stamp-btn stamp-btn-paper" on:click={() => (activeSocialProvider = null)}>
          Hủy bỏ
        </button>
        <button
          type="button"
          class="btn-confirm-oauth stamp-btn {activeSocialProvider}"
          disabled={loading || !socialEmail}
          on:click={handleSocialLogin}
        >
          {loading ? 'Đang xác thực...' : `Tiếp tục với ${activeSocialProvider.toUpperCase()}`}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .storybook-landing {
    position: fixed;
    inset: 0;
    overflow-y: auto;
    overflow-x: hidden;
    z-index: 900;
    background: linear-gradient(
      180deg,
      color-mix(in srgb, #bfe2f7 52%, var(--paper-bg)) 0%,
      color-mix(in srgb, #fde8c8 45%, var(--paper-bg)) 34%,
      var(--paper-bg) 68%
    );
    color: var(--paper-ink);
    transition: background 500ms ease;
  }

  .storybook-landing.night-sky {
    background: linear-gradient(
      180deg,
      #24244b 0%,
      #342f61 30%,
      color-mix(in srgb, #443b73 35%, var(--paper-bg)) 58%,
      var(--paper-bg) 82%
    );
  }

  :global([data-theme='dark']) .storybook-landing:not(.night-sky) {
    background: linear-gradient(
      180deg,
      #26333a 0%,
      #2c2d23 36%,
      var(--paper-bg) 70%
    );
  }

  :global([data-theme='dark']) .storybook-landing .drift-cloud {
    color: rgba(246, 241, 227, 0.14);
  }

  :global([data-theme='dark']) .headline-honey {
    color: var(--honey-light);
    background: linear-gradient(transparent 64%, rgba(239, 165, 58, 0.25) 64%);
  }

  /* Sky Animated Elements */
  .sky-backdrop {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 0;
  }

  .sky-sun {
    position: absolute;
    top: 72px;
    right: 11%;
    width: 82px;
    height: 82px;
    border-radius: 50%;
    background: radial-gradient(circle, #fff3b8 0%, #f4ca5c 62%, #efa53a 100%);
    border: 3px solid #d48920;
    box-shadow: 0 0 0 14px rgba(244, 202, 92, 0.24), 0 0 0 28px rgba(244, 202, 92, 0.12);
    animation: cozyFloat 5s ease-in-out infinite;
  }

  .sky-moon {
    position: absolute;
    top: 76px;
    right: 12%;
    width: 68px;
    height: 68px;
    border-radius: 50%;
    background: #fef1b8;
    box-shadow: inset -18px -6px 0 0 #342f61, 0 0 24px rgba(254, 241, 184, 0.45);
    animation: cozyFloat 6s ease-in-out infinite;
  }

  .sky-star {
    position: absolute;
    color: #fff2b2;
    font-size: 12px;
    animation: twinkle 2.8s ease-in-out infinite;
  }

  .drift-cloud {
    position: absolute;
    color: rgba(255, 254, 250, 0.85);
    will-change: transform;
  }

  .night-sky .drift-cloud {
    color: rgba(203, 198, 245, 0.18);
  }

  .cloud-1 {
    top: 105px;
    left: -180px;
    width: 165px;
    animation: cloudDrift 38s linear infinite;
  }

  .cloud-2 {
    top: 215px;
    left: -180px;
    width: 125px;
    opacity: 0.75;
    animation: cloudDrift 52s linear infinite;
    animation-delay: -18s;
  }

  .cloud-3 {
    top: 72px;
    left: -180px;
    width: 145px;
    opacity: 0.65;
    animation: cloudDrift 46s linear infinite;
    animation-delay: -32s;
  }

  .sky-flake {
    position: absolute;
    top: -30px;
    opacity: 0.85;
    animation: petalFall 12s linear infinite;
  }

  /* Floating Navbar: Transparent -> Creamy White Pill on Scroll */
  .floating-nav-wrap {
    position: sticky;
    top: 0;
    z-index: 40;
    padding: 16px 24px 8px;
    display: flex;
    justify-content: center;
    transition: padding 320ms var(--ease-expo-out);
  }

  .floating-nav {
    width: 100%;
    max-width: 1180px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 10px 18px;
    border-radius: var(--radius-pill);
    background: transparent;
    border: 1.5px solid transparent;
    box-shadow: none;
    transition:
      background-color 320ms var(--ease-expo-out),
      border-color 320ms var(--ease-expo-out),
      box-shadow 320ms var(--ease-expo-out),
      max-width 320ms var(--ease-expo-out),
      padding 320ms var(--ease-expo-out);
  }

  .floating-nav-wrap.scrolled .floating-nav {
    max-width: 1020px;
    background: var(--paper-card);
    border-color: var(--paper-border-strong);
    box-shadow: 0 4px 0 var(--stamp-shadow);
    padding: 8px 16px;
  }

  .nav-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: var(--paper-ink);
  }

  .night-sky .floating-nav-wrap:not(.scrolled) .nav-brand,
  .night-sky .floating-nav-wrap:not(.scrolled) .nav-link-btn {
    color: #fffaf0;
  }

  .brand-wordmark {
    display: flex;
    flex-direction: column;
    line-height: 1.05;
  }

  .brand-name {
    font-size: 19px;
    font-weight: 900;
    letter-spacing: -0.02em;
  }

  .brand-tag {
    font-size: 10.5px;
    font-weight: 700;
    opacity: 0.72;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .nav-link-btn {
    background: transparent;
    border: 1.5px solid transparent;
    color: var(--paper-ink);
    font-size: 13.5px;
    font-weight: 800;
    padding: 6px 14px;
    border-radius: var(--radius-pill);
    cursor: pointer;
    transition: background-color 150ms ease, transform var(--dur-fast) var(--ease-spring);
  }

  .nav-link-btn:hover {
    background: color-mix(in srgb, var(--honey-light) 30%, transparent);
    transform: translateY(-1px);
  }

  .nav-controls {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .sky-toggle-pill {
    padding: 6px 12px;
    font-size: 12px;
    border-radius: var(--radius-pill);
  }

  /* Hero Grid */
  .hero-stage {
    position: relative;
    z-index: 5;
    max-width: 1160px;
    margin: 0 auto;
    padding: 18px 24px 48px;
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(350px, 460px);
    gap: 40px;
    align-items: center;
  }

  .hero-story-col {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    animation: cozyPopIn 480ms var(--ease-spring);
  }

  .story-eyebrow {
    background: color-mix(in srgb, var(--honey-light) 34%, var(--paper-card));
    border-color: color-mix(in srgb, var(--honey) 55%, var(--paper-border));
    color: var(--paper-ink);
  }

  .hero-headline {
    font-size: clamp(34px, 4.6vw, 54px);
    line-height: 1.08;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .night-sky .hero-headline {
    color: #fffaf0;
  }

  .headline-honey {
    color: var(--nav-bg);
    background: linear-gradient(transparent 62%, color-mix(in srgb, var(--honey-light) 72%, transparent) 62%);
    padding: 0 6px 2px;
    border-radius: 6px;
  }

  .night-sky .headline-honey {
    color: #f4ca5c;
    background: linear-gradient(transparent 64%, rgba(239, 165, 58, 0.28) 64%);
  }

  .hero-lead {
    font-size: 15.5px;
    line-height: 1.6;
    color: var(--paper-muted);
    max-width: 520px;
  }

  .night-sky .hero-lead {
    color: #e4def7;
  }

  /* Giant Pettable Mascot Stage */
  .pettable-stage {
    width: 100%;
    max-width: 470px;
    margin-top: 4px;
    padding: 18px 20px 14px;
    border-radius: var(--radius-bento);
    background: color-mix(in srgb, var(--pastel-honey) 18%, var(--paper-card));
    border: 2px solid color-mix(in srgb, var(--honey) 38%, var(--paper-border));
    box-shadow: 0 5px 0 color-mix(in srgb, var(--honey) 26%, var(--stamp-shadow));
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .speech-bubble {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 15px;
    border-radius: var(--radius-pill);
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    box-shadow: 0 2px 0 var(--stamp-shadow);
    font-size: 13px;
    font-weight: 800;
    color: var(--paper-ink);
    text-align: center;
  }

  .speech-bubble::after {
    content: '';
    position: absolute;
    bottom: -7px;
    left: 50%;
    transform: translateX(-50%) rotate(45deg);
    width: 11px;
    height: 11px;
    background: var(--paper-card);
    border-right: 1.5px solid var(--paper-border-strong);
    border-bottom: 1.5px solid var(--paper-border-strong);
  }

  .pet-counter {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, #f58f9b 28%, var(--paper-card));
    color: #b83d4f;
    font-size: 11.5px;
    font-weight: 900;
  }

  .mascot-interactive-zone {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
  }

  .heart-burst-layer {
    position: absolute;
    inset: -12px 0 20px 0;
    pointer-events: none;
    overflow: visible;
    z-index: 6;
  }

  .burst-heart {
    position: absolute;
    font-size: 20px;
    animation: heartFloatUp 1.15s var(--ease-expo-out) forwards;
  }

  .giant-mascot-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 4px;
    transition: transform 220ms var(--ease-spring);
  }

  .giant-mascot-btn:hover {
    transform: translateY(-4px) scale(1.03);
  }

  .giant-mascot-btn.squish {
    animation: cozySquish 520ms var(--ease-spring);
  }

  .pet-caption {
    font-size: 12px;
    font-weight: 700;
    color: var(--paper-muted);
    margin-top: -4px;
  }

  .explore-btn {
    padding: 10px 18px;
    font-size: 13.5px;
  }

  /* Auth Card Column */
  .hero-auth-col {
    display: flex;
    justify-content: center;
    width: 100%;
  }

  .auth-card-wrapper {
    position: relative;
    width: 100%;
    max-width: 452px;
    padding-top: 44px;
    animation: cozyPopIn 560ms var(--ease-spring);
  }

  .card-peeking-cat {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    z-index: 4;
    pointer-events: none;
  }

  .auth-card {
    position: relative;
    z-index: 3;
    width: 100%;
    border-radius: var(--radius-bento);
    padding: 32px 26px 26px;
    box-shadow: 0 5px 0 var(--stamp-shadow);
    border: 2px solid var(--paper-border-strong);
  }

  .brand {
    text-align: center;
    margin-bottom: 18px;
  }

  .brand h2 {
    font-size: 26px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .subtitle {
    font-size: 13px;
    color: var(--paper-muted);
    margin-top: 4px;
  }

  .error-badge {
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    color: var(--danger-deep);
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    padding: 10px 14px;
    border-radius: var(--radius-btn);
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 14px;
    text-align: center;
  }

  :global([data-theme='dark']) .error-badge {
    color: #fca5a5;
  }

  .success-badge {
    background: color-mix(in srgb, var(--success-color) 16%, var(--paper-card));
    color: #266930;
    border: 1.5px solid color-mix(in srgb, var(--success-color) 42%, var(--paper-border));
    padding: 10px 14px;
    border-radius: var(--radius-btn);
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 14px;
    text-align: center;
  }

  :global([data-theme='dark']) .success-badge {
    color: #86efac;
  }

  /* Social Auth Buttons */
  .social-auth-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 16px;
  }

  .social-btn-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .social-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 9px 8px;
    border-radius: var(--radius-btn);
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
    border: 1.5px solid var(--paper-border-strong);
    background: var(--paper-soft);
    color: var(--paper-ink);
    box-shadow: 0 3px 0 var(--stamp-shadow);
    transition:
      transform var(--dur-fast) var(--ease-spring),
      box-shadow var(--dur-fast) ease,
      background-color 150ms ease;
  }

  .social-btn:hover {
    transform: translateY(-2px);
    background: color-mix(in srgb, var(--pastel-honey) 24%, var(--paper-card));
  }

  .social-btn:active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 var(--stamp-shadow);
  }

  .social-icon {
    width: 17px;
    height: 17px;
    flex-shrink: 0;
  }

  .social-mini-row {
    display: flex;
    justify-content: center;
    gap: 10px;
  }

  .social-mini-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 14px;
    border-radius: var(--radius-pill);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: transform var(--dur-fast) var(--ease-spring), color 150ms ease, background-color 150ms ease;
  }

  .social-mini-btn:hover {
    color: var(--paper-ink);
    background: color-mix(in srgb, var(--pastel-lavender) 22%, var(--paper-card));
    transform: translateY(-1px);
  }

  .mini-icon {
    width: 13px;
    height: 13px;
  }

  /* Method Tabs */
  .method-selector {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    padding: 4px;
    border-radius: 14px;
    margin-bottom: 16px;
  }

  .method-tab {
    padding: 7px 3px;
    border: 1.5px solid transparent;
    background: transparent;
    color: var(--paper-muted);
    font-size: 11px;
    font-weight: 800;
    border-radius: 10px;
    cursor: pointer;
    transition: all 180ms var(--ease-spring);
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .method-tab:hover {
    color: var(--paper-ink);
    background: color-mix(in srgb, var(--honey-light) 22%, transparent);
  }

  .method-tab.active {
    color: var(--nav-text);
    background: var(--nav-bg);
    border-color: var(--nav-bg-deep);
    box-shadow: 0 2px 0 var(--nav-bg-deep);
  }

  /* Inputs */
  .input-group {
    margin-bottom: 13px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .label-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .input-group label {
    font-size: 12.5px;
    font-weight: 800;
    color: var(--paper-muted);
  }

  .forgot-link {
    background: none;
    border: none;
    color: var(--accent-primary);
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    padding: 0;
  }

  .forgot-link:hover {
    text-decoration: underline;
  }

  .input-group input {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-btn);
    padding: 10px 14px;
    color: var(--paper-ink);
    font-size: 14px;
    font-weight: 700;
    outline: none;
    transition: border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
  }

  .input-group input:focus {
    border-color: var(--accent-primary);
    background: var(--paper-card);
    box-shadow: 0 0 0 3px var(--border-focus);
  }

  .otp-code-input {
    letter-spacing: 0.25em;
    font-size: 18px !important;
    font-weight: 900 !important;
    text-align: center;
  }

  .btn-primary {
    width: 100%;
    padding: 12px;
    font-size: 14.5px;
    margin-top: 6px;
  }

  .switch-mode {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin-top: 16px;
    font-size: 13px;
    color: var(--paper-muted);
  }

  .switch-mode button {
    background: none;
    border: none;
    color: var(--accent-primary);
    font-weight: 900;
    cursor: pointer;
  }

  .switch-mode button:hover {
    text-decoration: underline;
  }

  /* Turnstile Badge */
  .turnstile-badge {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: color-mix(in srgb, var(--pastel-sky) 16%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-sky) 44%, var(--paper-border));
    border-radius: var(--radius-btn);
    padding: 8px 12px;
    margin-bottom: 14px;
    gap: 8px;
  }

  .turnstile-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .turnstile-left input[type='checkbox'] {
    accent-color: var(--accent-primary);
    width: 16px;
    height: 16px;
    cursor: pointer;
  }

  .turnstile-label {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--paper-ink);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    user-select: none;
  }

  .chk-check {
    color: var(--success-color);
    font-weight: 900;
  }

  .turnstile-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    line-height: 1.1;
  }

  .cf-logo {
    font-size: 10px;
    font-weight: 900;
    color: var(--honey-deep);
  }

  .cf-sub {
    font-size: 8.5px;
    color: var(--paper-dim);
  }

  /* Magic / Phone / SSO / Forgot Extras */
  .magic-desc {
    font-size: 12.5px;
    color: var(--paper-muted);
    line-height: 1.5;
    margin-bottom: 14px;
    background: var(--paper-soft);
    padding: 10px 12px;
    border-radius: var(--radius-btn);
    border: 1.5px solid var(--paper-border);
  }

  .demo-otp-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: color-mix(in srgb, var(--pastel-honey) 26%, var(--paper-card));
    border: 1.5px dashed var(--honey-deep);
    color: var(--paper-ink);
    padding: 9px 12px;
    border-radius: var(--radius-btn);
    font-size: 12.5px;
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
    font-size: 11.5px;
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
  }

  .btn-resend {
    width: 100%;
    margin-top: 8px;
    background: var(--paper-soft);
    border: 1.5px dashed var(--paper-border-strong);
    color: var(--paper-muted);
    padding: 9px;
    border-radius: var(--radius-btn);
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-resend:hover:not(:disabled) {
    color: var(--paper-ink);
    border-color: var(--accent-primary);
  }

  .back-to-login {
    display: flex;
    justify-content: center;
    margin-top: 16px;
  }

  .back-to-login button {
    background: none;
    border: none;
    color: var(--accent-primary);
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
  }

  .sso-presets-box {
    margin-bottom: 14px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    border-radius: var(--radius-btn);
    padding: 10px 12px;
  }

  .sso-presets-title {
    font-size: 11px;
    font-weight: 800;
    color: var(--paper-muted);
    display: block;
    margin-bottom: 7px;
  }

  .sso-presets-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .sso-preset-chip {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 7px 9px;
    border-radius: 10px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    cursor: pointer;
    text-align: left;
    transition: transform var(--dur-fast) var(--ease-spring), border-color 150ms ease;
  }

  .sso-preset-chip:hover {
    border-color: var(--accent-primary);
    transform: translateY(-2px);
  }

  .chip-org {
    font-size: 11px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .chip-mail {
    font-size: 10px;
    color: var(--paper-dim);
  }

  .sso-verified-box {
    background: color-mix(in srgb, var(--pastel-sky) 18%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-sky) 46%, var(--paper-border));
    border-radius: var(--radius-btn);
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .sso-idp-header {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .sso-icon {
    font-size: 24px;
  }

  .sso-idp-header h4 {
    margin: 0;
    font-size: 14.5px;
    color: var(--paper-ink);
  }

  .sso-idp-sub {
    margin: 2px 0 0;
    font-size: 11.5px;
    color: var(--paper-muted);
  }

  .sso-user-target {
    font-size: 12.5px;
    color: var(--paper-ink);
    background: var(--paper-card);
    padding: 8px 10px;
    border-radius: 10px;
    border: 1px solid var(--paper-border);
  }

  /* Feature Bento Showcase */
  .features-section {
    position: relative;
    z-index: 5;
    max-width: 1140px;
    margin: 12px auto 0;
    padding: 40px 24px 72px;
  }

  .section-head {
    text-align: center;
    margin-bottom: 32px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .section-head h2 {
    font-size: clamp(26px, 3.2vw, 36px);
    color: var(--paper-ink);
  }

  .section-head p {
    font-size: 14.5px;
    color: var(--paper-muted);
    max-width: 580px;
    line-height: 1.55;
  }

  .feature-bento-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 18px;
  }

  .feature-tile {
    padding: 22px 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    animation: cozyPopIn 460ms var(--ease-spring) backwards;
    animation-delay: calc(var(--stagger, 0) * 90ms);
  }

  .tile-mascot {
    display: flex;
    justify-content: center;
    margin-bottom: 4px;
  }

  .feature-tile h3 {
    font-size: 18px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .feature-tile p {
    font-size: 13px;
    line-height: 1.55;
    color: var(--paper-muted);
  }

  .landing-footer {
    margin-top: 48px;
    padding-top: 24px;
    border-top: 1.5px dashed var(--paper-border-strong);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    font-size: 13px;
    font-weight: 700;
    color: var(--paper-muted);
  }

  /* Social Interactive Dialog */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: var(--overlay-scrim);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1200;
    padding: 20px;
  }

  .social-modal {
    width: 100%;
    max-width: 480px;
    border-radius: var(--radius-bento);
    padding: 24px;
    box-shadow: 0 6px 0 var(--stamp-shadow);
    border: 2px solid var(--paper-border-strong);
    animation: cozyPopIn 280ms var(--ease-spring);
  }

  .social-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .provider-badge {
    padding: 6px 14px;
    border-radius: var(--radius-pill);
    font-size: 12.5px;
    font-weight: 900;
    background: color-mix(in srgb, var(--pastel-honey) 30%, var(--paper-card));
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
  }

  .social-hint {
    font-size: 13px;
    color: var(--paper-muted);
    line-height: 1.5;
    margin-bottom: 14px;
  }

  .presets-section {
    margin-bottom: 14px;
  }

  .section-tag {
    font-size: 12px;
    font-weight: 800;
    color: var(--paper-muted);
    display: block;
    margin-bottom: 8px;
  }

  .presets-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .preset-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: var(--radius-btn);
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border);
    cursor: pointer;
    transition: all 150ms ease;
  }

  .preset-item:hover {
    border-color: var(--honey);
    background: color-mix(in srgb, var(--pastel-honey) 20%, var(--paper-card));
  }

  .preset-item.selected {
    background: color-mix(in srgb, var(--pastel-sage) 24%, var(--paper-card));
    border-color: var(--accent-primary);
  }

  .preset-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--paper-border-strong);
  }

  .preset-info {
    display: flex;
    flex-direction: column;
  }

  .p-name {
    font-size: 13px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  .p-email {
    font-size: 12px;
    color: var(--paper-muted);
  }

  .custom-oauth-form {
    border-top: 1.5px dashed var(--paper-border);
    padding-top: 14px;
    margin-top: 12px;
  }

  .social-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 16px;
  }

  .btn-cancel,
  .btn-confirm-oauth {
    padding: 9px 18px;
    font-size: 13px;
  }

  /* Responsive */
  @media (max-width: 1024px) {
    .hero-stage {
      grid-template-columns: 1fr;
      gap: 28px;
      padding-top: 10px;
    }

    .hero-story-col {
      align-items: center;
      text-align: center;
    }

    .feature-bento-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .floating-nav-wrap {
      padding: 10px 12px 4px;
    }

    .floating-nav {
      padding: 8px 12px;
    }

    .nav-links,
    .sky-toggle-label {
      display: none;
    }

    .feature-bento-grid {
      grid-template-columns: 1fr;
    }

    .auth-card {
      padding: 26px 18px 20px;
    }

    .method-selector {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
