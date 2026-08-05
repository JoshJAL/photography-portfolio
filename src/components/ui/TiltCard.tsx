import { useEffect, useRef } from 'react';

export interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  glareOpacity?: number;
  innerClassName?: string;
  perspective?: number;
  scale?: number;
  tiltMax?: number;
}

export default function TiltCard({
  children,
  className = '',
  glareOpacity = 0.2,
  innerClassName = '',
  perspective = 1000,
  scale = 1.03,
  tiltMax = 10
}: TiltCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef(0);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reducedMotionRef = useRef(false);
  const resetPendingRef = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const inner = innerRef.current;
    const glare = glareRef.current;
    const updateMotionPreference = () => {
      reducedMotionRef.current = mediaQuery.matches;
      if (!mediaQuery.matches) return;

      window.cancelAnimationFrame(animationFrameRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetPendingRef.current = false;
      if (inner) {
        inner.style.transform = '';
        inner.style.transition = '';
        inner.style.willChange = '';
      }
      if (glare) {
        glare.style.opacity = '0';
        glare.style.transition = '';
      }
    };

    updateMotionPreference();
    mediaQuery.addEventListener('change', updateMotionPreference);

    return () => {
      mediaQuery.removeEventListener('change', updateMotionPreference);
      window.cancelAnimationFrame(animationFrameRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetPendingRef.current = false;
      if (inner) inner.style.willChange = '';
    };
  }, []);

  const clearWillChange = () => {
    resetPendingRef.current = false;
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = undefined;
    if (innerRef.current) innerRef.current.style.willChange = '';
  };

  const handleMouseEnter = () => {
    if (reducedMotionRef.current) return;

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetPendingRef.current = false;
    if (innerRef.current) innerRef.current.style.willChange = 'transform';
    if (glareRef.current) glareRef.current.style.transition = 'opacity 150ms ease-out';
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotionRef.current) return;

    const container = containerRef.current;
    const inner = innerRef.current;
    const glare = glareRef.current;
    if (!container || !inner) return;

    const { clientX, clientY } = event;
    window.cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = window.requestAnimationFrame(() => {
      const bounds = container.getBoundingClientRect();
      const x = (clientX - bounds.left) / bounds.width;
      const y = (clientY - bounds.top) / bounds.height;
      const rotateX = (0.5 - y) * tiltMax * 2;
      const rotateY = (x - 0.5) * tiltMax * 2;

      inner.style.transition = 'transform 150ms ease-out';
      inner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, ${scale})`;

      if (glare) {
        const angle = Math.atan2(y - 0.5, x - 0.5) * (180 / Math.PI) + 90;
        glare.style.background = `linear-gradient(${angle}deg, rgba(255, 255, 255, ${glareOpacity}) 0%, transparent 80%)`;
        glare.style.opacity = '1';
      }
    });
  };

  const handleMouseLeave = () => {
    if (reducedMotionRef.current) return;

    window.cancelAnimationFrame(animationFrameRef.current);
    const inner = innerRef.current;
    const glare = glareRef.current;
    if (inner) {
      resetPendingRef.current = true;
      inner.style.transition = 'transform 600ms cubic-bezier(0.03, 0.98, 0.52, 0.99)';
      inner.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      resetTimerRef.current = setTimeout(clearWillChange, 650);
    }
    if (glare) {
      glare.style.transition = 'opacity 600ms ease-out';
      glare.style.opacity = '0';
    }
  };

  const handleTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName === 'transform' && resetPendingRef.current) clearWillChange();
  };

  return (
    <div
      ref={containerRef}
      className={className}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      style={{ perspective: `${perspective}px` }}
    >
      <div
        ref={innerRef}
        className={`relative ${innerClassName}`}
        onTransitionEnd={handleTransitionEnd}
        style={{ borderRadius: 'inherit', transformStyle: 'preserve-3d' }}
      >
        {children}
        <div
          ref={glareRef}
          className='pointer-events-none absolute inset-0 z-20'
          style={{ borderRadius: 'inherit', mixBlendMode: 'soft-light', opacity: 0 }}
        />
      </div>
    </div>
  );
}
