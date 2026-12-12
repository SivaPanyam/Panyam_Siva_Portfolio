import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom';
import TextType from './TextType';

describe('TextType', () => {
  const defaultMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = defaultMatchMedia;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('exposes the primary designation immediately to screen readers while animating visually', () => {
    render(
      <TextType
        texts={['AI & Software Engineering', 'Software Trainee Engineer @ XCEL Corp']}
        className="designation"
      />
    );

    const srText = screen.getByText('AI & Software Engineering');
    expect(srText).toBeInTheDocument();
    expect(srText).toHaveClass('sr-only');
  });

  it('types, pauses, deletes, and cycles through texts with fake timers', () => {
    vi.useFakeTimers();

    const { container } = render(
      <TextType
        texts={['Hi', 'Go']}
        typingSpeed={50}
        deletingSpeed={25}
        pauseDuration={400}
        cursorCharacter="|"
      />
    );

    const visual = container.querySelector('[aria-hidden="true"]');
    expect(visual).toBeInTheDocument();
    expect(visual).toHaveTextContent('|');

    // Type 'H' then 'i'
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(visual).toHaveTextContent('H|');

    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(visual).toHaveTextContent('Hi|');

    // Pause before deleting
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(visual).toHaveTextContent('Hi|');

    // Delete 'i' then 'H'
    act(() => {
      vi.advanceTimersByTime(25);
    });
    expect(visual).toHaveTextContent('H|');

    act(() => {
      vi.advanceTimersByTime(25);
    });
    expect(visual).toHaveTextContent('|');

    // Advance to next word and type 'G'
    act(() => {
      vi.advanceTimersByTime(50);
    });
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(visual).toHaveTextContent('G|');
  });

  it('renders texts[0] statically without timers or cursor under prefers-reduced-motion: reduce', () => {
    const setTimeoutSpy = vi.spyOn(window, 'setTimeout');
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

    const { container } = render(
      <TextType
        texts={['AI & Software Engineering', 'Software Trainee Engineer @ XCEL Corp']}
        cursorCharacter="|"
      />
    );

    expect(screen.getByText('AI & Software Engineering')).toBeInTheDocument();
    expect(screen.getByText('AI & Software Engineering')).not.toHaveClass('sr-only');
    expect(container.textContent).not.toContain('|');
    expect(setTimeoutSpy).not.toHaveBeenCalled();
  });

  it('cleans up pending timeout on unmount', () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');

    const { unmount } = render(
      <TextType texts={['AI & Software Engineering', 'Python APIs']} typingSpeed={55} />
    );

    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
