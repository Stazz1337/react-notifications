import { createContext } from 'react';
import type { Toast } from '../types/types';

export interface ToastContextValue {
  addToast: (toast: Omit<Toast, 'id' | 'resetKey'>) => void;
}

export const ToastContext = createContext<ToastContextValue | undefined>(undefined);
