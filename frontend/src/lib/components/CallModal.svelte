<script>
  import {
    callState,
    callType,
    callPartner,
    localStream,
    remoteStream,
    isMuted,
    isCameraOff,
    isScreenSharing,
    callDuration,
    acceptIncomingCall,
    rejectIncomingCall,
    endCall,
    toggleMute,
    toggleCamera,
    toggleScreenShare
  } from '../stores/call';
  import {
    Phone,
    PhoneOff,
    Mic,
    MicOff,
    Video,
    VideoOff,
    Monitor,
    Maximize2
  } from 'lucide-svelte';

  let localVideoEl;
  let remoteVideoEl;
  let remoteAudioEl;

  // Gắn luồng local stream vào thẻ video của bản thân
  $: if (localVideoEl && $localStream) {
    localVideoEl.srcObject = $localStream;
  }

  // Gắn luồng remote stream vào thẻ video và audio của đối phương
  $: if (remoteVideoEl && $remoteStream) {
    remoteVideoEl.srcObject = $remoteStream;
  }
  $: if (remoteAudioEl && $remoteStream) {
    remoteAudioEl.srcObject = $remoteStream;
  }

  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }
</script>

{#if $callState !== 'idle'}
  <div class="call-overlay">
    <!-- Thẻ audio ẩn để phát âm thanh đối phương luôn luôn hoạt động -->
    <audio bind:this={remoteAudioEl} autoplay playsinline style="display: none;"></audio>

    <div class="call-container glass-card">
      <!-- 1. Trạng thái Đang có cuộc gọi đến (Incoming Call) -->
      {#if $callState === 'incoming'}
        <div class="ringing-card">
          <div class="pulsing-avatar-wrap">
            <div class="pulse-ring ring-1"></div>
            <div class="pulse-ring ring-2"></div>
            <img
              src={$callPartner?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${$callPartner?.name}`}
              alt="avatar"
              class="caller-avatar"
            />
          </div>

          <h3 class="caller-name">{$callPartner?.name || 'Ai đó'}</h3>
          <p class="call-subtext">
            Đang gọi {$callType === 'video' ? 'Video' : 'Thoại'} cho bạn...
          </p>

          <div class="ring-actions">
            <button class="ring-btn decline-btn" on:click={() => rejectIncomingCall('declined')} title="Từ chối">
              <PhoneOff size={26} />
              <span>Từ chối</span>
            </button>
            <button class="ring-btn accept-btn" on:click={acceptIncomingCall} title="Trả lời">
              <Phone size={26} />
              <span>Trả lời</span>
            </button>
          </div>
        </div>

      <!-- 2. Trạng thái Đang gọi đi (Outgoing Call) -->
      {:else if $callState === 'outgoing'}
        <div class="ringing-card">
          <div class="pulsing-avatar-wrap">
            <div class="pulse-ring ring-1"></div>
            <div class="pulse-ring ring-2"></div>
            <img
              src={$callPartner?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${$callPartner?.name}`}
              alt="avatar"
              class="caller-avatar"
            />
          </div>

          <h3 class="caller-name">{$callPartner?.name || 'Đối phương'}</h3>
          <p class="call-subtext">
            Đang kết nối cuộc gọi {$callType === 'video' ? 'Video' : 'Thoại'}...
          </p>

          <div class="ring-actions single-action">
            <button class="ring-btn decline-btn" on:click={endCall} title="Hủy cuộc gọi">
              <PhoneOff size={26} />
              <span>Hủy</span>
            </button>
          </div>
        </div>

      <!-- 3. Trạng thái Đang trong cuộc đàm thoại (Connected) -->
      {:else if $callState === 'connected'}
        <div class="active-call-layout">
          <!-- Thanh Header cuộc gọi -->
          <div class="call-topbar">
            <div class="top-partner">
              <span class="partner-title">{$callPartner?.name}</span>
              <span class="call-timer">{formatTime($callDuration)}</span>
            </div>
          </div>

          <!-- Khu vực hiển thị Video chính (Remote) -->
          <div class="main-video-area">
            {#if $callType === 'video'}
              <!-- svelte-ignore a11y_media_has_caption -->
              <video
                bind:this={remoteVideoEl}
                autoplay
                playsinline
                class="remote-video"
              ></video>
            {:else}
              <div class="audio-call-visual">
                <div class="pulse-ring ring-1"></div>
                <img
                  src={$callPartner?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${$callPartner?.name}`}
                  alt="avatar"
                  class="audio-avatar"
                />
                <span class="audio-label">Đang đàm thoại thoại</span>
              </div>
            {/if}

            <!-- Khung video nhỏ của chính mình (Picture-in-Picture) -->
            {#if $callType === 'video'}
              <div class="pip-container" class:cam-off={$isCameraOff}>
                <!-- svelte-ignore a11y_media_has_caption -->
                <video
                  bind:this={localVideoEl}
                  autoplay
                  playsinline
                  muted
                  class="local-video"
                ></video>
                {#if $isCameraOff}
                  <div class="cam-off-overlay">
                    <VideoOff size={24} />
                    <span>Camera tắt</span>
                  </div>
                {/if}
              </div>
            {/if}
          </div>

          <!-- Bảng nút điều khiển đàm thoại phía dưới -->
          <div class="call-controls-bar glass-card">
            <!-- Nút Bật/Tắt Micro -->
            <button
              class="ctrl-btn"
              class:active-off={$isMuted}
              on:click={toggleMute}
              title={$isMuted ? 'Bật Micro' : 'Tắt Micro'}
            >
              {#if $isMuted}
                <MicOff size={20} />
              {:else}
                <Mic size={20} />
              {/if}
            </button>

            <!-- Nút Bật/Tắt Camera (chỉ hiện khi gọi video) -->
            {#if $callType === 'video'}
              <button
                class="ctrl-btn"
                class:active-off={$isCameraOff}
                on:click={toggleCamera}
                title={$isCameraOff ? 'Bật Camera' : 'Tắt Camera'}
              >
                {#if $isCameraOff}
                  <VideoOff size={20} />
                {:else}
                  <Video size={20} />
                {/if}
              </button>

              <!-- Nút Chia sẻ màn hình -->
              <button
                class="ctrl-btn"
                class:active-screen={$isScreenSharing}
                on:click={toggleScreenShare}
                title={$isScreenSharing ? 'Dừng chia sẻ màn hình' : 'Chia sẻ màn hình'}
              >
                <Monitor size={20} />
              </button>
            {/if}

            <!-- Nút Kết thúc cuộc gọi -->
            <button class="ctrl-btn hangup-btn" on:click={endCall} title="Kết thúc cuộc gọi">
              <PhoneOff size={22} />
            </button>
          </div>
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .call-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: var(--overlay-scrim);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    animation: fadeIn 0.25s ease;
  }

  .call-container {
    width: 90vw;
    max-width: 960px;
    height: 85vh;
    max-height: 700px;
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    border-radius: var(--radius-bento);
    overflow: hidden;
    position: relative;
    display: flex;
    box-shadow: 0 6px 0 var(--stamp-shadow);
  }

  .ringing-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    text-align: center;
    background: color-mix(in srgb, var(--pastel-honey) 16%, var(--paper-card));
  }

  .pulsing-avatar-wrap {
    position: relative;
    width: 132px;
    height: 132px;
    margin-bottom: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .caller-avatar {
    width: 112px;
    height: 112px;
    border-radius: 50%;
    object-fit: cover;
    border: 3.5px solid var(--honey);
    position: relative;
    z-index: 2;
    box-shadow: 0 4px 0 var(--stamp-shadow-honey);
  }

  .pulse-ring {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2.5px solid var(--honey);
    animation: pulseRing 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
  }

  .ring-2 {
    animation-delay: 0.6s;
  }

  @keyframes pulseRing {
    0% {
      transform: scale(0.85);
      opacity: 0.85;
    }
    80% {
      transform: scale(1.6);
      opacity: 0;
    }
    100% {
      transform: scale(1.7);
      opacity: 0;
    }
  }

  .caller-name {
    font-size: 24px;
    font-weight: 900;
    color: var(--paper-ink);
    margin-bottom: 6px;
  }

  .call-subtext {
    font-size: 15px;
    font-weight: 700;
    color: var(--accent-primary);
    margin-bottom: 36px;
  }

  .ring-actions {
    display: flex;
    align-items: center;
    gap: 36px;
  }

  .single-action {
    justify-content: center;
  }

  .ring-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    background: transparent;
    border: none;
    cursor: pointer;
    font-size: 13px;
    font-weight: 800;
    color: var(--paper-ink);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .ring-btn:hover {
    transform: translateY(-3px);
  }

  .ring-btn:active {
    transform: scale(0.92);
  }

  .accept-btn :global(svg) {
    width: 60px;
    height: 60px;
    padding: 15px;
    background: var(--success-color);
    border: 2px solid #2b6b35;
    border-radius: 20px;
    color: #fffaf0;
    box-shadow: 0 4px 0 #2b6b35;
  }

  .decline-btn :global(svg) {
    width: 60px;
    height: 60px;
    padding: 15px;
    background: var(--danger-color);
    border: 2px solid var(--danger-deep);
    border-radius: 20px;
    color: #fffaf0;
    box-shadow: 0 4px 0 var(--danger-deep);
  }

  .active-call-layout {
    flex: 1;
    display: flex;
    flex-direction: column;
    position: relative;
    background: #1c1f18;
  }

  .call-topbar {
    position: absolute;
    top: 16px;
    left: 20px;
    right: 20px;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: space-between;
    pointer-events: none;
  }

  .top-partner {
    background: var(--paper-card);
    padding: 7px 14px;
    border-radius: var(--radius-pill);
    border: 1.5px solid var(--paper-border-strong);
    box-shadow: 0 3px 0 var(--stamp-shadow);
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .partner-title {
    font-size: 14px;
    font-weight: 900;
    color: var(--paper-ink);
  }

  .call-timer {
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 800;
    color: var(--honey-ink);
    background: var(--honey-light);
    padding: 2px 9px;
    border-radius: var(--radius-pill);
  }

  .main-video-area {
    flex: 1;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background: #1c1f18;
  }

  .remote-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .audio-call-visual {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
  }

  .audio-avatar {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
    border: 3.5px solid var(--honey-light);
  }

  .audio-label {
    color: #fffaf0;
    font-size: 14px;
    font-weight: 700;
  }

  .pip-container {
    position: absolute;
    bottom: 88px;
    right: 20px;
    width: 184px;
    height: 124px;
    border-radius: 16px;
    overflow: hidden;
    border: 2.5px solid var(--honey-light);
    background: #262a21;
    box-shadow: 0 4px 0 rgba(0, 0, 0, 0.45);
    z-index: 15;
  }

  .local-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scaleX(-1);
  }

  .cam-off-overlay {
    position: absolute;
    inset: 0;
    background: #262a21;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    color: #d6d0bd;
    font-size: 11px;
  }

  .call-controls-bar {
    position: absolute;
    bottom: 18px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 16px;
    border-radius: var(--radius-pill);
    background: var(--paper-card);
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 4px 0 var(--stamp-shadow);
  }

  .ctrl-btn {
    width: 44px;
    height: 44px;
    border-radius: 14px;
    border: 1.5px solid var(--paper-border-strong);
    background: var(--paper-soft);
    color: var(--paper-ink);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 3px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .ctrl-btn:hover {
    transform: translateY(-2px);
  }

  .ctrl-btn:active {
    transform: scale(0.9);
  }

  .ctrl-btn.active-off {
    background: color-mix(in srgb, var(--danger-color) 20%, var(--paper-card));
    color: var(--danger-color);
    border-color: var(--danger-color);
  }

  .ctrl-btn.active-screen {
    background: color-mix(in srgb, var(--pastel-sky) 35%, var(--paper-card));
    color: var(--info-color);
    border-color: var(--info-color);
  }

  .hangup-btn {
    background: var(--danger-color);
    border-color: var(--danger-deep);
    color: #fffaf0;
    box-shadow: 0 3px 0 var(--danger-deep);
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
</style>
