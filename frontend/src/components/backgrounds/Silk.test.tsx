import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom';
import Silk from './Silk';

describe('Silk', () => {
  const defaultMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = defaultMatchMedia;
    vi.restoreAllMocks();
  });

  it('renders cleanly in JSDOM when WebGL2 is absent and marks container aria-hidden="true"', () => {
    const { container } = render(
      <Silk color="#27272a" sheenColor="#f4f1ea" className="test-silk" />
    );

    const root = container.firstElementChild;
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root).toHaveClass('test-silk');

    const canvas = container.querySelector('canvas');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
  });

  it('respects prefers-reduced-motion: reduce and reducedMotion prop without scheduling rAF', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    const { container, rerender } = render(<Silk />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(rafSpy).not.toHaveBeenCalled();

    rerender(<Silk reducedMotion />);
    expect(rafSpy).not.toHaveBeenCalled();
  });
});
