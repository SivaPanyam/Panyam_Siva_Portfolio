import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export type GlassRenderer = 'auto' | 'svg' | 'mirror' | 'webgl';

export interface GlassSurfaceProps {
  children?: ReactNode;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: 'R' | 'G' | 'B';
  yChannel?: 'R' | 'G' | 'B';
  mixBlendMode?: CSSProperties['mixBlendMode'];
  refraction?: boolean;
  renderer?: GlassRenderer;
  className?: string;
  contentClassName?: string;
  style?: CSSProperties;
}

const LIQUID_GLASS_SHADOW = [
  'inset 0 1px 0 0 rgba(255, 255, 255, 0.26)',
  'inset 0 -1px 0 0 rgba(255, 255, 255, 0.06)',
  '0 12px 36px -10px rgba(0, 0, 0, 0.42)'
].join(', ');

const SVG_SHADOW = LIQUID_GLASS_SHADOW;

const FROSTED_SHADOW = LIQUID_GLASS_SHADOW;

function isMobileOrCoarsePointer(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.innerWidth < 768) return true;
  return Boolean(
    window.matchMedia?.('(max-width: 767px), (pointer: coarse), (hover: none)').matches
  );
}

function detectSvgFilterSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const ua = navigator.userAgent;
  if (/jsdom/i.test(ua)) return false;

  const isWebkit = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);
  const isFirefox = /Firefox\//.test(ua);
  if (isWebkit || isFirefox) return false;

  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false;
  }

  const probe = document.createElement('div');
  probe.style.backdropFilter = 'url(#glass-probe)';
  return probe.style.backdropFilter !== '';
}

function buildDisplacementMapUrl(params: {
  width: number;
  height: number;
  borderRadius: number;
  borderWidth: number;
  brightness: number;
  opacity: number;
  blur: number;
  mixBlendMode: CSSProperties['mixBlendMode'];
  redGradId: string;
  blueGradId: string;
  softId: string;
}): string {
  const {
    width,
    height,
    borderRadius,
    borderWidth,
    brightness,
    opacity,
    blur,
    mixBlendMode,
    redGradId,
    blueGradId,
    softId
  } = params;

  const actualWidth = Math.max(1, width);
  const actualHeight = Math.max(1, height);
  const edgeSize = Math.min(actualWidth, actualHeight) * (borderWidth * 0.5);
  const innerWidth = Math.max(0, actualWidth - edgeSize * 2);
  const innerHeight = Math.max(0, actualHeight - edgeSize * 2);

  const svgContent = `
    <svg width="${actualWidth}" height="${actualHeight}" viewBox="0 0 ${actualWidth} ${actualHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#0000"/>
          <stop offset="100%" stop-color="red"/>
        </linearGradient>
        <linearGradient id="${blueGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0000"/>
          <stop offset="100%" stop-color="blue"/>
        </linearGradient>
        <filter id="${softId}" filterUnits="userSpaceOnUse" x="0" y="0" width="${actualWidth}" height="${actualHeight}" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="${blur}" />
        </filter>
      </defs>
      <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" fill="black"></rect>
      <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="${borderRadius}" fill="url(#${redGradId})" />
      <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="${borderRadius}" fill="url(#${blueGradId})" style="mix-blend-mode: ${mixBlendMode ?? 'normal'}" />
      <rect x="${edgeSize}" y="${edgeSize}" width="${innerWidth}" height="${innerHeight}" rx="${borderRadius}" fill="hsl(0 0% ${brightness}% / ${opacity})" filter="url(#${softId})" />
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
}

export function GlassSurface({
  children,
  width = '100%',
  height = 'auto',
  borderRadius = 16,
  borderWidth = 0.06,
  brightness = 35,
  opacity = 0.92,
  blur = 12,
  displace = 0,
  backgroundOpacity = 0.12,
  saturation = 1.15,
  distortionScale = -140,
  redOffset = 0,
  greenOffset = 10,
  blueOffset = 20,
  xChannel = 'R',
  yChannel = 'G',
  mixBlendMode = 'normal',
  refraction = true,
  renderer = 'auto',
  className = '',
  contentClassName = '',
  style = {}
}: GlassSurfaceProps) {
  const uniqueId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const filterId = `glass-filter-${uniqueId}`;
  const redGradId = `red-grad-${uniqueId}`;
  const blueGradId = `blue-grad-${uniqueId}`;
  const softId = `soft-${uniqueId}`;

  const [svgSupported] = useState<boolean>(() => detectSvgFilterSupport());
  const [isMobileOrCoarse, setIsMobileOrCoarse] = useState<boolean>(() => isMobileOrCoarsePointer());
  const [boxSize, setBoxSize] = useState<{ width: number; height: number }>({ width: 400, height: 200 });

  const containerRef = useRef<HTMLDivElement>(null);
  const lastSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => setIsMobileOrCoarse(isMobileOrCoarsePointer());
    update();
    window.addEventListener('resize', update);
    const mediaQuery = window.matchMedia?.('(max-width: 767px), (pointer: coarse), (hover: none)');
    mediaQuery?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      mediaQuery?.removeEventListener?.('change', update);
    };
  }, []);

  // Only enable SVG displacement when refraction is active, supported, desktop fine-pointer, and not forced to a heavy mirror/webgl mode
  const useSvgRefraction =
    refraction && svgSupported && !isMobileOrCoarse && (renderer === 'auto' || renderer === 'svg');

  useEffect(() => {
    if (!useSvgRefraction) return;
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;

    const scheduleMeasure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        // Read integer layout dimensions so CSS hover tilts do not retrigger SVG map generation
        const nextWidth = el.offsetWidth || 400;
        const nextHeight = el.offsetHeight || 200;
        if (lastSizeRef.current.width === nextWidth && lastSizeRef.current.height === nextHeight) {
          return;
        }
        lastSizeRef.current = { width: nextWidth, height: nextHeight };
        setBoxSize({ width: nextWidth, height: nextHeight });
      });
    };

    scheduleMeasure();

    if (typeof ResizeObserver === 'undefined') {
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
      };
    }

    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(el);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [useSvgRefraction]);

  const mapUrl = useMemo(() => {
    if (!useSvgRefraction) return '';
    return buildDisplacementMapUrl({
      width: boxSize.width,
      height: boxSize.height,
      borderRadius,
      borderWidth,
      brightness,
      opacity,
      blur,
      mixBlendMode,
      redGradId,
      blueGradId,
      softId
    });
  }, [
    useSvgRefraction,
    boxSize.width,
    boxSize.height,
    borderRadius,
    borderWidth,
    brightness,
    opacity,
    blur,
    mixBlendMode,
    redGradId,
    blueGradId,
    softId
  ]);

  const frostedFilter = `blur(${blur}px) saturate(${saturation})`;
  const svgFilterValue = `url(#${filterId}) saturate(${saturation})`;

  const containerStyle: CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    borderRadius: `${borderRadius}px`,
    background: `linear-gradient(135deg, rgba(255, 255, 255, 0.13) 0%, rgba(255, 255, 255, 0.04) 48%, rgba(12, 18, 34, ${backgroundOpacity}) 100%)`,
    backdropFilter: useSvgRefraction ? svgFilterValue : frostedFilter,
    WebkitBackdropFilter: useSvgRefraction ? svgFilterValue : frostedFilter,
    boxShadow: useSvgRefraction ? SVG_SHADOW : FROSTED_SHADOW,
    ...style
  };

  return (
    <div
      ref={containerRef}
      className={`glass-surface relative overflow-hidden ${className}`.trim()}
      style={containerStyle}
    >
      {useSvgRefraction && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full -z-10 opacity-0"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter
              id={filterId}
              colorInterpolationFilters="sRGB"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
            >
              <feImage
                href={mapUrl}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="map"
              />

              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={distortionScale + redOffset}
                xChannelSelector={xChannel}
                yChannelSelector={yChannel}
                result="dispRed"
              />
              <feColorMatrix
                in="dispRed"
                type="matrix"
                values="1 0 0 0 0
                        0 0 0 0 0
                        0 0 0 0 0
                        0 0 0 1 0"
                result="red"
              />

              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={distortionScale + greenOffset}
                xChannelSelector={xChannel}
                yChannelSelector={yChannel}
                result="dispGreen"
              />
              <feColorMatrix
                in="dispGreen"
                type="matrix"
                values="0 0 0 0 0
                        0 1 0 0 0
                        0 0 0 0 0
                        0 0 0 1 0"
                result="green"
              />

              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={distortionScale + blueOffset}
                xChannelSelector={xChannel}
                yChannelSelector={yChannel}
                result="dispBlue"
              />
              <feColorMatrix
                in="dispBlue"
                type="matrix"
                values="0 0 0 0 0
                        0 0 0 0 0
                        0 0 1 0 0
                        0 0 0 1 0"
                result="blue"
              />

              <feBlend in="red" in2="green" mode="screen" result="rg" />
              <feBlend in="rg" in2="blue" mode="screen" result="output" />
              <feGaussianBlur in="output" stdDeviation={displace} />
            </filter>
          </defs>
        </svg>
      )}

      <div className={`glass-surface__content relative z-10 w-full h-full ${contentClassName}`.trim()}>
        {children}
      </div>
    </div>
  );
}

export default GlassSurface;
