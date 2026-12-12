import { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import NeuralNetwork from './NeuralNetwork';
import { useUIStore, THEME_CONFIGS } from '../store/uiStore';

const HeroScene = () => {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const { activeTheme } = useUIStore();
  const themeConfig = THEME_CONFIGS[activeTheme] || THEME_CONFIGS.default;

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', checkMobile);

    const mediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    if (mediaQuery) {
      const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener?.('change', handleChange);
      return () => {
        window.removeEventListener('resize', checkMobile);
        mediaQuery.removeEventListener?.('change', handleChange);
      };
    }

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="hero-canvas-container w-full h-full fixed inset-0 z-0 pointer-events-none transition-colors duration-700" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
        frameloop={prefersReducedMotion ? 'demand' : 'always'}
        data-testid="mock-canvas"
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={0.8} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} />

        <NeuralNetwork
          pointColor={themeConfig.pointColor}
          lineColor={themeConfig.lineColor}
          pulseColor={themeConfig.pulseColor}
          interactive={!prefersReducedMotion}
          reducedMotion={prefersReducedMotion}
        />

        <Stars
          radius={100}
          depth={50}
          count={isMobile ? 450 : 1600}
          factor={4}
          saturation={1}
          fade
          speed={prefersReducedMotion ? 0 : 1.2}
        />
      </Canvas>
    </div>
  );
};

export default HeroScene;
