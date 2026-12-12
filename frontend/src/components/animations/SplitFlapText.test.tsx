import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom';
import SplitFlapText from './SplitFlapText';

describe('SplitFlapText', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && 'mockImplementation' in window.matchMedia) {
      (window.matchMedia as ReturnType<typeof vi.fn>).mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));
    }
  });

  it('renders accessible screen-reader text while marking visual flap tiles aria-hidden', () => {
    const { container } = render(
      <SplitFlapText text="PANYAM SIVA" aria-label="Panyam Siva" padTo={11} loop={false} />
    );

    const root = screen.getByLabelText('Panyam Siva');
    expect(root).toBeInTheDocument();
    expect(root).toHaveClass('flex-wrap', 'max-w-full');
    expect(screen.getByText('Panyam Siva')).toHaveClass('sr-only');

    const tiles = container.querySelectorAll('.split-flap-text__tile');
    expect(tiles).toHaveLength(11);
    tiles.forEach((tile) => {
      expect(tile).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('renders final target characters immediately in static tiles under prefers-reduced-motion: reduce', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    const { container } = render(
      <SplitFlapText text="PANYAM SIVA" aria-label="Panyam Siva" padTo={11} intro />
    );

    expect(screen.getByLabelText('Panyam Siva')).toBeInTheDocument();
    expect(screen.getByText('Panyam Siva')).toBeInTheDocument();

    const tiles = Array.from(container.querySelectorAll('.split-flap-text__tile'));
    expect(tiles).toHaveLength(11);
    expect(container.querySelectorAll('.split-flap-text__tile.is-flipping')).toHaveLength(0);
    expect(container.querySelectorAll('.split-flap-text__flap')).toHaveLength(0);

    const topChars = tiles.map(
      (tile) => tile.querySelector('.split-flap-text__half--top .split-flap-text__char')?.textContent
    );
    expect(topChars.join('')).toBe('PANYAM\u00A0SIVA');
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('cleans up timers and animation frames cleanly on unmount', () => {
    vi.useFakeTimers();
    const rafSpy = vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(() => 42);
    const cancelRafSpy = vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => {});

    const { unmount } = render(<SplitFlapText text="PANYAM SIVA" aria-label="Panyam Siva" />);
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    act(() => {
      vi.advanceTimersByTime(5);
    });
    expect(rafSpy).toHaveBeenCalled();

    unmount();
    expect(vi.getTimerCount()).toBe(0);
    expect(cancelRafSpy).toHaveBeenCalledWith(42);
  });
});
