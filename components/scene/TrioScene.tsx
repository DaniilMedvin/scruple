import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import type { Group, PerspectiveCamera } from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { approach, passProgress, segment } from '@/lib/scroll';
import { BOTTLE_LABEL, BOTTLE_MODEL, BOTTLE_PARTS } from '../models/bottle';
import { Capsule } from '../models/Capsule';
import { Jar } from '../models/Jar';
import { LabelSheet } from '../models/LabelSheet';
import { useModelParts } from '../models/useModelParts';
import { isOnScreen } from './isOnScreen';
import { SceneView, type SceneProps } from './SceneView';
import { useScrollProgress } from './useScrollProgress';

const AMBER = { Glass: 'AmberGlass', Liquid: 'DarkLiquid' } as const;
const ITEM_COUNT = 3;
const TURN_TIME = 14;
const TURN_ANGLE = 0.55;
const BOB_TIME = 7;
const BOB_HEIGHT = 0.03;
const HOVER_LIFT = 0.16;
/** Предмет стоит над серединой своей колонки: доля половины экрана. */
const COLUMN_OFFSET = 0.62;
const MAX_DELTA = 1 / 30;

function AmberBottle() {
  const parts = useModelParts(BOTTLE_MODEL, BOTTLE_PARTS, AMBER);

  return (
    <group scale={0.82} position-y={-0.32}>
      <primitive object={parts.Liquid} />
      <primitive object={parts.Pipette} />
      <primitive object={parts.Glass} />
      <primitive object={parts.Cap} />
      <group rotation-y={BOTTLE_LABEL.turn}>
        <group position={BOTTLE_LABEL.position} scale={BOTTLE_LABEL.scale}>
          <LabelSheet getCurvature={() => BOTTLE_LABEL.curvature} />
        </group>
      </group>
    </group>
  );
}

interface TrioObjectsProps {
  trackRef: RefObject<HTMLElement | null>;
  signal?: string;
}

function TrioObjects({ trackRef, signal }: TrioObjectsProps) {
  const isReduced = useReducedMotion();
  const invalidate = useThree((state) => state.invalidate);
  const itemsRef = useRef<Group>(null);
  const timeRef = useRef(0);
  const liftsRef = useRef(Array.from({ length: ITEM_COUNT }, () => 0));
  const progressRef = useScrollProgress(
    trackRef,
    (track) => passProgress(track.getBoundingClientRect(), window.innerHeight),
    0.5,
  );

  useEffect(() => invalidate(), [invalidate, signal]);

  useFrame(({ camera }, delta) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.min(delta, MAX_DELTA);
    if (!isReduced && isOnScreen(track)) {
      timeRef.current += step;
      invalidate();
    }

    const { aspect, fov, position } = camera as PerspectiveCamera;
    const halfWidth = Math.tan((fov * Math.PI) / 360) * position.z * aspect;

    itemsRef.current?.children.forEach((item, index) => {
      const rise = segment(progressRef.current, 0.1 + index * 0.1, 0.3 + index * 0.1);
      const bob = Math.sin((timeRef.current / BOB_TIME + index / ITEM_COUNT) * 2 * Math.PI);
      const liftTarget = !isReduced && signal === String(index) ? HOVER_LIFT : 0;
      const lift = approach(liftsRef.current[index] ?? 0, liftTarget, step / 4);
      liftsRef.current[index] = lift;

      item.position.x = (index - 1) * halfWidth * COLUMN_OFFSET;
      item.position.y = -3.6 * (1 - rise) + bob * BOB_HEIGHT + lift;
      // Не полный оборот: капсула с торца выглядит шаром, а этикетки смотрят на зрителя
      item.rotation.y =
        TURN_ANGLE * Math.sin((timeRef.current / TURN_TIME + index / ITEM_COUNT) * 2 * Math.PI);
    });
  });

  return (
    <group ref={itemsRef}>
      <group>
        <group rotation-z={-0.9} scale={0.44}>
          <Capsule />
        </group>
      </group>
      <group>
        <Jar />
      </group>
      <group>
        <AmberBottle />
      </group>
    </group>
  );
}

export default function TrioScene({ onLoaded, signal }: SceneProps) {
  const trackRef = useRef<HTMLElement>(null);

  return (
    <SceneView trackRef={trackRef} fit={[7, 3.2]} lift={0.2} wall={1.5} onLoaded={onLoaded}>
      <TrioObjects trackRef={trackRef} signal={signal} />
    </SceneView>
  );
}
