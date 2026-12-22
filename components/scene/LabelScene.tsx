import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { MathUtils, type Group } from 'three';
import { passProgress, segment } from '@/lib/scroll';
import { BOTTLE_LABEL, BOTTLE_MODEL, BOTTLE_PARTS } from '../models/bottle';
import { LabelSheet } from '../models/LabelSheet';
import { useModelParts } from '../models/useModelParts';
import { SceneView, type SceneProps } from './SceneView';
import { useScrollProgress } from './useScrollProgress';

const BOTTLE_SCALE = 0.72;
const BOTTLE_Y = -0.39 * BOTTLE_SCALE;
const AMBER = { Glass: 'AmberGlass', Liquid: 'DarkLiquid' } as const;
const { lerp } = MathUtils;

function LabelObjects({ trackRef }: { trackRef: RefObject<HTMLElement | null> }) {
  const parts = useModelParts(BOTTLE_MODEL, BOTTLE_PARTS, AMBER);
  const bottleRef = useRef<Group>(null);
  const labelRef = useRef<Group>(null);
  const progressRef = useScrollProgress(
    trackRef,
    (track) => passProgress(track.getBoundingClientRect(), window.innerHeight),
    1,
  );

  // Разворот заканчивается, пока сцена целиком на экране, дальше этикетку можно читать
  const getUnroll = () => segment(progressRef.current, 0.3, 0.52);

  useFrame(() => {
    const unroll = getUnroll();
    // Флакон ждёт, пока лист раскроется: раньше края прошли бы сквозь стекло
    bottleRef.current?.position.setZ(-2.4 * segment(unroll, 0.3, 1));
    const [, y, z] = BOTTLE_LABEL.position;
    const turn = BOTTLE_LABEL.turn * (1 - unroll);
    // Лист остаётся перед флаконом, пока тот не отошёл
    const distance = z * BOTTLE_SCALE * (1 - segment(unroll, 0.6, 1));
    labelRef.current?.rotation.set(0, turn, 0);
    labelRef.current?.position.set(
      Math.sin(turn) * distance,
      lerp(BOTTLE_Y + y * BOTTLE_SCALE, 0, unroll),
      Math.cos(turn) * distance,
    );
    labelRef.current?.scale.setScalar(lerp(BOTTLE_LABEL.scale * BOTTLE_SCALE, 1, unroll));
  });

  return (
    <>
      <group ref={bottleRef} position-y={BOTTLE_Y} scale={BOTTLE_SCALE}>
        <primitive object={parts.Liquid} />
        <primitive object={parts.Pipette} />
        <primitive object={parts.Glass} />
        <primitive object={parts.Cap} />
      </group>
      <group ref={labelRef}>
        <LabelSheet getCurvature={() => BOTTLE_LABEL.curvature * (1 - getUnroll())} />
      </group>
    </>
  );
}

export default function LabelScene({ onLoaded }: SceneProps) {
  const trackRef = useRef<HTMLElement>(null);

  return (
    <SceneView trackRef={trackRef} fit={[4.4, 2.2]} lift={0} wall={3.4} onLoaded={onLoaded}>
      <LabelObjects trackRef={trackRef} />
    </SceneView>
  );
}
