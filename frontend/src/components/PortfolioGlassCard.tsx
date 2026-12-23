import type { CSSProperties, ReactNode } from 'react';
import GlassSurface from './GlassSurface';

export interface PortfolioGlassCardProps {
  children: ReactNode;
  refraction?: boolean;
  borderRadius?: 0 | 16 | 20;
  variant?: 'default' | 'heavy';
  height?: 'auto' | '100%';
  as?: 'div' | 'article';
  className?: string;
  contentClassName?: string;
  style?: CSSProperties;
}

const radiusClassMap: Record<0 | 16 | 20, string> = {
  0: 'rounded-none',
  16: 'rounded-2xl',
  20: 'rounded-[20px]'
};

export function PortfolioGlassCard({
  children,
  refraction = false,
  borderRadius = 16,
  variant = 'default',
  height = 'auto',
  as = 'div',
  className = '',
  contentClassName = '',
  style
}: PortfolioGlassCardProps) {
  const Tag = as;
  const radiusClass = radiusClassMap[borderRadius];
  const cardVariantClass =
    variant === 'heavy' ? 'portfolio-glass-card portfolio-glass-card--heavy' : 'portfolio-glass-card';
  const surfaceBackgroundOpacity =
    variant === 'heavy' ? 0.90 : refraction ? 0.68 : 0.78;

  return (
    <Tag
      className={`relative overflow-hidden ${radiusClass} ${
        height === '100%' ? 'h-full' : ''
      } ${cardVariantClass} ${className}`.trim()}
      style={style}
    >
      <GlassSurface
        width="100%"
        height={height}
        borderRadius={borderRadius}
        renderer="auto"
        refraction={refraction}
        distortionScale={-140}
        borderWidth={0.06}
        blur={12}
        brightness={35}
        opacity={0.92}
        backgroundOpacity={surfaceBackgroundOpacity}
        saturation={1.15}
        mixBlendMode="normal"
        className=""
        contentClassName={contentClassName}
      >
        {children}
      </GlassSurface>
    </Tag>
  );
}

export default PortfolioGlassCard;
