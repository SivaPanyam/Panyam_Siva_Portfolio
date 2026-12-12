import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom';
import Squares from './Squares';

describe('Squares', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders canvas with aria-hidden="true" and handles null 2D context safely in JSDOM', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    const { container } = render(<Squares className="test-squares" />);
    const canvas = container.querySelector('canvas');

    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas).toHaveClass('test-squares');
  });

  it('draws a single static grid frame without starting rAF under reducedMotion or speed <= 0', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
    const mockCtx = {
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      setTransform: vi.fn(),
      lineWidth: 1,
      fillStyle: '',
      strokeStyle: '',
    } as unknown as CanvasRenderingContext2D;

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx);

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

    const { rerender } = render(<Squares direction="diagonal" speed={0.2} squareSize={48} />);
    expect(mockCtx.strokeRect).toHaveBeenCalled();
    expect(rafSpy).not.toHaveBeenCalled();

    rerender(<Squares reducedMotion speed={0.2} />);
    expect(rafSpy).not.toHaveBeenCalled();

    rerender(<Squares speed={0} />);
    expect(rafSpy).not.toHaveBeenCalled();
  });
});
