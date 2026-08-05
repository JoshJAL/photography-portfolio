import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react';

import { getRouteTint } from '@/utils/background/routeTint';
import { useRouterState } from '@tanstack/react-router';

const BokehCanvas = lazy(() => import('./BokehCanvas'));

const STATIC_BLOBS = [
  { color: '#247ba0', opacity: 0.5, size: 34, x: 12, y: 18 },
  { color: '#70c1b3', opacity: 0.4, size: 26, x: 78, y: 10 },
  { color: '#368f8b', opacity: 0.45, size: 30, x: 55, y: 62 },
  { color: '#ffe066', opacity: 0.3, size: 20, x: 88, y: 48 },
  { color: '#f25f5c', opacity: 0.28, size: 22, x: 30, y: 80 },
  { color: '#246a73', opacity: 0.5, size: 38, x: 5, y: 55 },
  { color: '#ddbea8', opacity: 0.25, size: 16, x: 68, y: 88 }
] as const;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeToReducedMotion(onStoreChange: () => void): () => void {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener('change', onStoreChange);
  return () => mediaQuery.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export default function AmbientBackground() {
  const [ready, setReady] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const tint = getRouteTint(pathname);

  useEffect(() => {
    if (reducedMotion || ready) return;

    let idleId = 0;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (window.requestIdleCallback) {
      idleId = window.requestIdleCallback(() => setReady(true), { timeout: 2000 });
    } else {
      timeoutId = setTimeout(() => setReady(true), 200);
    }

    return () => {
      if (idleId) window.cancelIdleCallback?.(idleId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [ready, reducedMotion]);

  return (
    <div aria-hidden='true' className='pointer-events-none fixed inset-0 z-0 overflow-hidden'>
      <div className='absolute inset-0 opacity-70'>
        {STATIC_BLOBS.map((blob) => (
          <div
            key={`${blob.x}-${blob.y}`}
            className='absolute rounded-full blur-2xl'
            style={{
              background: `radial-gradient(circle, ${blob.color} 0%, transparent 70%)`,
              height: `${blob.size}vmin`,
              left: `${blob.x}%`,
              opacity: blob.opacity,
              top: `${blob.y}%`,
              width: `${blob.size}vmin`
            }}
          />
        ))}
      </div>
      <div
        className='absolute inset-0 transition-opacity duration-700'
        style={{
          background: tint ? `radial-gradient(80% 70% at 50% 35%, ${tint}55 0%, transparent 72%)` : undefined,
          opacity: tint ? 1 : 0
        }}
      />
      {!reducedMotion && ready ? (
        <Suspense fallback={null}>
          <BokehCanvas surgeToken={pathname} tint={tint} />
        </Suspense>
      ) : null}
    </div>
  );
}
