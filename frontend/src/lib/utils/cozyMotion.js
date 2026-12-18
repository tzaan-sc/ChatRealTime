/**
 * Cozy Storybook Motion & Easter Egg Effects Module
 * Respects prefers-reduced-motion across all interactive physics & particles.
 */

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const MASCOT_QUOTES = [
  'Meow~ Hôm nay bạn làm tốt lắm đó!',
  'Xoa đầu nữa đi, Mochi thích lắm > <',
  'Nhắn một lời hỏi thăm cho người thương nhé!',
  'Uống một ngụm trà ấm rồi trò chuyện tiếp nào!',
  'Mochi luôn ở đây giữ ấm góc chat của bạn.',
  'Gõ nhẹ một câu, kết nối cả bầu trời!',
  'Bạn thật đáng yêu hôm nay đó~ ✨',
  'Đừng quên nghỉ mắt một xíu nhé!'
];

export const CLOUD_STICKERS = [
  { emoji: '💌', label: 'Nhắn 1 lời khen!', tint: '#f4a48a' },
  { emoji: '🍵', label: 'Uống trà ấm nào!', tint: '#a9c686' },
  { emoji: '⭐', label: 'Mục tiêu +100%!', tint: '#f4ca5c' },
  { emoji: '🎀', label: 'Mochi cổ vũ bạn!', tint: '#eca0b8' },
  { emoji: '☁️', label: 'Thở sâu thư giãn~', tint: '#8ecae6' },
  { emoji: '🌿', label: 'Giữ chuỗi 7 ngày!', tint: '#b9a8ec' },
  { emoji: '🍯', label: 'Ngọt ngào cả ngày!', tint: '#efa53a' }
];

let quoteCursor = 0;

export function getNextMascotQuote() {
  const quote = MASCOT_QUOTES[quoteCursor % MASCOT_QUOTES.length];
  quoteCursor += 1;
  return quote;
}

export function createHeartParticles(count = 6) {
  if (prefersReducedMotion()) return [];
  const symbols = ['💗', '✨', '💛', '🐾', '🌸', '💕'];
  return Array.from({ length: count }, (_, i) => ({
    id: `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
    symbol: symbols[i % symbols.length],
    left: 28 + Math.random() * 44,
    top: 22 + Math.random() * 28,
    dx: `${(Math.random() - 0.5) * 70}px`,
    dx2: `${(Math.random() - 0.5) * 110}px`,
    delay: `${i * 45}ms`
  }));
}

export function pickRandomCloudSticker() {
  const item = CLOUD_STICKERS[Math.floor(Math.random() * CLOUD_STICKERS.length)];
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ...item,
    leftPct: 12 + Math.random() * 72,
    dropY: `${56 + Math.round(Math.random() * 42)}px`,
    rot: `${Math.round((Math.random() - 0.5) * 18)}deg`
  };
}

/**
 * Svelte Action: makeDraggable
 * Lets the Pocket Mascot widget be dragged freely anywhere within viewport bounds
 * using Pointer Events (works smoothly on both desktop mouse and mobile touch).
 * Distinguishes clean clicks from drags via a small movement threshold.
 */
export function makeDraggable(node, options = {}) {
  const storageKey = options.storageKey || 'cozy_pocket_mascot_pos';
  const margin = options.margin ?? 14;
  let onDragState = options.onDragState || (() => {});

  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;
  let posX = null;
  let posY = null;

  function clampPosition(x, y) {
    const rect = node.getBoundingClientRect();
    const maxX = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxY = Math.max(margin, window.innerHeight - rect.height - margin);
    return {
      x: Math.min(Math.max(margin, x), maxX),
      y: Math.min(Math.max(margin, y), maxY)
    };
  }

  function applyPosition(x, y) {
    const clamped = clampPosition(x, y);
    posX = clamped.x;
    posY = clamped.y;
    node.style.left = `${posX}px`;
    node.style.top = `${posY}px`;
    node.style.right = 'auto';
    node.style.bottom = 'auto';
  }

  // Restore saved position if valid
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        requestAnimationFrame(() => applyPosition(parsed.x, parsed.y));
      }
    }
  } catch {
    // ignore storage errors
  }

  function onPointerDown(e) {
    // Only drag from the handle (or node itself when not clicking popover inputs/buttons)
    if (e.target.closest('[data-no-drag="true"]')) return;
    if (e.button !== undefined && e.button !== 0) return;

    const rect = node.getBoundingClientRect();
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    originX = rect.left;
    originY = rect.top;

    node.setPointerCapture?.(e.pointerId);
    onDragState({ dragging: true, moved: false });
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!moved && Math.hypot(dx, dy) > 6) {
      moved = true;
      onDragState({ dragging: true, moved: true });
    }

    if (moved) {
      applyPosition(originX + dx, originY + dy);
    }
  }

  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    node.releasePointerCapture?.(e.pointerId);

    if (moved && posX !== null && posY !== null) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ x: posX, y: posY }));
      } catch {
        // ignore
      }
      // Suppress the immediate synthetic click after dragging
      const blockClick = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      node.addEventListener('click', blockClick, { capture: true, once: true });
      setTimeout(() => node.removeEventListener('click', blockClick, { capture: true }), 80);
    }

    onDragState({ dragging: false, moved });
  }

  function onResize() {
    if (posX !== null && posY !== null) {
      applyPosition(posX, posY);
    }
  }

  node.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('resize', onResize);

  return {
    update(newOptions = {}) {
      onDragState = newOptions.onDragState || (() => {});
    },
    destroy() {
      node.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
    }
  };
}
