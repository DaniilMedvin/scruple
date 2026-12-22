import { useFrame } from '@react-three/fiber';
import { useRef, type ReactNode, type RefObject } from 'react';
import { LatheGeometry, Vector2, type Group } from 'three';
import { Capsule } from './Capsule';
import { MATERIALS } from './materials';
import { SoftShadow } from './SoftShadow';
import { Weight } from './Weight';

const BEAM_HEIGHT = 3.5;
const HALF_BEAM = 1.95;
const PAN_DROP = 1.75;
const PAN_RADIUS = 0.78;
const PAN_FLOOR = -0.14;
const RING_RADIUS = 0.07;
const RING_DROP = 0.14;
const THREAD_TOP = -RING_DROP - RING_RADIUS;
const THREAD_LENGTH = Math.hypot(PAN_DROP + THREAD_TOP, PAN_RADIUS);
const THREAD_ANGLE = Math.atan(PAN_RADIUS / (PAN_DROP + THREAD_TOP));

function createLathe(profile: [radius: number, y: number][], segments = 64) {
  return new LatheGeometry(
    profile.map(([radius, y]) => new Vector2(radius, y)),
    segments,
  );
}

const PAN = createLathe([
  [0, -0.17],
  [0.5, -0.17],
  [0.7, -0.09],
  [0.8, 0.01],
  [0.8, 0.03],
  [0.77, 0.03],
  [0.68, -0.06],
  [0.49, PAN_FLOOR],
  [0, PAN_FLOOR],
]);

const HALF_BEAM_PROFILE: [radius: number, y: number][] = [
  [0.13, 0],
  [0.125, 0.12],
  [0.095, 0.24],
  [0.085, 0.4],
  [0.07, 1],
  [0.045, HALF_BEAM - 0.16],
  [0.045, HALF_BEAM - 0.09],
  [0.075, HALF_BEAM - 0.05],
  [0.085, HALF_BEAM],
  [0.07, HALF_BEAM + 0.05],
  [0.035, HALF_BEAM + 0.08],
  [0, HALF_BEAM + 0.085],
];

/** Круглое коромысло: сужается к концам и заканчивается шариками. */
const BEAM = createLathe([
  ...HALF_BEAM_PROFILE.slice(1)
    .reverse()
    .map(([radius, y]): [number, number] => [radius, -y]),
  ...HALF_BEAM_PROFILE,
]);

const BASE = createLathe([
  [0, 0],
  [1.13, 0],
  [1.15, 0.02],
  [1.15, 0.08],
  [1.12, 0.11],
  [1.02, 0.12],
  [1, 0.17],
  [0.97, 0.2],
  [0.3, 0.22],
  [0.16, 0.3],
  [0.1, 0.45],
  [0.07, BEAM_HEIGHT],
]);

function Pan({ panRef, children }: { panRef: RefObject<Group | null>; children: ReactNode }) {
  return (
    <group ref={panRef}>
      <mesh position-y={-RING_DROP} material={MATERIALS.Brass}>
        <torusGeometry args={[RING_RADIUS, 0.016, 10, 28]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[(side * PAN_RADIUS) / 2, (THREAD_TOP - PAN_DROP) / 2, 0]}
          rotation-z={side * THREAD_ANGLE}
          material={MATERIALS.Brass}
        >
          <cylinderGeometry args={[0.014, 0.014, THREAD_LENGTH, 6]} />
        </mesh>
      ))}
      <group position-y={-PAN_DROP}>
        <mesh geometry={PAN} material={MATERIALS.Brass} />
        <group position-y={PAN_FLOOR}>{children}</group>
      </group>
    </group>
  );
}

interface ScalesProps {
  /** Наклон коромысла в радианах, плюс — правая чаша ниже. Вызывается каждый кадр. */
  getTilt: (delta: number) => number;
}

/** Весы: слева гирька ℈, справа капсула. Основание на нуле, высота около 3,7. */
export function Scales({ getTilt }: ScalesProps) {
  const beamRef = useRef<Group>(null);
  const leftRef = useRef<Group>(null);
  const rightRef = useRef<Group>(null);

  useFrame((_, delta) => {
    const tilt = getTilt(delta);
    const x = HALF_BEAM * Math.cos(tilt);
    const y = HALF_BEAM * Math.sin(tilt);
    if (beamRef.current) beamRef.current.rotation.z = -tilt;
    // Чаши не вложены в коромысло: так они всегда висят вертикально
    leftRef.current?.position.set(-x, BEAM_HEIGHT + y, 0);
    rightRef.current?.position.set(x, BEAM_HEIGHT - y, 0);
  });

  return (
    <group>
      <SoftShadow radius={1.9} />
      <mesh geometry={BASE} material={MATERIALS.Brass} />
      <group ref={beamRef} position-y={BEAM_HEIGHT}>
        <mesh geometry={BEAM} material={MATERIALS.Brass} rotation-z={-Math.PI / 2} />
        <mesh material={MATERIALS.Brass} position-y={0.06}>
          <sphereGeometry args={[0.16, 32, 24]} />
        </mesh>
      </group>
      <Pan panRef={leftRef}>
        <group scale={1.2}>
          <Weight />
        </group>
      </Pan>
      <Pan panRef={rightRef}>
        <group position-y={0.17} rotation-z={Math.PI / 2} scale={0.17}>
          <Capsule />
        </group>
      </Pan>
    </group>
  );
}
