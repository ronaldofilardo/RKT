'use client';

import { useRef } from 'react';

function triggerHaptic(duration = 20) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(duration);
    } catch {
      // Ignora silenciosamente se o dispositivo não suportar ou bloquear
    }
  }
}

export function usePlayerCardTouch(onPoint: () => void, onSwipeDown?: () => void) {
  const touchStartY = useRef(0);
  const swipeHandledRef = useRef(false);

  const onTouchStartGesture = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    swipeHandledRef.current = false;
  };

  const onTouchEndGesture = (e: React.TouchEvent) => {
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (dy > 80 && onSwipeDown) {
      if (e.cancelable) e.preventDefault();
      swipeHandledRef.current = true;
      triggerHaptic(40);
      onSwipeDown();
    }
  };

  const onPrimaryClick = (_e: React.MouseEvent) => {
    if (swipeHandledRef.current) {
      swipeHandledRef.current = false;
      return;
    }
    triggerHaptic(20);
    onPoint();
  };

  return { onTouchStartGesture, onTouchEndGesture, onPrimaryClick };
}
