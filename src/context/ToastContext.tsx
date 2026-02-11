import React, { useCallback, useState, type ReactNode } from 'react';
import { ToastItem } from '../components/ToastItem';
import { ToastContext } from './toastContext.const';
import type { Toast } from '../types/types';

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id' | 'resetKey'>) => {
    setToasts(prevToasts => {
      const existingToastIndex = prevToasts.findIndex(
        t => t.message === toast.message && t.type === toast.type,
      );

      if (existingToastIndex !== -1) {
        const updatedToasts = [...prevToasts];
        updatedToasts[existingToastIndex] = {
          ...updatedToasts[existingToastIndex],
          resetKey: Date.now(),
        };
        return updatedToasts;
      }

      const newToast: Toast = {
        ...toast,
        id: Date.now().toString() + Math.random().toString(36).substring(2, 11),
        resetKey: Date.now(),
      };

      return [...prevToasts, newToast];
    });
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="toast-list">
        {toasts.map(toast => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};
