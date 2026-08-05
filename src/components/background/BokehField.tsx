import * as THREE from 'three';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';

const DISC_COLORS = ['#247ba0', '#246a73', '#368f8b', '#70c1b3', '#247ba0', '#368f8b', '#ffe066', '#f25f5c', '#ddbea8'];

interface Disc {
  ampX: number;
  ampY: number;
  depth: number;
  phaseX: number;
  phaseY: number;
  pulseSpeed: number;
  scale: number;
  speedX: number;
  speedY: number;
  x: number;
  y: number;
  z: number;
}

function makeDiscTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the bokeh texture.');

  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.65)');
  gradient.addColorStop(0.85, 'rgba(255, 255, 255, 0.12)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

function createSeededRandom(seed: number): () => number {
  let state = seed;

  return () => {
    state += 0x6d2b79f5;
    let result = state;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function createFieldData(count: number): { colors: THREE.Color[]; discs: Disc[] } {
  const colors: THREE.Color[] = [];
  const discs: Disc[] = [];
  const random = createSeededRandom(count);

  for (let index = 0; index < count; index += 1) {
    const z = -10 + random() * 8;
    const depth = (z + 10) / 8;
    discs.push({
      ampX: 0.5 + random() * 1.2,
      ampY: 0.4 + random(),
      depth,
      phaseX: random() * Math.PI * 2,
      phaseY: random() * Math.PI * 2,
      pulseSpeed: 0.05 + random() * 0.1,
      scale: (2.6 - depth * 1.8) * (0.7 + random() * 0.6),
      speedX: 0.02 + random() * 0.06,
      speedY: 0.02 + random() * 0.06,
      x: (random() * 2 - 1) * 14,
      y: (random() * 2 - 1) * 8,
      z
    });
    const color = new THREE.Color(DISC_COLORS[Math.floor(random() * DISC_COLORS.length)]);
    color.multiplyScalar(0.3 + depth * 0.55);
    colors.push(color);
  }

  return { colors, discs };
}

interface BokehFieldProps {
  count: number;
  surgeToken: string;
  tint: string | null;
}

export default function BokehField({ count, surgeToken, tint }: BokehFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const elapsedRef = useRef(0);
  const surgeRef = useRef(0);
  const initialSurgeToken = useRef(surgeToken);
  const colorsSettledRef = useRef(true);
  const [dummy] = useState(() => new THREE.Object3D());
  const [texture] = useState(makeDiscTexture);
  const [{ colors, discs }] = useState(() => createFieldData(count));
  const [currentColors] = useState(() => colors.map((color) => color.clone()));
  const [targetColors] = useState(() => colors.map((color) => color.clone()));

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let index = 0; index < colors.length; index += 1) {
      mesh.setColorAt(index, colors[index]);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [colors]);

  useEffect(() => {
    const tintColor = tint ? new THREE.Color(tint) : null;

    for (let index = 0; index < colors.length; index += 1) {
      targetColors[index].copy(colors[index]);
      if (tintColor && index % 5 < 3) {
        const dimmedTint = tintColor.clone().multiplyScalar(0.3 + discs[index].depth * 0.55);
        targetColors[index].lerp(dimmedTint, 0.3 + discs[index].depth * 0.3);
      }
    }
    colorsSettledRef.current = false;
  }, [colors, discs, targetColors, tint]);

  useEffect(() => {
    if (initialSurgeToken.current === surgeToken) return;
    initialSurgeToken.current = surgeToken;
    surgeRef.current = 1;
  }, [surgeToken]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const clampedDelta = Math.min(delta, 0.1);
    surgeRef.current *= Math.exp(-clampedDelta * 4);
    const surge = surgeRef.current < 0.01 ? 0 : surgeRef.current;
    elapsedRef.current += clampedDelta * (1 + surge * 5);
    const pulseAmplitude = 0.08 * (1 + surge * 1.5);
    const elapsed = elapsedRef.current;

    for (let index = 0; index < discs.length; index += 1) {
      const disc = discs[index];
      dummy.position.set(
        disc.x + Math.sin(elapsed * disc.speedX + disc.phaseX) * disc.ampX,
        disc.y + Math.cos(elapsed * disc.speedY + disc.phaseY) * disc.ampY,
        disc.z
      );
      dummy.scale.setScalar(disc.scale * (1 + Math.sin(elapsed * disc.pulseSpeed + disc.phaseX) * pulseAmplitude));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    if (!colorsSettledRef.current) {
      const alpha = 1 - Math.exp(-clampedDelta * 2.5);
      let maximumDeltaSquared = 0;

      for (let index = 0; index < currentColors.length; index += 1) {
        currentColors[index].lerp(targetColors[index], alpha);
        const redDelta = currentColors[index].r - targetColors[index].r;
        const greenDelta = currentColors[index].g - targetColors[index].g;
        const blueDelta = currentColors[index].b - targetColors[index].b;
        maximumDeltaSquared = Math.max(
          maximumDeltaSquared,
          redDelta * redDelta + greenDelta * greenDelta + blueDelta * blueDelta
        );
        mesh.setColorAt(index, currentColors[index]);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      if (maximumDeltaSquared < 0.000001) colorsSettledRef.current = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, discs.length]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        map={texture}
        opacity={0.55}
        toneMapped={false}
        transparent
      />
    </instancedMesh>
  );
}
