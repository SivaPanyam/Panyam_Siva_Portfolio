import { useEffect, useRef, useState, type CSSProperties } from 'react';

const DEFAULT_SRC = '/siva-portrait.jpg';

export type HalftoneRevealMode = 'mono' | 'duotone' | 'color';

export type HalftoneRevealShape = 'dot' | 'ellipse' | 'square' | 'diamond' | 'line' | 'cross';

export interface HalftoneRevealProps {
  src?: string;
  alt?: string;
  fit?: 'contain' | 'cover';
  mode?: HalftoneRevealMode;
  shape?: HalftoneRevealShape;
  cellSize?: number;
  angle?: number;
  dotScale?: number;
  inkColor?: string;
  color?: string;
  accentColor?: string;
  paperColor?: string;
  contrast?: number;
  brightness?: number;
  invert?: boolean;
  roughness?: number;
  misregistration?: number;
  revealRadius?: number;
  softness?: number;
  linger?: number;
  reverse?: boolean;
  wander?: boolean;
  clickBurst?: boolean;
  intro?: boolean;
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

type HalftoneCell = {
  x: number;
  y: number;
  radius: number;
  fill: string;
};

type TrailPoint = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
};

type ClickBurst = {
  x: number;
  y: number;
  age: number;
  maxRadius: number;
};

const getPrefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const usePrefersReducedMotion = () => {
  const [prefersReduced, setPrefersReduced] = useState(getPrefersReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReduced(mediaQuery.matches);

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReduced;
};

const parseHexRgb = (hex: string, fallback: [number, number, number]): [number, number, number] => {
  const cleaned = hex.trim().replace('#', '');
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  } else if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return fallback;
};

const mixRgb = (a: [number, number, number], b: [number, number, number], t: number): string => {
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * clamped);
  const g = Math.round(a[1] + (b[1] - a[1]) * clamped);
  const bl = Math.round(a[2] + (b[2] - a[2]) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
};

const computeDrawRect = (
  imgW: number,
  imgH: number,
  viewW: number,
  viewH: number,
  fit: 'contain' | 'cover'
) => {
  const imgAspect = imgW / Math.max(1, imgH);
  const viewAspect = viewW / Math.max(1, viewH);
  let drawW = viewW;
  let drawH = viewH;

  if (fit === 'contain') {
    if (imgAspect > viewAspect) {
      drawH = viewW / imgAspect;
    } else {
      drawW = viewH * imgAspect;
    }
  } else if (imgAspect > viewAspect) {
    drawW = viewH * imgAspect;
  } else {
    drawH = viewW / imgAspect;
  }

  return {
    dx: (viewW - drawW) / 2,
    dy: (viewH - drawH) / 2,
    dw: drawW,
    dh: drawH
  };
};

const drawCellShape = (
  ctx: CanvasRenderingContext2D,
  cell: HalftoneCell,
  shape: HalftoneRevealShape
) => {
  const { x, y, radius } = cell;
  if (radius <= 0.35) return;

  ctx.fillStyle = cell.fill;

  switch (shape) {
    case 'square': {
      const size = radius * 1.8;
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
      break;
    }
    case 'diamond': {
      ctx.beginPath();
      ctx.moveTo(x, y - radius * 1.15);
      ctx.lineTo(x + radius * 1.15, y);
      ctx.lineTo(x, y + radius * 1.15);
      ctx.lineTo(x - radius * 1.15, y);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'ellipse': {
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.2, radius * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'line': {
      const half = radius * 1.25;
      const thick = Math.max(1, radius * 0.55);
      ctx.fillRect(x - half, y - thick / 2, half * 2, thick);
      break;
    }
    case 'cross': {
      const arm = radius * 1.2;
      const thick = Math.max(1, radius * 0.5);
      ctx.fillRect(x - arm, y - thick / 2, arm * 2, thick);
      ctx.fillRect(x - thick / 2, y - arm, thick, arm * 2);
      break;
    }
    case 'dot':
    default: {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
};

export default function HalftoneReveal({
  src = DEFAULT_SRC,
  alt = '',
  fit = 'cover',
  mode = 'duotone',
  shape = 'dot',
  cellSize = 7,
  angle = 0,
  dotScale = 1,
  inkColor = '#059669',
  color,
  accentColor = '#4ade80',
  paperColor = '#05060a',
  contrast = 1.2,
  brightness = 0,
  invert = false,
  revealRadius = 75,
  softness = 0.45,
  linger = 0.65,
  reverse = false,
  wander = true,
  clickBurst = true,
  intro = true,
  reducedMotion,
  className = '',
  style
}: HalftoneRevealProps) {
  const systemReducedMotion = usePrefersReducedMotion();
  const isReducedMotion = reducedMotion ?? systemReducedMotion;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const settingsRef = useRef({
    fit,
    mode,
    shape,
    cellSize,
    angle,
    dotScale,
    inkColor: color ?? inkColor,
    accentColor,
    paperColor,
    contrast,
    brightness,
    invert,
    revealRadius,
    softness,
    linger,
    reverse,
    wander,
    clickBurst,
    intro
  });

  useEffect(() => {
    settingsRef.current = {
      fit,
      mode,
      shape,
      cellSize,
      angle,
      dotScale,
      inkColor: color ?? inkColor,
      accentColor,
      paperColor,
      contrast,
      brightness,
      invert,
      revealRadius,
      softness,
      linger,
      reverse,
      wander,
      clickBurst,
      intro
    };
  }, [
    fit,
    mode,
    shape,
    cellSize,
    angle,
    dotScale,
    inkColor,
    color,
    accentColor,
    paperColor,
    contrast,
    brightness,
    invert,
    revealRadius,
    softness,
    linger,
    reverse,
    wander,
    clickBurst,
    intro
  ]);

  useEffect(() => {
    if (isReducedMotion) {
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d');
    const revealCanvas = document.createElement('canvas');
    const revealCtx = revealCanvas.getContext('2d');

    if (!offCtx || !maskCtx || !revealCtx) return;

    let alive = true;
    let visible = true;
    let readyEmitted = false;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cells: HalftoneCell[] = [];
    let imageLoaded = false;

    let pointerInside = false;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lastTrailX = -999;
    let lastTrailY = -999;
    let lastFrameTime = performance.now();
    let introElapsed = 0;

    const trail: TrailPoint[] = [];
    const bursts: ClickBurst[] = [];

    const image = new Image();
    image.decoding = 'async';

    const buildGrid = () => {
      if (!imageLoaded || width <= 0 || height <= 0) return;

      const s = settingsRef.current;
      const step = Math.max(4, Math.round(s.cellSize || 7));
      const { dx, dy, dw, dh } = computeDrawRect(
        image.naturalWidth || width,
        image.naturalHeight || height,
        width,
        height,
        s.fit
      );

      offscreen.width = width;
      offscreen.height = height;
      maskCanvas.width = width;
      maskCanvas.height = height;
      revealCanvas.width = width;
      revealCanvas.height = height;

      offCtx.clearRect(0, 0, width, height);
      offCtx.drawImage(image, dx, dy, dw, dh);

      let pixels: Uint8ClampedArray;
      try {
        pixels = offCtx.getImageData(0, 0, width, height).data;
      } catch {
        return;
      }

      const inkRgb = parseHexRgb(s.inkColor, [5, 150, 105]);
      const accentRgb = parseHexRgb(s.accentColor, [74, 222, 128]);
      const nextCells: HalftoneCell[] = [];

      const rad = ((s.angle || 0) * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const cxOrigin = width / 2;
      const cyOrigin = height / 2;
      const diag = Math.hypot(width, height) / 2 + step;

      for (let gy = -diag; gy <= diag; gy += step) {
        for (let gx = -diag; gx <= diag; gx += step) {
          const cx = Math.round(cxOrigin + gx * cos - gy * sin);
          const cy = Math.round(cyOrigin + gx * sin + gy * cos);
          if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;

          const idx = (cy * width + cx) * 4;
          const alpha = pixels[idx + 3] / 255;
          if (alpha < 0.05) continue;

          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];

          let lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          lum = (lum - 0.5) * s.contrast + 0.5 + s.brightness;
          lum = Math.max(0, Math.min(1, lum));
          if (s.invert) lum = 1 - lum;

          const radius = step * 0.48 * s.dotScale * (0.14 + 0.86 * lum);
          let fill: string;
          if (s.mode === 'color') {
            fill = `rgb(${r}, ${g}, ${b})`;
          } else if (s.mode === 'mono') {
            fill = mixRgb(inkRgb, inkRgb, 1);
          } else {
            fill = mixRgb(inkRgb, accentRgb, Math.pow(lum, 0.85));
          }

          nextCells.push({ x: cx, y: cy, radius, fill });
        }
      }

      cells = nextCells;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width || container.clientWidth || 320));
      const nextH = Math.max(1, Math.round(rect.height || container.clientHeight || 320));
      const nextDpr = Math.min(2, window.devicePixelRatio || 1);

      if (nextW === width && nextH === height && nextDpr === dpr) return;

      width = nextW;
      height = nextH;
      dpr = nextDpr;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      if (currentX === 0 && currentY === 0) {
        currentX = width * 0.5;
        currentY = height * 0.42;
        targetX = currentX;
        targetY = currentY;
      }

      buildGrid();
      scheduleFrame();
    };

    const scheduleFrame = () => {
      if (!alive || !visible || rafId !== 0) return;
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    const drawSoftCircle = (
      targetCtx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      radius: number,
      alpha: number,
      soft: number
    ) => {
      if (radius <= 1 || alpha <= 0.01) return;
      const innerStop = Math.max(0, Math.min(0.85, 1 - soft));
      const grad = targetCtx.createRadialGradient(cx, cy, radius * innerStop * 0.4, cx, cy, radius);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(innerStop, `rgba(255, 255, 255, ${alpha * 0.72})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      targetCtx.fill();
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!alive) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      introElapsed += dt;

      if (!imageLoaded || cells.length === 0 || width <= 0 || height <= 0) {
        return;
      }

      const s = settingsRef.current;
      const t = now * 0.001;

      if (!pointerInside && s.wander) {
        targetX = width * (0.5 + 0.25 * Math.sin(t * 0.75));
        targetY = height * (0.44 + 0.22 * Math.sin(t * 1.15 + 0.6));
      }

      const ease = 1 - Math.exp(-dt * (pointerInside ? 14 : 4.5));
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;

      const baseRadius = Math.max(36, Math.min(width, height) * (s.revealRadius / 320));
      const introScale = s.intro ? Math.min(1, introElapsed / 0.55) : 1;
      const activeRadius = baseRadius * introScale;

      if ((pointerInside || s.wander) && Math.hypot(currentX - lastTrailX, currentY - lastTrailY) >= 5) {
        trail.push({
          x: currentX,
          y: currentY,
          radius: activeRadius * 0.88,
          alpha: 0.75
        });
        if (trail.length > 26) trail.shift();
        lastTrailX = currentX;
        lastTrailY = currentY;
      }

      const decayRate = 1 / (0.25 + Math.max(0.1, s.linger) * 1.4);
      for (let i = trail.length - 1; i >= 0; i -= 1) {
        trail[i].alpha -= dt * decayRate;
        if (trail[i].alpha <= 0.01) {
          trail.splice(i, 1);
        }
      }

      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        bursts[i].age += dt;
        if (bursts[i].age >= 0.7) {
          bursts.splice(i, 1);
        }
      }

      // 1. Paint halftone background & dot matrix
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = s.paperColor;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < cells.length; i += 1) {
        drawCellShape(ctx, cells[i], s.shape);
      }

      // 2. Build feathered spotlight + trail + burst reveal mask
      maskCtx.clearRect(0, 0, width, height);
      for (let i = 0; i < trail.length; i += 1) {
        const pt = trail[i];
        drawSoftCircle(maskCtx, pt.x, pt.y, pt.radius, pt.alpha * 0.75, s.softness);
      }
      if (pointerInside || s.wander) {
        drawSoftCircle(maskCtx, currentX, currentY, activeRadius, 0.96, s.softness);
      }
      for (let i = 0; i < bursts.length; i += 1) {
        const burst = bursts[i];
        const progress = burst.age / 0.7;
        const burstRadius = burst.maxRadius * (0.25 + 0.95 * progress);
        const burstAlpha = (1 - progress) * 0.95;
        drawSoftCircle(maskCtx, burst.x, burst.y, burstRadius, burstAlpha, 0.5);
      }

      // 3. Composite full-color portrait through mask
      revealCtx.globalCompositeOperation = 'source-over';
      revealCtx.clearRect(0, 0, width, height);
      revealCtx.drawImage(maskCanvas, 0, 0);
      revealCtx.globalCompositeOperation = 'source-in';
      revealCtx.drawImage(offscreen, 0, 0);

      if (s.reverse) {
        ctx.globalCompositeOperation = 'destination-over';
      }
      ctx.drawImage(revealCanvas, 0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';

      // 4. Crisp emerald ripple ring for click bursts
      for (let i = 0; i < bursts.length; i += 1) {
        const burst = bursts[i];
        const progress = burst.age / 0.7;
        const ringRadius = burst.maxRadius * (0.25 + 0.95 * progress);
        ctx.strokeStyle = s.accentColor;
        ctx.globalAlpha = (1 - progress) * 0.65;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(burst.x, burst.y, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      if (!readyEmitted) {
        readyEmitted = true;
        setCanvasReady(true);
      }

      const shouldContinue =
        visible &&
        (s.wander ||
          pointerInside ||
          trail.length > 0 ||
          bursts.length > 0 ||
          (s.intro && introElapsed < 0.65));

      if (shouldContinue) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const getLocalCoords = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
      };
    };

    const onMove = (event: PointerEvent) => {
      const coords = getLocalCoords(event);
      if (!pointerInside) {
        currentX = coords.x;
        currentY = coords.y;
      }
      pointerInside = true;
      targetX = coords.x;
      targetY = coords.y;
      scheduleFrame();
    };

    const onLeave = () => {
      pointerInside = false;
      scheduleFrame();
    };

    const onDown = (event: PointerEvent) => {
      const coords = getLocalCoords(event);
      pointerInside = true;
      targetX = coords.x;
      targetY = coords.y;
      currentX = coords.x;
      currentY = coords.y;

      if (settingsRef.current.clickBurst) {
        bursts.push({
          x: coords.x,
          y: coords.y,
          age: 0,
          maxRadius: Math.max(95, Math.min(width, height) * 0.42)
        });
        if (bursts.length > 6) bursts.shift();
      }
      scheduleFrame();
    };

    image.onload = () => {
      if (!alive) return;
      imageLoaded = true;
      resize();
      buildGrid();
      scheduleFrame();
    };
    image.src = src;

    if (image.complete && image.naturalWidth > 0) {
      imageLoaded = true;
      resize();
      buildGrid();
      scheduleFrame();
    }

    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerenter', onMove, { passive: true });
    container.addEventListener('pointerdown', onDown, { passive: true });
    container.addEventListener('pointerleave', onLeave, { passive: true });
    container.addEventListener('pointercancel', onLeave, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', resize);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          scheduleFrame();
        } else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      });
      intersectionObserver.observe(container);
    }

    resize();
    scheduleFrame();

    return () => {
      alive = false;
      if (rafId !== 0) cancelAnimationFrame(rafId);
      image.onload = null;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (!resizeObserver) {
        window.removeEventListener('resize', resize);
      }
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerenter', onMove);
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('pointerleave', onLeave);
      container.removeEventListener('pointercancel', onLeave);
    };
  }, [src, isReducedMotion]);

  const objectFitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div
      ref={containerRef}
      className={['relative h-full w-full overflow-hidden touch-pan-y select-none', className].filter(Boolean).join(' ')}
      style={{ backgroundColor: paperColor, ...style }}
    >
      <img
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        className={`block h-full w-full ${objectFitClass} transition-opacity duration-300 ${
          !isReducedMotion && canvasReady ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {!isReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 block h-full w-full transition-opacity duration-300 ${
            canvasReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
