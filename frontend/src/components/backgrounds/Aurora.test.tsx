import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom';
import Aurora from './Aurora';

describe('Aurora', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders cleanly in JSDOM when WebGL is absent and marks container aria-hidden="true"', () => {
    const { container } = render(
      <Aurora colorStops={['#064e3b', '#22c55e', '#10b981']} className="test-aurora" />
    );

    const root = container.firstElementChild;
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root).toHaveClass('test-aurora');
  });

  it('respects prefers-reduced-motion: reduce and reducedMotion prop without scheduling rAF', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container, rerender } = render(<Aurora />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(rafSpy).not.toHaveBeenCalled();

    rerender(<Aurora reducedMotion />);
    expect(rafSpy).not.toHaveBeenCalled();
  });
});
