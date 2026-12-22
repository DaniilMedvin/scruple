import { useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { approach, heroProgress, segment } from '@/lib/scroll';
import { Scales } from '../models/Scales';
import { SceneView, type SceneProps } from './SceneView';
import { useScrollProgress } from './useScrollProgress';

const DEGREE = Math.PI / 180;
const SWING_ANGLE = 12 * DEGREE;
const SWING_TIME = 3.5;
const SWING_PERIOD = 1.4;
const POINTER_ANGLE = 3 * DEGREE;
const SCROLL_ANGLE = 14 * DEGREE;
const MAX_DELTA = 1 / 30;

/** Качание после загрузки: затухает к концу `SWING_TIME` ровно до нуля. */
function getSwing(time: number): number {
  const rest = 1 - Math.min(1, time / SWING_TIME);
  return SWING_ANGLE * rest * rest * Math.cos((time / SWING_PERIOD) * 2 * Math.PI);
}

function HeroScales({ trackRef }: { trackRef: RefObject<HTMLElement | null> }) {
  const isReduced = useReducedMotion();
  const invalidate = useThree((state) => state.invalidate);
  const progress = useScrollProgress(
    trackRef,
    (track) => heroProgress(track.getBoundingClientRect(), window.scrollY),
    0,
  );
  const timeRef = useRef(0);
  const pointerTargetRef = useRef(0);
  const pointerRef = useRef(0);

  useEffect(() => {
    if (isReduced || !window.matchMedia('(hover: hover)').matches) return;

    function handleMove(event: PointerEvent) {
      if (window.scrollY > window.innerHeight) return;
      pointerTargetRef.current = ((event.clientX / window.innerWidth) * 2 - 1) * POINTER_ANGLE;
      invalidate();
    }

    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [invalidate, isReduced]);

  function getTilt(delta: number): number {
    if (isReduced) return 0;

    const step = Math.min(delta, MAX_DELTA);
    timeRef.current += step;
    // Курсор догоняем втрое медленнее прокрутки: весы тяжёлые
    pointerRef.current = approach(pointerRef.current, pointerTargetRef.current, step / 3);
    const isMoving =
      timeRef.current < SWING_TIME || pointerRef.current !== pointerTargetRef.current;
    if (isMoving) invalidate();

    const scrollTilt = segment(progress.current, 0, 0.6) * SCROLL_ANGLE;
    return getSwing(timeRef.current) + pointerRef.current + scrollTilt;
  }

  return (
    <group position-y={-1.95}>
      <Scales getTilt={getTilt} />
    </group>
  );
}

export default function HeroScene({ onLoaded }: SceneProps) {
  const trackRef = useRef<HTMLElement>(null);

  return (
    <SceneView trackRef={trackRef} fit={[6.6, 5]} floor={-1.95} onLoaded={onLoaded}>
      <HeroScales trackRef={trackRef} />
    </SceneView>
  );
}
