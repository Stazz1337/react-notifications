import React, { useEffect, useRef, useCallback } from 'react';
import type { Toast } from '../types/types';

const DEFAULT_DURATION = 3000;
const EXIT_ANIMATION_MS = 300;

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

export const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove }) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const elementRef = useRef<HTMLDivElement>(null);

  const duration = toast.duration ?? DEFAULT_DURATION;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleRemove = useCallback(() => {
    clearTimer();
    elementRef.current?.classList.replace('toast-enter', 'toast-exit');
    setTimeout(() => {
      onRemove(toast.id);
    }, EXIT_ANIMATION_MS);
  }, [clearTimer, onRemove, toast.id]);

  const startTimer = useCallback((remaining: number) => {
    clearTimer();
    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      handleRemove();
    }, remaining);
  }, [clearTimer, handleRemove]);

  useEffect(() => {
    elapsedRef.current = 0;
    startTimer(duration);
    return clearTimer;
  }, [toast.resetKey, duration, startTimer, clearTimer]);

  const handleMouseEnter = useCallback(() => {
    elapsedRef.current += Date.now() - startTimeRef.current;
    clearTimer();
  }, [clearTimer]);

  const handleMouseLeave = useCallback(() => {
    const remaining = duration - elapsedRef.current;
    if (remaining > 0) {
      startTimer(remaining);
    } else {
      handleRemove();
    }
  }, [duration, startTimer, handleRemove]);

  return (
    <div
      ref={elementRef}
      className={`toast toast-${toast.type} toast-enter`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <span>{toast.message}</span>
      <button onClick={handleRemove}>x</button>
    </div>
  );
};
