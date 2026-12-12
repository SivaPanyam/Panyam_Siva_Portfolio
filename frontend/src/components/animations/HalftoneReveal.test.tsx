import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom';
import HalftoneReveal from './HalftoneReveal';

describe('HalftoneReveal', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders JSDOM-safe portrait image with accessible alt text when WebGL2 is unavailable', () => {
    render(
      <HalftoneReveal
        src="/siva-portrait.jpg"
        alt="Portrait of Siva Panyam"
        inkColor="#05060a"
        accentColor="#22c55e"
        paperColor="#0a0e17"
        revealRadius={160}
        wander
        intro
      />
    );

    const img = screen.getByRole('img', { name: /Portrait of Siva Panyam/i });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/siva-portrait.jpg');
    expect(img).toHaveClass('opacity-100');
  });

  it('shows clean static portrait without canvas or rAF under prefers-reduced-motion: reduce', () => {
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

    const { container } = render(
      <HalftoneReveal src="/siva-portrait.jpg" alt="Portrait of Siva Panyam" />
    );

    const img = screen.getByAltText('Portrait of Siva Panyam');
    expect(img).toBeInTheDocument();
    expect(img).toHaveClass('opacity-100');
    expect(container.querySelector('canvas')).not.toBeInTheDocument();
    expect(rafSpy).not.toHaveBeenCalled();
  });
});
