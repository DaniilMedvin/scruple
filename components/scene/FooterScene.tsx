import { useRef, type RefObject } from 'react';
import { passProgress, segment } from '@/lib/scroll';
import { Scales } from '../models/Scales';
import { SceneView, type SceneProps } from './SceneView';
import { useScrollProgress } from './useScrollProgress';

const SWING_ANGLE = (12 * Math.PI) / 180;
const SWING_COUNT = 2.5;

function FooterScales({ trackRef }: { trackRef: RefObject<HTMLElement | null> }) {
  const progress = useScrollProgress(
    trackRef,
    (track) => passProgress(track.getBoundingClientRect(), window.innerHeight),
    1,
  );

  /** Прокрутка гасит качание: к 0,6 коромысло стоит ровно. */
  function getTilt(): number {
    const calm = segment(progress.current, 0, 0.6);
    return SWING_ANGLE * (1 - calm) * Math.cos(calm * SWING_COUNT * 2 * Math.PI);
  }

  return (
    <group position-y={-2.15}>
      <Scales getTilt={getTilt} />
    </group>
  );
}

export default function FooterScene({ onLoaded }: SceneProps) {
  const trackRef = useRef<HTMLElement>(null);

  return (
    <SceneView trackRef={trackRef} fit={[6.6, 3.7]} onLoaded={onLoaded}>
      <FooterScales trackRef={trackRef} />
    </SceneView>
  );
}
