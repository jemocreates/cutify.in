import type React from 'react';

interface TouchEntry {
  startX: number;
  startY: number;
  timer: number | null;
  releasing: boolean;
}

const TOUCH_MOVE_THRESHOLD_PX = 8;
const TOUCH_RELEASE_DELAY_MS = 130;

const activeTouchState = new WeakMap<HTMLElement, TouchEntry>();

function clearTouchState(el: HTMLElement) {
  const entry = activeTouchState.get(el);
  if (entry?.timer !== null && entry?.timer !== undefined) {
    window.clearTimeout(entry.timer);
  }
  activeTouchState.delete(el);
  delete el.dataset.touchActive;
}

function isTouchLikePointer(pointerType: string): boolean {
  return pointerType === 'touch' || pointerType === 'pen';
}

/**
 * Reusable pointer-event handlers for immediate, non-sticky touch feedback
 * on tool cards across mobile and touch devices.
 *
 * Desktop mouse hover/active states remain purely CSS-driven.
 */
export const toolCardTouchProps: Pick<
  React.HTMLAttributes<HTMLElement>,
  | 'onPointerDown'
  | 'onPointerMove'
  | 'onPointerUp'
  | 'onPointerCancel'
  | 'onPointerLeave'
  | 'onBlur'
  | 'onContextMenu'
> = {
  onPointerDown(event) {
    if (!isTouchLikePointer(event.pointerType)) return;
    const el = event.currentTarget;
    clearTouchState(el);
    activeTouchState.set(el, {
      startX: event.clientX,
      startY: event.clientY,
      timer: null,
      releasing: false,
    });
    el.dataset.touchActive = 'true';
  },
  onPointerMove(event) {
    if (!isTouchLikePointer(event.pointerType)) return;
    const el = event.currentTarget;
    const entry = activeTouchState.get(el);
    if (!entry || entry.releasing) return;
    const dx = event.clientX - entry.startX;
    const dy = event.clientY - entry.startY;
    if (Math.hypot(dx, dy) > TOUCH_MOVE_THRESHOLD_PX) {
      clearTouchState(el);
    }
  },
  onPointerUp(event) {
    if (!isTouchLikePointer(event.pointerType)) return;
    const el = event.currentTarget;
    const entry = activeTouchState.get(el);
    if (!entry) return;
    if (entry.timer !== null) {
      window.clearTimeout(entry.timer);
    }
    entry.releasing = true;
    entry.timer = window.setTimeout(() => {
      if (el.isConnected) {
        delete el.dataset.touchActive;
      }
      activeTouchState.delete(el);
    }, TOUCH_RELEASE_DELAY_MS);
  },
  onPointerCancel(event) {
    if (!isTouchLikePointer(event.pointerType)) return;
    clearTouchState(event.currentTarget);
  },
  onPointerLeave(event) {
    if (!isTouchLikePointer(event.pointerType)) return;
    const el = event.currentTarget;
    const entry = activeTouchState.get(el);
    if (entry?.releasing) return;
    clearTouchState(el);
  },
  onBlur(event) {
    clearTouchState(event.currentTarget);
  },
  onContextMenu(event) {
    clearTouchState(event.currentTarget);
  },
};
