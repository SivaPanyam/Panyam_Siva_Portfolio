import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import '@testing-library/jest-dom';
import GlassSurface from './GlassSurface';
import PortfolioGlassCard from './PortfolioGlassCard';

describe('GlassSurface & PortfolioGlassCard', () => {
  const originalUserAgent = navigator.userAgent;
  const originalResizeObserver = globalThis.ResizeObserver;
  const originalCSS = globalThis.CSS;

  afterEach(() => {
    Object.defineProperty(navigator, 'userAgent', {
      value: originalUserAgent,
      configurable: true
    });
    if (originalResizeObserver) {
      globalThis.ResizeObserver = originalResizeObserver;
    } else {
      delete (globalThis as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
    }
    if (originalCSS) {
      globalThis.CSS = originalCSS;
    } else {
      delete (globalThis as { CSS?: typeof CSS }).CSS;
    }
    vi.restoreAllMocks();
  });

  it('keeps child buttons and links interactive and unobstructed', () => {
    const handleClick = vi.fn();

    render(
      <PortfolioGlassCard refraction={false}>
        <button type="button" onClick={handleClick}>
          Inspect Case Study
        </button>
        <a href="https://github.com/SivaPanyam">GitHub Repository</a>
      </PortfolioGlassCard>
    );

    const button = screen.getByRole('button', { name: /Inspect Case Study/i });
    const link = screen.getByRole('link', { name: /GitHub Repository/i });

    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(link).toHaveAttribute('href', 'https://github.com/SivaPanyam');
  });

  it('does not mount svg or feDisplacementMap when refraction is false', () => {
    const { container } = render(
      <GlassSurface refraction={false} blur={12} saturation={1.15}>
        <span>Frosted content</span>
      </GlassSurface>
    );

    expect(screen.getByText('Frosted content')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
    expect(container.querySelector('feDisplacementMap')).toBeNull();

    const surface = container.querySelector('.glass-surface') as HTMLElement;
    expect(surface).not.toBeNull();
    expect(surface.style.backdropFilter).toBe('blur(12px) saturate(1.15)');
  });

  it('mounts safely in JSDOM without ResizeObserver and generates unique sanitized SVG IDs when supported', () => {
    // Ensure ResizeObserver is absent
    delete (globalThis as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;

    // Default JSDOM userAgent safely falls back without throwing
    expect(() =>
      render(
        <GlassSurface refraction={true}>
          <span>JSDOM Safe</span>
        </GlassSurface>
      )
    ).not.toThrow();

    // Simulate Chromium desktop UA with CSS backdrop-filter url() support to exercise SVG filter IDs
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
      configurable: true
    });
    (globalThis as unknown as { CSS: { supports: (prop: string, val: string) => boolean } }).CSS = {
      supports: () => true
    };

    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string, options?: ElementCreationOptions) => {
      const el = origCreateElement(tagName, options);
      if (tagName.toLowerCase() === 'div') {
        Object.defineProperty(el.style, 'backdropFilter', {
          writable: true,
          configurable: true,
          value: ''
        });
      }
      return el;
    });

    const { container } = render(
      <div>
        <GlassSurface refraction={true}>
          <span>Instance A</span>
        </GlassSurface>
        <GlassSurface refraction={true}>
          <span>Instance B</span>
        </GlassSurface>
      </div>
    );

    const filters = Array.from(container.querySelectorAll('filter'));
    expect(filters).toHaveLength(2);
    const ids = filters.map((f) => f.getAttribute('id') ?? '');
    expect(ids[0]).toMatch(/^glass-filter-[a-zA-Z0-9_-]+$/);
    expect(ids[1]).toMatch(/^glass-filter-[a-zA-Z0-9_-]+$/);
    expect(ids[0]).not.toBe(ids[1]);

    const svgs = Array.from(container.querySelectorAll('svg'));
    svgs.forEach((svg) => {
      expect(svg).toHaveClass('pointer-events-none');
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('preserves semantic article role when as="article" is passed to PortfolioGlassCard', () => {
    render(
      <PortfolioGlassCard as="article" refraction={false}>
        <h3>Timeline Card</h3>
      </PortfolioGlassCard>
    );

    const article = screen.getByRole('article');
    expect(article).toBeInTheDocument();
    expect(article).toHaveTextContent('Timeline Card');
  });
});
