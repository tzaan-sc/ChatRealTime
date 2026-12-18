<script>
  /**
   * Bé Mèo Mochi — Bộ linh vật SVG vector đồng bộ (bé mèo tròn màu xám má hồng)
   * Poses: 'logo' | 'hero' | 'peek' | 'pencil' | 'grad' | 'head' | 'envelope' | 'headset'
   * Moods: 'happy' | 'petted' | 'sleepy' | 'excited'
   */
  export let pose = 'hero';
  export let mood = 'happy';
  export let size = 120;
  export let className = '';
</script>

{#if pose === 'head'}
  <!-- Compact cat head token for progress bar runner -->
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="mochi-svg mochi-head {className}"
    aria-hidden="true"
  >
    <!-- Ears -->
    <path d="M12 28 L8 10 L25 18 Z" fill="#9ca3af" stroke="#2b3318" stroke-width="3" stroke-linejoin="round" />
    <path d="M13 24 L11 14 L21 19 Z" fill="#f6b6bc" />
    <path d="M52 28 L56 10 L39 18 Z" fill="#9ca3af" stroke="#2b3318" stroke-width="3" stroke-linejoin="round" />
    <path d="M51 24 L53 14 L43 19 Z" fill="#f6b6bc" />
    <!-- Round chubby face -->
    <ellipse cx="32" cy="36" rx="24" ry="20" fill="#aeb5bf" stroke="#2b3318" stroke-width="3" />
    <!-- Forehead tabby stripes -->
    <path d="M27 17 V23 M32 16 V24 M37 17 V23" stroke="#68707d" stroke-width="2.6" stroke-linecap="round" />
    <!-- Rosy cheeks -->
    <ellipse cx="17" cy="40" rx="5" ry="3.2" fill="#f59aa4" opacity="0.85" />
    <ellipse cx="47" cy="40" rx="5" ry="3.2" fill="#f59aa4" opacity="0.85" />
    <!-- Eyes -->
    {#if mood === 'petted'}
      <path d="M19 35 L25 32 L19 29" stroke="#2b3318" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M45 35 L39 32 L45 29" stroke="#2b3318" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
    {:else}
      <circle cx="22.5" cy="33" r="3.4" fill="#2b3318" />
      <circle cx="21.4" cy="31.8" r="1.2" fill="#fffaf0" />
      <circle cx="41.5" cy="33" r="3.4" fill="#2b3318" />
      <circle cx="40.4" cy="31.8" r="1.2" fill="#fffaf0" />
    {/if}
    <!-- Nose & mouth -->
    <polygon points="32,39 29.5,36.5 34.5,36.5" fill="#f28b97" />
    <path d="M28 41.5 Q30 44 32 41.5 Q34 44 36 41.5" stroke="#2b3318" stroke-width="2.2" stroke-linecap="round" fill="none" />
  </svg>
{:else if pose === 'logo'}
  <!-- Logo badge: Mochi smiling inside a warm storybook medallion -->
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="mochi-svg mochi-logo {className}"
    aria-hidden="true"
  >
    <rect x="4" y="4" width="72" height="72" rx="22" fill="#f4ca5c" stroke="#2b3318" stroke-width="3.2" />
    <circle cx="40" cy="44" r="28" fill="#fffaf0" opacity="0.55" />
    <!-- Ears -->
    <path d="M19 36 L16 17 L32 26 Z" fill="#9ca3af" stroke="#2b3318" stroke-width="3" stroke-linejoin="round" />
    <path d="M20.5 32 L19 21.5 L28.5 27 Z" fill="#f6b6bc" />
    <path d="M61 36 L64 17 L48 26 Z" fill="#9ca3af" stroke="#2b3318" stroke-width="3" stroke-linejoin="round" />
    <path d="M59.5 32 L61 21.5 L51.5 27 Z" fill="#f6b6bc" />
    <!-- Head -->
    <ellipse cx="40" cy="45" rx="24" ry="20.5" fill="#b4bbc5" stroke="#2b3318" stroke-width="3" />
    <!-- Stripes -->
    <path d="M35 25 V31 M40 24.5 V32.5 M45 25 V31" stroke="#6c7380" stroke-width="2.6" stroke-linecap="round" />
    <!-- Cheeks -->
    <ellipse cx="24" cy="49" rx="5.2" ry="3.3" fill="#f59aa4" opacity="0.85" />
    <ellipse cx="56" cy="49" rx="5.2" ry="3.3" fill="#f59aa4" opacity="0.85" />
    <!-- Eyes -->
    <circle cx="30" cy="42" r="3.6" fill="#2b3318" />
    <circle cx="28.8" cy="40.7" r="1.3" fill="#fffaf0" />
    <circle cx="50" cy="42" r="3.6" fill="#2b3318" />
    <circle cx="48.8" cy="40.7" r="1.3" fill="#fffaf0" />
    <!-- Whiskers -->
    <path d="M12 45 L20 46 M13 50 L20 49.5 M68 45 L60 46 M67 50 L60 49.5" stroke="#2b3318" stroke-width="2" stroke-linecap="round" />
    <!-- Mouth -->
    <polygon points="40,48 37.5,45.5 42.5,45.5" fill="#f28b97" />
    <path d="M35.5 50.5 Q37.8 53.5 40 50.5 Q42.2 53.5 44.5 50.5" stroke="#2b3318" stroke-width="2.3" stroke-linecap="round" fill="none" />
    <!-- Tiny paws gripping bottom -->
    <ellipse cx="28" cy="65" rx="6" ry="4.2" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.6" />
    <ellipse cx="52" cy="65" rx="6" ry="4.2" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.6" />
  </svg>
{:else if pose === 'peek'}
  <!-- Peeking over card rim / pocket edge -->
  <svg
    width={size}
    height={Math.round(size * 0.72)}
    viewBox="0 0 120 86"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="mochi-svg mochi-peek {className}"
    aria-hidden="true"
  >
    <!-- Ears -->
    <path d="M28 42 L22 14 L46 27 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.5" stroke-linejoin="round" />
    <path d="M30 37 L26 21 L41 29 Z" fill="#f6b6bc" />
    <path d="M92 42 L98 14 L74 27 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.5" stroke-linejoin="round" />
    <path d="M90 37 L94 21 L79 29 Z" fill="#f6b6bc" />
    <!-- Chubby dome head -->
    <path
      d="M22 72 C20 40, 34 24, 60 24 C86 24, 100 40, 98 72 Z"
      fill="#b4bbc5"
      stroke="#2b3318"
      stroke-width="3.5"
      stroke-linejoin="round"
    />
    <!-- Tabby stripes -->
    <path d="M53 25 V34 M60 24 V36 M67 25 V34" stroke="#6c7380" stroke-width="3" stroke-linecap="round" />
    <!-- Rosy cheeks -->
    <ellipse cx="37" cy="57" rx="7.5" ry="4.6" fill="#f59aa4" opacity="0.88" />
    <ellipse cx="83" cy="57" rx="7.5" ry="4.6" fill="#f59aa4" opacity="0.88" />
    <!-- Eyes -->
    {#if mood === 'petted'}
      <path d="M39 51 L48 47 L39 43" stroke="#2b3318" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M81 51 L72 47 L81 43" stroke="#2b3318" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    {:else if mood === 'sleepy'}
      <path d="M39 48 Q45 53 51 48" stroke="#2b3318" stroke-width="3" stroke-linecap="round" fill="none" />
      <path d="M69 48 Q75 53 81 48" stroke="#2b3318" stroke-width="3" stroke-linecap="round" fill="none" />
    {:else}
      <circle cx="44" cy="48" r="4.5" fill="#2b3318" />
      <circle cx="42.5" cy="46.4" r="1.6" fill="#fffaf0" />
      <circle cx="76" cy="48" r="4.5" fill="#2b3318" />
      <circle cx="74.5" cy="46.4" r="1.6" fill="#fffaf0" />
    {/if}
    <!-- Nose & cute :3 mouth -->
    <polygon points="60,55 56.5,51.5 63.5,51.5" fill="#f28b97" />
    <path d="M54 58 Q57 62 60 58 Q63 62 66 58" stroke="#2b3318" stroke-width="2.6" stroke-linecap="round" fill="none" />
    <!-- Whiskers -->
    <path d="M12 52 L24 54 M14 60 L24 59 M108 52 L96 54 M106 60 L96 59" stroke="#2b3318" stroke-width="2.4" stroke-linecap="round" />
    <!-- Two little paws gripping rim -->
    <ellipse cx="36" cy="74" rx="11" ry="7.5" fill="#e5e7eb" stroke="#2b3318" stroke-width="3.2" />
    <path d="M33 74 V79 M39 74 V79" stroke="#9ca3af" stroke-width="1.8" stroke-linecap="round" />
    <ellipse cx="84" cy="74" rx="11" ry="7.5" fill="#e5e7eb" stroke="#2b3318" stroke-width="3.2" />
    <path d="M81 74 V79 M87 74 V79" stroke="#9ca3af" stroke-width="1.8" stroke-linecap="round" />
  </svg>
{:else if pose === 'pencil'}
  <!-- Mochi holding a honey pencil & paper note (for messaging/notes/drafts) -->
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="mochi-svg mochi-pencil {className}"
    aria-hidden="true"
  >
    <!-- Soft shadow puddle -->
    <ellipse cx="58" cy="108" rx="34" ry="6" fill="#2b3318" opacity="0.12" />
    <!-- Tail -->
    <path d="M86 92 C104 92, 108 72, 98 66" stroke="#8e96a3" stroke-width="9" stroke-linecap="round" />
    <path d="M86 92 C104 92, 108 72, 98 66" stroke="#2b3318" stroke-width="3" stroke-linecap="round" fill="none" />
    <!-- Body -->
    <ellipse cx="58" cy="84" rx="31" ry="24" fill="#aeb5bf" stroke="#2b3318" stroke-width="3.2" />
    <ellipse cx="58" cy="89" rx="18" ry="15" fill="#fffaf0" />
    <!-- Ears -->
    <path d="M32 45 L28 19 L49 31 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.2" stroke-linejoin="round" />
    <path d="M34 40 L31.5 25 L45 33 Z" fill="#f6b6bc" />
    <path d="M84 45 L88 19 L67 31 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.2" stroke-linejoin="round" />
    <path d="M82 40 L84.5 25 L71 33 Z" fill="#f6b6bc" />
    <!-- Head -->
    <ellipse cx="58" cy="52" rx="30" ry="24" fill="#b7bec8" stroke="#2b3318" stroke-width="3.2" />
    <path d="M52 29 V36 M58 28 V38 M64 29 V36" stroke="#6c7380" stroke-width="2.8" stroke-linecap="round" />
    <!-- Cheeks -->
    <ellipse cx="38" cy="57" rx="6.2" ry="3.8" fill="#f59aa4" opacity="0.88" />
    <ellipse cx="78" cy="57" rx="6.2" ry="3.8" fill="#f59aa4" opacity="0.88" />
    <!-- Eyes -->
    <circle cx="46" cy="50" r="4" fill="#2b3318" />
    <circle cx="44.7" cy="48.5" r="1.4" fill="#fffaf0" />
    <circle cx="70" cy="50" r="4" fill="#2b3318" />
    <circle cx="68.7" cy="48.5" r="1.4" fill="#fffaf0" />
    <!-- Nose & mouth -->
    <polygon points="58,56 55,53 61,53" fill="#f28b97" />
    <path d="M53 59 Q55.5 62 58 59 Q60.5 62 63 59" stroke="#2b3318" stroke-width="2.4" stroke-linecap="round" fill="none" />
    <!-- Big cute honey pencil held diagonally -->
    <g transform="rotate(-24 85 78)">
      <rect x="64" y="72" width="42" height="12" rx="4" fill="#f4ca5c" stroke="#2b3318" stroke-width="2.8" />
      <rect x="98" y="72" width="8" height="12" rx="2" fill="#f59aa4" stroke="#2b3318" stroke-width="2.6" />
      <polygon points="64,72 52,78 64,84" fill="#fff5df" stroke="#2b3318" stroke-width="2.6" stroke-linejoin="round" />
      <polygon points="55,76.5 52,78 55,79.5" fill="#2b3318" />
    </g>
    <!-- Paws -->
    <ellipse cx="43" cy="83" rx="8.5" ry="6.5" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.8" />
    <ellipse cx="73" cy="84" rx="8.5" ry="6.5" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.8" />
  </svg>
{:else if pose === 'grad'}
  <!-- Mochi wearing a cute graduation/community cap with honey tassel -->
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="mochi-svg mochi-grad {className}"
    aria-hidden="true"
  >
    <ellipse cx="60" cy="109" rx="34" ry="6" fill="#2b3318" opacity="0.12" />
    <!-- Body -->
    <ellipse cx="60" cy="86" rx="31" ry="23" fill="#aeb5bf" stroke="#2b3318" stroke-width="3.2" />
    <ellipse cx="60" cy="91" rx="18" ry="14" fill="#fffaf0" />
    <!-- Scarf / Ribbon -->
    <path d="M39 73 Q60 82 81 73" stroke="#524a96" stroke-width="7" stroke-linecap="round" />
    <path d="M39 73 Q60 82 81 73" stroke="#2b3318" stroke-width="2.2" stroke-linecap="round" fill="none" />
    <!-- Ears -->
    <path d="M34 48 L30 24 L50 36 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.2" stroke-linejoin="round" />
    <path d="M86 48 L90 24 L70 36 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.2" stroke-linejoin="round" />
    <!-- Head -->
    <ellipse cx="60" cy="56" rx="30" ry="23" fill="#b7bec8" stroke="#2b3318" stroke-width="3.2" />
    <!-- Graduation cap -->
    <polygon points="60,12 96,24 60,36 24,24" fill="#4a5a27" stroke="#2b3318" stroke-width="3" stroke-linejoin="round" />
    <path d="M41 30 V39 C41 42 79 42 79 39 V30" fill="#3a471e" stroke="#2b3318" stroke-width="2.8" />
    <path d="M88 26 V42" stroke="#efa53a" stroke-width="3" stroke-linecap="round" />
    <circle cx="88" cy="45" r="4" fill="#f4ca5c" stroke="#2b3318" stroke-width="2.2" />
    <!-- Cheeks -->
    <ellipse cx="40" cy="61" rx="6" ry="3.8" fill="#f59aa4" opacity="0.88" />
    <ellipse cx="80" cy="61" rx="6" ry="3.8" fill="#f59aa4" opacity="0.88" />
    <!-- Eyes -->
    <circle cx="48" cy="54" r="3.9" fill="#2b3318" />
    <circle cx="46.8" cy="52.6" r="1.3" fill="#fffaf0" />
    <circle cx="72" cy="54" r="3.9" fill="#2b3318" />
    <circle cx="70.8" cy="52.6" r="1.3" fill="#fffaf0" />
    <!-- Nose & mouth -->
    <polygon points="60,60 57,57 63,57" fill="#f28b97" />
    <path d="M55 63 Q57.5 66 60 63 Q62.5 66 65 63" stroke="#2b3318" stroke-width="2.4" stroke-linecap="round" fill="none" />
    <!-- Paws -->
    <ellipse cx="46" cy="91" rx="8" ry="6" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.8" />
    <ellipse cx="74" cy="91" rx="8" ry="6" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.8" />
  </svg>
{:else if pose === 'headset'}
  <!-- Mochi wearing cozy pastel headphones (for Voice/Video WebRTC calls!) -->
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="mochi-svg mochi-headset {className}"
    aria-hidden="true"
  >
    <ellipse cx="60" cy="109" rx="34" ry="6" fill="#2b3318" opacity="0.12" />
    <!-- Body -->
    <ellipse cx="60" cy="86" rx="31" ry="23" fill="#aeb5bf" stroke="#2b3318" stroke-width="3.2" />
    <ellipse cx="60" cy="91" rx="18" ry="14" fill="#fffaf0" />
    <!-- Headphone band -->
    <path d="M25 56 C25 20, 95 20, 95 56" stroke="#efa53a" stroke-width="7.5" stroke-linecap="round" />
    <path d="M25 56 C25 20, 95 20, 95 56" stroke="#2b3318" stroke-width="2.6" stroke-linecap="round" fill="none" />
    <!-- Ears -->
    <path d="M35 45 L31 23 L50 35 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.2" stroke-linejoin="round" />
    <path d="M85 45 L89 23 L70 35 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.2" stroke-linejoin="round" />
    <!-- Head -->
    <ellipse cx="60" cy="56" rx="30" ry="23" fill="#b7bec8" stroke="#2b3318" stroke-width="3.2" />
    <path d="M54 34 V40 M60 33 V42 M66 34 V40" stroke="#6c7380" stroke-width="2.8" stroke-linecap="round" />
    <!-- Headphone earcups -->
    <rect x="20" y="45" width="13" height="22" rx="6.5" fill="#f4ca5c" stroke="#2b3318" stroke-width="3" />
    <rect x="87" y="45" width="13" height="22" rx="6.5" fill="#f4ca5c" stroke="#2b3318" stroke-width="3" />
    <!-- Mini mic boom -->
    <path d="M28 65 Q36 74 52 70" stroke="#2b3318" stroke-width="2.8" stroke-linecap="round" fill="none" />
    <circle cx="53" cy="70" r="3.4" fill="#4a5a27" stroke="#2b3318" stroke-width="2" />
    <!-- Cheeks -->
    <ellipse cx="42" cy="61" rx="6" ry="3.8" fill="#f59aa4" opacity="0.88" />
    <ellipse cx="78" cy="61" rx="6" ry="3.8" fill="#f59aa4" opacity="0.88" />
    <!-- Eyes -->
    <path d="M44 53 Q48 49 52 53" stroke="#2b3318" stroke-width="3" stroke-linecap="round" fill="none" />
    <path d="M68 53 Q72 49 76 53" stroke="#2b3318" stroke-width="3" stroke-linecap="round" fill="none" />
    <!-- Nose & mouth -->
    <polygon points="60,59 57,56 63,56" fill="#f28b97" />
    <path d="M55 62 Q57.5 65 60 62 Q62.5 65 65 62" stroke="#2b3318" stroke-width="2.4" stroke-linecap="round" fill="none" />
    <!-- Paws -->
    <ellipse cx="45" cy="91" rx="8" ry="6" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.8" />
    <ellipse cx="75" cy="91" rx="8" ry="6" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.8" />
  </svg>
{:else if pose === 'envelope'}
  <!-- Mochi hugging a warm love-letter envelope (for Realtime Chat) -->
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="mochi-svg mochi-envelope {className}"
    aria-hidden="true"
  >
    <ellipse cx="60" cy="109" rx="34" ry="6" fill="#2b3318" opacity="0.12" />
    <ellipse cx="60" cy="84" rx="31" ry="23" fill="#aeb5bf" stroke="#2b3318" stroke-width="3.2" />
    <!-- Ears -->
    <path d="M33 44 L29 19 L49 32 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.2" stroke-linejoin="round" />
    <path d="M35 39 L32.5 25 L45 34 Z" fill="#f6b6bc" />
    <path d="M87 44 L91 19 L71 32 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="3.2" stroke-linejoin="round" />
    <path d="M85 39 L87.5 25 L75 34 Z" fill="#f6b6bc" />
    <!-- Head -->
    <ellipse cx="60" cy="52" rx="30" ry="23" fill="#b7bec8" stroke="#2b3318" stroke-width="3.2" />
    <path d="M54 30 V36 M60 29 V38 M66 30 V36" stroke="#6c7380" stroke-width="2.8" stroke-linecap="round" />
    <!-- Cheeks -->
    <ellipse cx="40" cy="57" rx="6" ry="3.8" fill="#f59aa4" opacity="0.88" />
    <ellipse cx="80" cy="57" rx="6" ry="3.8" fill="#f59aa4" opacity="0.88" />
    <!-- Eyes -->
    <circle cx="48" cy="50" r="3.9" fill="#2b3318" />
    <circle cx="46.8" cy="48.6" r="1.3" fill="#fffaf0" />
    <circle cx="72" cy="50" r="3.9" fill="#2b3318" />
    <circle cx="70.8" cy="48.6" r="1.3" fill="#fffaf0" />
    <polygon points="60,56 57,53 63,53" fill="#f28b97" />
    <path d="M55 59 Q57.5 62 60 59 Q62.5 62 65 59" stroke="#2b3318" stroke-width="2.4" stroke-linecap="round" fill="none" />
    <!-- Envelope hugged in front -->
    <rect x="38" y="71" width="44" height="30" rx="6" fill="#fffaf0" stroke="#2b3318" stroke-width="3" />
    <path d="M39 73 L60 88 L81 73" stroke="#2b3318" stroke-width="2.6" stroke-linejoin="round" fill="none" />
    <circle cx="60" cy="86" r="5" fill="#f59aa4" stroke="#2b3318" stroke-width="2" />
    <!-- Paws hugging sides of envelope -->
    <ellipse cx="38" cy="85" rx="7.5" ry="6" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.8" />
    <ellipse cx="82" cy="85" rx="7.5" ry="6" fill="#e5e7eb" stroke="#2b3318" stroke-width="2.8" />
  </svg>
{:else}
  <!-- HERO POSE: Giant interactive chubby gray cat Mochi (pettable!) -->
  <svg
    width={size}
    height={size}
    viewBox="0 0 180 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="mochi-svg mochi-hero {mood === 'petted' ? 'is-petted' : ''} {className}"
    aria-hidden="true"
  >
    <!-- Soft ground shadow -->
    <ellipse cx="90" cy="162" rx="58" ry="11" fill="#2b3318" opacity="0.14" />

    <!-- Animated curved tail -->
    <g class="mochi-tail">
      <path
        d="M132 138 C162 138, 168 106, 152 94 C143 87, 136 96, 142 104"
        stroke="#8d95a3"
        stroke-width="14"
        stroke-linecap="round"
        fill="none"
      />
      <path
        d="M132 138 C162 138, 168 106, 152 94 C143 87, 136 96, 142 104"
        stroke="#2b3318"
        stroke-width="4"
        stroke-linecap="round"
        fill="none"
      />
    </g>

    <!-- Plump seated body -->
    <ellipse cx="90" cy="126" rx="50" ry="38" fill="#aeb5bf" stroke="#2b3318" stroke-width="4" />
    <!-- Cream belly patch -->
    <ellipse cx="90" cy="133" rx="30" ry="25" fill="#fffaf0" />
    <!-- Cozy honey collar & little bell -->
    <path d="M55 103 Q90 116 125 103" stroke="#efa53a" stroke-width="9" stroke-linecap="round" fill="none" />
    <path d="M55 103 Q90 116 125 103" stroke="#2b3318" stroke-width="2.6" stroke-linecap="round" fill="none" />
    <circle cx="90" cy="114" r="7.5" fill="#f4ca5c" stroke="#2b3318" stroke-width="2.8" />
    <circle cx="90" cy="115.5" r="2" fill="#2b3318" />

    <!-- Ears -->
    <g class="mochi-ear-left">
      <path d="M47 64 L40 24 L74 44 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="4" stroke-linejoin="round" />
      <path d="M50 56 L46 34 L67 47 Z" fill="#f6b6bc" />
    </g>
    <g class="mochi-ear-right">
      <path d="M133 64 L140 24 L106 44 Z" fill="#9da4b0" stroke="#2b3318" stroke-width="4" stroke-linejoin="round" />
      <path d="M130 56 L134 34 L113 47 Z" fill="#f6b6bc" />
    </g>

    <!-- Round chubby head -->
    <ellipse cx="90" cy="74" rx="48" ry="38" fill="#b7bec8" stroke="#2b3318" stroke-width="4" />

    <!-- Forehead tabby stripes -->
    <path d="M80 38 V49 M90 36 V52 M100 38 V49" stroke="#6c7380" stroke-width="4" stroke-linecap="round" />
    <!-- Side cheek tabby marks -->
    <path d="M45 68 L53 70 M44 76 L52 77 M135 68 L127 70 M136 76 L128 77" stroke="#6c7380" stroke-width="3.2" stroke-linecap="round" />

    <!-- Rosy cheeks (extra bright when petted!) -->
    <ellipse
      cx="58"
      cy="84"
      rx={mood === 'petted' ? 11.5 : 9.5}
      ry={mood === 'petted' ? 7 : 5.8}
      fill="#f58f9b"
      opacity={mood === 'petted' ? 0.95 : 0.8}
    />
    <ellipse
      cx="122"
      cy="84"
      rx={mood === 'petted' ? 11.5 : 9.5}
      ry={mood === 'petted' ? 7 : 5.8}
      fill="#f58f9b"
      opacity={mood === 'petted' ? 0.95 : 0.8}
    />

    <!-- Expressive Eyes -->
    {#if mood === 'petted'}
      <!-- Happy > < eyes when petted! -->
      <path
        d="M60 77 L75 71 L60 65"
        stroke="#2b3318"
        stroke-width="4.4"
        stroke-linecap="round"
        stroke-linejoin="round"
        fill="none"
      />
      <path
        d="M120 77 L105 71 L120 65"
        stroke="#2b3318"
        stroke-width="4.4"
        stroke-linecap="round"
        stroke-linejoin="round"
        fill="none"
      />
    {:else if mood === 'excited'}
      <circle cx="69" cy="71" r="6.8" fill="#2b3318" />
      <circle cx="66.5" cy="68.5" r="2.6" fill="#fffaf0" />
      <circle cx="71.5" cy="73.5" r="1.4" fill="#fffaf0" />
      <circle cx="111" cy="71" r="6.8" fill="#2b3318" />
      <circle cx="108.5" cy="68.5" r="2.6" fill="#fffaf0" />
      <circle cx="113.5" cy="73.5" r="1.4" fill="#fffaf0" />
    {:else if mood === 'sleepy'}
      <path d="M61 72 Q69 79 77 72" stroke="#2b3318" stroke-width="4" stroke-linecap="round" fill="none" />
      <path d="M103 72 Q111 79 119 72" stroke="#2b3318" stroke-width="4" stroke-linecap="round" fill="none" />
    {:else}
      <circle cx="69" cy="71" r="6.2" fill="#2b3318" />
      <circle cx="67" cy="68.8" r="2.3" fill="#fffaf0" />
      <circle cx="111" cy="71" r="6.2" fill="#2b3318" />
      <circle cx="109" cy="68.8" r="2.3" fill="#fffaf0" />
    {/if}

    <!-- Pink triangle nose & cat smile -->
    <polygon points="90,82 85.5,77.5 94.5,77.5" fill="#f28b97" />
    {#if mood === 'petted'}
      <path
        d="M81 86 Q85.5 92 90 86 Q94.5 92 99 86"
        stroke="#2b3318"
        stroke-width="3.4"
        stroke-linecap="round"
        fill="none"
      />
      <ellipse cx="90" cy="91.5" rx="4.2" ry="3.2" fill="#f59aa4" />
    {:else}
      <path
        d="M82 86 Q86 91 90 86 Q94 91 98 86"
        stroke="#2b3318"
        stroke-width="3.2"
        stroke-linecap="round"
        fill="none"
      />
    {/if}

    <!-- Cute Whiskers -->
    <path
      d="M27 77 L44 80 M29 88 L44 87 M153 77 L136 80 M151 88 L136 87"
      stroke="#2b3318"
      stroke-width="3"
      stroke-linecap="round"
    />

    <!-- Little tucked front paws -->
    <ellipse cx="67" cy="144" rx="13" ry="9.5" fill="#e5e7eb" stroke="#2b3318" stroke-width="3.6" />
    <path d="M63 144 V151 M71 144 V151" stroke="#9ca3af" stroke-width="2.2" stroke-linecap="round" />
    <ellipse cx="113" cy="144" rx="13" ry="9.5" fill="#e5e7eb" stroke="#2b3318" stroke-width="3.6" />
    <path d="M109 144 V151 M117 144 V151" stroke="#9ca3af" stroke-width="2.2" stroke-linecap="round" />
  </svg>
{/if}

<style>
  .mochi-svg {
    display: inline-block;
    flex-shrink: 0;
    user-select: none;
  }

  .mochi-tail {
    transform-origin: 132px 138px;
    animation: tailWag 3.4s ease-in-out infinite;
  }

  .mochi-hero.is-petted .mochi-tail {
    animation: tailWagFast 0.45s ease-in-out infinite;
  }

  .mochi-ear-left {
    transform-origin: 54px 52px;
    transition: transform 220ms var(--ease-spring);
  }

  .mochi-ear-right {
    transform-origin: 126px 52px;
    transition: transform 220ms var(--ease-spring);
  }

  .mochi-hero.is-petted .mochi-ear-left {
    transform: rotate(-10deg) translateY(3px);
  }

  .mochi-hero.is-petted .mochi-ear-right {
    transform: rotate(10deg) translateY(3px);
  }

  @keyframes tailWag {
    0%,
    100% {
      transform: rotate(0deg);
    }
    50% {
      transform: rotate(8deg);
    }
  }

  @keyframes tailWagFast {
    0%,
    100% {
      transform: rotate(-6deg);
    }
    50% {
      transform: rotate(12deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .mochi-tail,
    .mochi-hero.is-petted .mochi-tail {
      animation: none !important;
    }
  }
</style>
