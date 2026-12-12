import { useEffect, useState } from 'react';

export interface TextTypeProps {
  texts: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  cursorCharacter?: string;
  className?: string;
}

interface TypingState {
  textIndex: number;
  charCount: number;
  isDeleting: boolean;
}

const getPrefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const usePrefersReducedMotion = () => {
  const [prefersReduced, setPrefersReduced] = useState(getPrefersReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReduced(mediaQuery.matches);

    mediaQuery.addEventListener?.('change', handleChange);
    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, []);

  return prefersReduced;
};

export default function TextType({
  texts,
  typingSpeed = 55,
  deletingSpeed = 30,
  pauseDuration = 2200,
  cursorCharacter = '|',
  className = ''
}: TextTypeProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [state, setState] = useState<TypingState>({
    textIndex: 0,
    charCount: 0,
    isDeleting: false
  });

  const primaryText = texts[0] ?? '';
  const activeIndex = texts.length > 0 ? state.textIndex % texts.length : 0;
  const currentText = texts[activeIndex] ?? '';
  const safeCharCount = Math.min(state.charCount, currentText.length);
  const displayedText = currentText.slice(0, safeCharCount);

  useEffect(() => {
    if (prefersReducedMotion || texts.length === 0) return undefined;

    let timer: number | undefined;

    if (!state.isDeleting) {
      if (safeCharCount < currentText.length) {
        timer = window.setTimeout(() => {
          setState((prev) => ({
            ...prev,
            charCount: prev.charCount + 1
          }));
        }, typingSpeed);
      } else if (texts.length > 1) {
        timer = window.setTimeout(() => {
          setState((prev) => ({
            ...prev,
            isDeleting: true
          }));
        }, pauseDuration);
      }
    } else if (safeCharCount > 0) {
      timer = window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          charCount: Math.max(0, prev.charCount - 1)
        }));
      }, deletingSpeed);
    } else {
      timer = window.setTimeout(() => {
        setState((prev) => ({
          textIndex: (prev.textIndex + 1) % texts.length,
          charCount: 0,
          isDeleting: false
        }));
      }, typingSpeed);
    }

    return () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [
    prefersReducedMotion,
    texts,
    currentText,
    safeCharCount,
    state.isDeleting,
    typingSpeed,
    deletingSpeed,
    pauseDuration
  ]);

  if (prefersReducedMotion) {
    return <span className={className}>{primaryText}</span>;
  }

  return (
    <span className={className}>
      <span className="sr-only">{primaryText}</span>
      <span aria-hidden="true">
        {displayedText}
        <span className="inline-block ml-0.5 text-[#f4f1ea] animate-pulse">{cursorCharacter}</span>
      </span>
    </span>
  );
}
