import { useEffect, useRef, useState } from 'react';

export interface SquaresProps {
  direction?: 'right' | 'left' | 'up' | 'down' | 'diagonal';
  speed?: number;
  borderColor?: string;
  squareSize?: number;
  hoverFillColor?: string;
  reducedMotion?: boolean;
  className?: string;
}

interface GridPoint {
  x: number;
  y: number;
}

export default function Squares({
  direction = 'right',
  speed = 1,
  borderColor = '#999',
  squareSize = 40,
  hoverFillColor = '#222',
  reducedMotion = false,
  className = '',
}: SquaresProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);
  const gridOffset = useRef<GridPoint>({ x: 0, y: 0 });
  const hoveredSquareRef = useRef<GridPoint | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener?.('change', handleChange);
    return () => {
      mediaQuery.removeEventListener?.('change', handleChange);
    };
  }, []);

  const isStatic = reducedMotion || prefersReducedMotion || speed <= 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const safeSquareSize = Math.max(8, squareSize);
    let cssWidth = canvas.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 300);
    let cssHeight = canvas.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 150);

    const drawGrid = () => {
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const startX = Math.floor(gridOffset.current.x / safeSquareSize) * safeSquareSize;
      const startY = Math.floor(gridOffset.current.y / safeSquareSize) * safeSquareSize;

      ctx.lineWidth = 1;

      for (let x = startX; x < cssWidth + safeSquareSize; x += safeSquareSize) {
        for (let y = startY; y < cssHeight + safeSquareSize; y += safeSquareSize) {
          const squareX = x - (gridOffset.current.x % safeSquareSize);
          const squareY = y - (gridOffset.current.y % safeSquareSize);

          if (
            hoveredSquareRef.current &&
            Math.floor((x - startX) / safeSquareSize) === hoveredSquareRef.current.x &&
            Math.floor((y - startY) / safeSquareSize) === hoveredSquareRef.current.y
          ) {
            ctx.fillStyle = hoverFillColor;
            ctx.fillRect(squareX, squareY, safeSquareSize, safeSquareSize);
          }

          ctx.strokeStyle = borderColor;
          ctx.strokeRect(squareX + 0.5, squareY + 0.5, safeSquareSize, safeSquareSize);
        }
      }
    };

    const resizeCanvas = () => {
      const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
      cssWidth = Math.max(1, canvas.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 300));
      cssHeight = Math.max(1, canvas.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 150));

      canvas.width = Math.max(1, Math.round(cssWidth * dpr));
      canvas.height = Math.max(1, Math.round(cssHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGrid();
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(canvas);
    } else if (typeof window !== 'undefined') {
      window.addEventListener('resize', resizeCanvas);
    }

    resizeCanvas();

    const updateAnimation = () => {
      if (isStatic || document.hidden) {
        requestRef.current = null;
        return;
      }

      const effectiveSpeed = Math.max(speed, 0.1);
      switch (direction) {
        case 'right':
          gridOffset.current.x = (gridOffset.current.x - effectiveSpeed + safeSquareSize) % safeSquareSize;
          break;
        case 'left':
          gridOffset.current.x = (gridOffset.current.x + effectiveSpeed + safeSquareSize) % safeSquareSize;
          break;
        case 'up':
          gridOffset.current.y = (gridOffset.current.y + effectiveSpeed + safeSquareSize) % safeSquareSize;
          break;
        case 'down':
          gridOffset.current.y = (gridOffset.current.y - effectiveSpeed + safeSquareSize) % safeSquareSize;
          break;
        case 'diagonal':
          gridOffset.current.x = (gridOffset.current.x - effectiveSpeed + safeSquareSize) % safeSquareSize;
          gridOffset.current.y = (gridOffset.current.y - effectiveSpeed + safeSquareSize) % safeSquareSize;
          break;
      }

      drawGrid();
      requestRef.current = requestAnimationFrame(updateAnimation);
    };

    const startLoop = () => {
      if (isStatic) {
        drawGrid();
        return;
      }
      if (!document.hidden && requestRef.current === null) {
        requestRef.current = requestAnimationFrame(updateAnimation);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (requestRef.current !== null) {
          cancelAnimationFrame(requestRef.current);
          requestRef.current = null;
        }
      } else {
        startLoop();
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;

      const startX = Math.floor(gridOffset.current.x / safeSquareSize) * safeSquareSize;
      const startY = Math.floor(gridOffset.current.y / safeSquareSize) * safeSquareSize;

      const hoveredSquareX = Math.floor((mouseX + gridOffset.current.x - startX) / safeSquareSize);
      const hoveredSquareY = Math.floor((mouseY + gridOffset.current.y - startY) / safeSquareSize);

      if (
        !hoveredSquareRef.current ||
        hoveredSquareRef.current.x !== hoveredSquareX ||
        hoveredSquareRef.current.y !== hoveredSquareY
      ) {
        hoveredSquareRef.current = { x: hoveredSquareX, y: hoveredSquareY };
        if (isStatic) drawGrid();
      }
    };

    const handleMouseLeave = () => {
      hoveredSquareRef.current = null;
      if (isStatic) drawGrid();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    startLoop();

    return () => {
      if (requestRef.current !== null) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else if (typeof window !== 'undefined') {
        window.removeEventListener('resize', resizeCanvas);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [direction, speed, borderColor, hoverFillColor, squareSize, isStatic]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={['w-full h-full border-none block', className].filter(Boolean).join(' ')}
    />
  );
}
