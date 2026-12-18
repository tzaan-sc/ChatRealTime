import { writable, get } from 'svelte/store';

export const PALETTES = [
  {
    id: 'matcha',
    name: 'Matcha Olive',
    navHex: '#4a5a27',
    dotHex: '#5e7431',
    ringHex: '#a9c686',
    emoji: '🍵'
  },
  {
    id: 'lavender',
    name: 'Oải Hương',
    navHex: '#524a96',
    dotHex: '#665db3',
    ringHex: '#b9a8ec',
    emoji: '🪻'
  },
  {
    id: 'peach',
    name: 'Đào Sữa',
    navHex: '#9b4f41',
    dotHex: '#c96855',
    ringHex: '#f4a48a',
    emoji: '🍑'
  },
  {
    id: 'sky',
    name: 'Bầu Trời',
    navHex: '#2e5d6b',
    dotHex: '#3b7d91',
    ringHex: '#8ecae6',
    emoji: '☁️'
  },
  {
    id: 'berry',
    name: 'Dâu Bơ',
    navHex: '#7c3f5b',
    dotHex: '#a65279',
    ringHex: '#eca0b8',
    emoji: '🍓'
  }
];

function safeGet(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore storage errors
  }
}

const initialTheme = safeGet('cozy_theme_mode', 'light');
const initialPalette = safeGet('cozy_color_palette', 'matcha');
const initialSky = safeGet('cozy_sky_mode', 'day');
const initialSidebarCollapsed = safeGet('cozy_sidebar_collapsed', 'false') === 'true';

export const themeMode = writable(initialTheme);
export const colorPalette = writable(initialPalette);
export const skyTimeMode = writable(initialSky);
export const sidebarCollapsed = writable(initialSidebarCollapsed);
export const mobileSidebarOpen = writable(false);

// Daily chat activity & 7-day streak tracker (purely client-side visual storytelling!)
function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getCurrentDayIndexMon0() {
  const day = new Date().getDay(); // 0=Sun..6=Sat
  return day === 0 ? 6 : day - 1; // 0=T2..6=CN
}

function loadCozyActivity() {
  const today = getTodayKey();
  const todayIdx = getCurrentDayIndexMon0();
  const defaultWeek = [true, true, true, false, false, false, false].map(
    (v, idx) => (idx <= todayIdx ? idx === todayIdx || idx >= Math.max(0, todayIdx - 3) : false)
  );

  const fallback = {
    date: today,
    messagesSentToday: 6,
    dailyGoal: 12,
    streakDays: defaultWeek,
    stickersCollected: 0
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem('cozy_chat_activity');
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed.date !== today) {
      const nextWeek = Array.isArray(parsed.streakDays) && parsed.streakDays.length === 7
        ? [...parsed.streakDays]
        : defaultWeek;
      nextWeek[todayIdx] = true;
      return {
        date: today,
        messagesSentToday: 1,
        dailyGoal: parsed.dailyGoal || 12,
        streakDays: nextWeek,
        stickersCollected: parsed.stickersCollected || 0
      };
    }
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export const cozyActivity = writable(loadCozyActivity());

export function recordMessageActivity() {
  const todayIdx = getCurrentDayIndexMon0();
  cozyActivity.update((prev) => {
    const nextStreak = [...(prev.streakDays || [false, false, false, false, false, false, false])];
    nextStreak[todayIdx] = true;
    const next = {
      ...prev,
      date: getTodayKey(),
      messagesSentToday: (prev.messagesSentToday || 0) + 1,
      streakDays: nextStreak
    };
    safeSet('cozy_chat_activity', JSON.stringify(next));
    return next;
  });
}

export function adjustDailyGoal(delta) {
  cozyActivity.update((prev) => {
    const nextGoal = Math.min(50, Math.max(5, (prev.dailyGoal || 12) + delta));
    const next = { ...prev, dailyGoal: nextGoal };
    safeSet('cozy_chat_activity', JSON.stringify(next));
    return next;
  });
}

export function incrementCollectedStickers() {
  cozyActivity.update((prev) => {
    const next = { ...prev, stickersCollected: (prev.stickersCollected || 0) + 1 };
    safeSet('cozy_chat_activity', JSON.stringify(next));
    return next;
  });
}

export function applyThemeToDOM() {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', get(themeMode));
  document.documentElement.setAttribute('data-palette', get(colorPalette));
}

export function toggleThemeMode() {
  themeMode.update((m) => {
    const next = m === 'dark' ? 'light' : 'dark';
    safeSet('cozy_theme_mode', next);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', next);
    }
    return next;
  });
}

export function setThemeMode(mode) {
  const next = mode === 'dark' ? 'dark' : 'light';
  themeMode.set(next);
  safeSet('cozy_theme_mode', next);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', next);
  }
}

export function setColorPalette(paletteId) {
  const valid = PALETTES.some((p) => p.id === paletteId) ? paletteId : 'matcha';
  colorPalette.set(valid);
  safeSet('cozy_color_palette', valid);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-palette', valid);
  }
}

export function toggleSkyTimeMode() {
  skyTimeMode.update((s) => {
    const next = s === 'day' ? 'night' : 'day';
    safeSet('cozy_sky_mode', next);
    return next;
  });
}

export function toggleSidebarCollapsed() {
  sidebarCollapsed.update((c) => {
    const next = !c;
    safeSet('cozy_sidebar_collapsed', String(next));
    return next;
  });
}

// Initialize DOM attributes immediately on module load
applyThemeToDOM();
