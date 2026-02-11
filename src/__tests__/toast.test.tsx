import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import { useToast } from '../context/useToast';

const EXIT_MS = 300;

const TestApp = () => {
  const { addToast } = useToast();

  return (
    <div>
      <button onClick={() => addToast({ message: 'Test toast', type: 'success' })}>
        Add Success
      </button>
      <button onClick={() => addToast({ message: 'Test toast', type: 'success' })}>
        Add Duplicate
      </button>
      <button onClick={() => addToast({ message: 'Other toast', type: 'error', duration: 5000 })}>
        Add Error
      </button>
    </div>
  );
};

const renderWithProvider = () => {
  return render(
    <ToastProvider>
      <TestApp />
    </ToastProvider>,
  );
};

describe('Система уведомлений Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('должен показать тост при клике на кнопку', () => {
    renderWithProvider();

    fireEvent.click(screen.getByText('Add Success'));

    expect(screen.getByText('Test toast')).toBeInTheDocument();
  });

  it('должен автоматически удалить тост после истечения времени (3с) + анимация', () => {
    renderWithProvider();

    fireEvent.click(screen.getByText('Add Success'));
    expect(screen.getByText('Test toast')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000 + EXIT_MS);
    });

    expect(screen.queryByText('Test toast')).not.toBeInTheDocument();
  });

  it('должен ставить таймер на паузу при наведении курсора (mouseEnter)', () => {
    renderWithProvider();

    fireEvent.click(screen.getByText('Add Success'));
    const toast = screen.getByText('Test toast').closest('.toast')!;

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    fireEvent.mouseEnter(toast);

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByText('Test toast')).toBeInTheDocument();
  });

  it('должен продолжить таймер после ухода курсора и удалить тост через оставшееся время', () => {
    renderWithProvider();

    fireEvent.click(screen.getByText('Add Success'));
    const toast = screen.getByText('Test toast').closest('.toast')!;

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    fireEvent.mouseEnter(toast);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    fireEvent.mouseLeave(toast);

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText('Test toast')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600 + EXIT_MS);
    });
    expect(screen.queryByText('Test toast')).not.toBeInTheDocument();
  });

  it('не должен создавать дубликат тоста с тем же текстом и типом', () => {
    renderWithProvider();

    fireEvent.click(screen.getByText('Add Success'));
    fireEvent.click(screen.getByText('Add Duplicate'));

    const toasts = screen.getAllByText('Test toast');
    expect(toasts).toHaveLength(1);
  });

  it('должен позволять разным тостам существовать одновременно', () => {
    renderWithProvider();

    fireEvent.click(screen.getByText('Add Success'));
    fireEvent.click(screen.getByText('Add Error'));

    expect(screen.getByText('Test toast')).toBeInTheDocument();
    expect(screen.getByText('Other toast')).toBeInTheDocument();
  });

  it('должен удалить тост при нажатии кнопки закрытия', () => {
    renderWithProvider();

    fireEvent.click(screen.getByText('Add Success'));
    expect(screen.getByText('Test toast')).toBeInTheDocument();

    const closeButton = screen.getByText('x');
    fireEvent.click(closeButton);

    act(() => {
      vi.advanceTimersByTime(EXIT_MS);
    });

    expect(screen.queryByText('Test toast')).not.toBeInTheDocument();
  });

  it('должен сбросить таймер при повторном вызове дубликата', () => {
    renderWithProvider();

    fireEvent.click(screen.getByText('Add Success'));

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    fireEvent.click(screen.getByText('Add Duplicate'));

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByText('Test toast')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1100 + EXIT_MS);
    });

    expect(screen.queryByText('Test toast')).not.toBeInTheDocument();
  });
});
