import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { heroProgress } from '@/lib/scroll';
import { Weight } from '../models/Weight';
import { SceneView, type SceneProps } from './SceneView';
import { useScrollProgress } from './useScrollProgress';

function HeroObjects({ trackRef }: { trackRef: RefObject<HTMLElement | null> }) {
  const groupRef = useRef<Group>(null);
  const progress = useScrollProgress(trackRef, (box) => heroProgress(box, window.scrollY), 0);

  useFrame(() => {
    if (groupRef.current) groupRef.current.rotation.y = progress.current * Math.PI;
  });

  return (
    <group ref={groupRef} position-y={-0.33}>
      <Weight />
    </group>
  );
}

export default function HeroScene({ onLoaded }: SceneProps) {
  const trackRef = useRef<HTMLElement>(null);

  return (
    <SceneView trackRef={trackRef} fit={[1, 1.1]} onLoaded={onLoaded}>
      <HeroObjects trackRef={trackRef} />
    </SceneView>
  );
}
