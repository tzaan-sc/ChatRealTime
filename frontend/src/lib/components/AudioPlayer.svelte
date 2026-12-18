<script>
  import { onMount, onDestroy } from 'svelte';
  import { Play, Pause, Volume2 } from 'lucide-svelte';

  export let src = '';

  let audio;
  let isPlaying = false;
  let currentTime = 0;
  let duration = 0;

  function togglePlay() {
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
  }

  function handleTimeUpdate() {
    if (audio) {
      currentTime = audio.currentTime;
    }
  }

  function handleLoadedMetadata() {
    if (audio && audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
      duration = audio.duration;
    }
  }

  function handleEnded() {
    isPlaying = false;
    currentTime = 0;
  }

  function handleSeek(e) {
    const seekTime = parseFloat(e.target.value);
    if (audio) {
      audio.currentTime = seekTime;
      currentTime = seekTime;
    }
  }

  function formatTime(seconds) {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  onDestroy(() => {
    if (audio) {
      audio.pause();
    }
  });
</script>

<div class="voice-player">
  <audio
    bind:this={audio}
    {src}
    on:timeupdate={handleTimeUpdate}
    on:loadedmetadata={handleLoadedMetadata}
    on:ended={handleEnded}
    on:play={() => (isPlaying = true)}
    on:pause={() => (isPlaying = false)}
    preload="metadata"
  ></audio>

  <button class="play-btn" on:click={togglePlay} title={isPlaying ? 'Tạm dừng' : 'Phát'}>
    {#if isPlaying}
      <Pause size={15} />
    {:else}
      <Play size={15} style="margin-left: 2px;" />
    {/if}
  </button>

  <div class="player-body">
    <!-- Thanh tiến trình / waveform giả lập -->
    <div class="track-container">
      <input
        type="range"
        min="0"
        max={duration || 1}
        step="0.1"
        value={currentTime}
        on:input={handleSeek}
        class="progress-slider"
      />
    </div>

    <div class="time-meta">
      <span class="time-text">{formatTime(currentTime)}</span>
      <span class="time-text duration">{formatTime(duration)}</span>
    </div>
  </div>
</div>

<style>
  .voice-player {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 10px;
    border-radius: 14px;
    background: rgba(0, 0, 0, 0.1);
    min-width: 220px;
    max-width: 280px;
  }

  .play-btn {
    width: 34px;
    height: 34px;
    border-radius: 11px;
    border: 1.5px solid var(--honey-deep);
    background: var(--honey-light);
    color: var(--honey-ink);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .play-btn:hover {
    transform: translateY(-2px);
  }

  .play-btn:active {
    transform: scale(0.9);
  }

  .player-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .track-container {
    display: flex;
    align-items: center;
    width: 100%;
  }

  .progress-slider {
    width: 100%;
    height: 5px;
    -webkit-appearance: none;
    appearance: none;
    background: rgba(255, 250, 240, 0.35);
    border-radius: var(--radius-pill);
    outline: none;
    cursor: pointer;
  }

  .progress-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--honey-light);
    border: 2px solid var(--paper-ink);
    cursor: pointer;
  }

  .time-meta {
    display: flex;
    justify-content: space-between;
    font-size: 10.5px;
    opacity: 0.8;
    font-family: var(--font-mono);
    font-weight: 700;
  }

  .duration {
    opacity: 0.85;
  }
</style>
