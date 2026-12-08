// frontend/src/components/ScrollReveal.tsx
import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { transitions } from '../utils/motion';

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  direction = 'up',
  className = ''
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-10% 0px -15% 0px' });
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  const getDirectionOffset = () => {
    switch (direction) {
      case 'up':
        return { y: 24 };
      case 'down':
        return { y: -24 };
      case 'left':
        return { x: 24 };
      case 'right':
        return { x: -24 };
      default:
        return { y: 24 };
    }
  };

  const offset = getDirectionOffset();

  return (
    <motion.div
      ref={ref}
      initial={{
        opacity: 0,
        ...offset
      }}
      animate={
        isInView
          ? {
              opacity: 1,
              x: 0,
              y: 0
            }
          : {}
      }
      transition={{
        ...transitions.easeCinematic,
        delay
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;
