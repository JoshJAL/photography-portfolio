import { useEffect, useRef, useSyncExternalStore } from 'react';

import BokehField from './BokehField';

import { Canvas, useFrame } from '@react-three/fiber';

import type { Group } from 'three';

const LIGHTWEIGHT_RENDERING_QUERY = '(max-width: 767px), (pointer: coarse)';

function subscribeToLightweightRendering(onStoreChange: () => void): () => void {
  const mediaQuery = window.matchMedia(LIGHTWEIGHT_RENDERING_QUERY);
  mediaQuery.addEventListener('change', onStoreChange);
  return () => mediaQuery.removeEventListener('change', onStoreChange);
}

function getLightweightRenderingSnapshot(): boolean {
  return window.matchMedia(LIGHTWEIGHT_RENDERING_QUERY).matches;
}

function getLightweightRenderingServerSnapshot(): boolean {
  return false;
}

function subscribeToVisibility(onStoreChange: () => void): () => void {
  document.addEventListener('visibilitychange', onStoreChange);
  return () => document.removeEventListener('visibilitychange', onStoreChange);
}

function getVisibilitySnapshot(): boolean {
  return document.hidden;
}

function getVisibilityServerSnapshot(): boolean {
  return false;
}

function ParallaxRig({ children }: { children: React.ReactNode }) {
  const group = useRef<Group>(null);
  const target = useRef({ scroll: 0, x: 0, y: 0 });
  const pointerEnabled = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px) and (pointer: fine)');
    const updatePointerState = () => {
      pointerEnabled.current = mediaQuery.matches;
    };
    const handlePointerMove = (event: PointerEvent) => {
      target.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const handleScroll = () => {
      target.current.scroll = window.scrollY;
    };

    updatePointerState();
    mediaQuery.addEventListener('change', updatePointerState);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      mediaQuery.removeEventListener('change', updatePointerState);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useFrame(() => {
    const currentGroup = group.current;
    if (!currentGroup) return;

    const pointerX = pointerEnabled.current ? target.current.x : 0;
    const pointerY = pointerEnabled.current ? target.current.y : 0;
    currentGroup.position.x += (pointerX * 0.5 - currentGroup.position.x) * 0.04;
    currentGroup.position.y += (-pointerY * 0.35 + target.current.scroll * 0.0004 - currentGroup.position.y) * 0.04;
  });

  return <group ref={group}>{children}</group>;
}

interface BokehCanvasProps {
  surgeToken: string;
  tint: string | null;
}

export default function BokehCanvas({ surgeToken, tint }: BokehCanvasProps) {
  const lightweightRendering = useSyncExternalStore(
    subscribeToLightweightRendering,
    getLightweightRenderingSnapshot,
    getLightweightRenderingServerSnapshot
  );
  const tabHidden = useSyncExternalStore(subscribeToVisibility, getVisibilitySnapshot, getVisibilityServerSnapshot);

  return (
    <Canvas
      camera={{ fov: 50, position: [0, 0, 5] }}
      className='absolute inset-0'
      dpr={[1, 1.5]}
      frameloop={tabHidden ? 'never' : 'always'}
      gl={{ alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }}
    >
      <ParallaxRig>
        <BokehField
          key={lightweightRendering ? 'lightweight' : 'full'}
          count={lightweightRendering ? 40 : 64}
          surgeToken={surgeToken}
          tint={tint}
        />
      </ParallaxRig>
    </Canvas>
  );
}
