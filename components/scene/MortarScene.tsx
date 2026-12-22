import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { Object3D, type Group, type InstancedMesh, type Mesh } from 'three';
import { pinnedProgress, segment } from '@/lib/scroll';
import { MATERIALS } from '../models/materials';
import { SoftShadow } from '../models/SoftShadow';
import { useModelParts } from '../models/useModelParts';
import { SceneView, type SceneProps } from './SceneView';
import { useScrollProgress } from './useScrollProgress';

const PARTS = ['Mortar', 'Pestle'] as const;

const GRAIN_COUNT = 42;
const PORTIONS = 3;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const BOWL_FLOOR = -0.74;

const GRIND_TURNS = 3;
/** Куда повёрнут пестик в покое: рукоять опирается на край справа. */
const REST_ANGLE = Math.PI + 0.4;
const GRIND_TILT = 0.3;
const REST_TILT = 0.86;

interface Grain {
  hover: [x: number, y: number, z: number];
  /** Во сколько раз крупинка ближе к центру, когда упала. */
  gather: number;
  floor: number;
  fallStart: number;
  size: number;
}

/** Крупинки разложены по спирали: ровно, без случайных чисел и одинаково при каждой загрузке. */
const GRAINS: Grain[] = Array.from({ length: GRAIN_COUNT }, (_, index) => {
  const radius = 0.8 * Math.sqrt((index + 0.5) / GRAIN_COUNT);
  const angle = index * GOLDEN_ANGLE;
  const portion = index % PORTIONS;
  return {
    hover: [
      radius * Math.cos(angle),
      1.05 + portion * 0.32 + 0.14 * Math.sin(index * 2.4),
      radius * Math.sin(angle),
    ],
    gather: 0.75,
    floor: BOWL_FLOOR + 0.5 - radius * 0.4,
    fallStart: 0.2 + portion * 0.06 + (index / GRAIN_COUNT) * 0.03,
    size: 0.045 + 0.02 * Math.abs(Math.sin(index * 1.7)),
  };
});

const helper = new Object3D();

function placeGrains(mesh: InstancedMesh, progress: number) {
  GRAINS.forEach(({ hover: [x, y, z], gather, floor, fallStart, size }, index) => {
    const time = Math.min(1, Math.max(0, (progress - fallStart) / 0.08));
    const fall = time * time;
    const spread = 1 - (1 - gather) * fall;
    const ground = segment(progress, 0.52 + (index % 7) * 0.02, 0.66 + (index % 7) * 0.02);
    helper.position.set(x * spread, y + (floor - y) * fall, z * spread);
    helper.rotation.set(index, index * 2 + fall * 3, 0);
    helper.scale.setScalar(size * (1 - ground));
    helper.updateMatrix();
    mesh.setMatrixAt(index, helper.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

/** Горка растёт, пока падают крупинки, и разравнивается под пестиком. */
function placePowder(mesh: Mesh, progress: number) {
  const pile = segment(progress, 0.26, 0.45);
  const level = segment(progress, 0.52, 0.78);
  mesh.visible = pile > 0;
  mesh.position.y = BOWL_FLOOR - 0.02 + level * 0.3;
  mesh.scale.set(0.45 + 0.3 * pile + 0.17 * level, 0.5 * pile - 0.32 * level, 1);
  mesh.scale.z = mesh.scale.x;
}

function placePestle(turn: Group, lean: Group, progress: number) {
  const descent = segment(progress, 0.45, 0.53);
  const rest = segment(progress, 0.8, 0.92);
  const grind = Math.min(1, Math.max(0, (progress - 0.53) / 0.27));
  turn.visible = descent > 0;
  turn.rotation.y = REST_ANGLE + grind * GRIND_TURNS * 2 * Math.PI;
  lean.position.set(0.42 - 0.07 * rest, BOWL_FLOOR + 0.14 + (1 - descent) * 5, 0);
  lean.rotation.z = GRIND_TILT + (REST_TILT - GRIND_TILT) * rest;
}

function MortarObjects({ trackRef }: { trackRef: RefObject<HTMLElement | null> }) {
  const { Mortar: mortar, Pestle: pestle } = useModelParts('/models/mortar.glb', PARTS);
  const sceneRef = useRef<Group>(null);
  const grainsRef = useRef<InstancedMesh>(null);
  const powderRef = useRef<Mesh>(null);
  const turnRef = useRef<Group>(null);
  const leanRef = useRef<Group>(null);
  const progressRef = useScrollProgress(
    trackRef,
    (track) => {
      const section = track.closest('section') ?? track;
      return pinnedProgress(section.getBoundingClientRect(), window.innerHeight);
    },
    1,
  );

  useFrame(() => {
    const progress = progressRef.current;
    if (grainsRef.current) placeGrains(grainsRef.current, progress);
    if (powderRef.current) placePowder(powderRef.current, progress);
    if (turnRef.current && leanRef.current) {
      placePestle(turnRef.current, leanRef.current, progress);
    }
    // Камера «приближается»: проще чуть увеличить предмет
    sceneRef.current?.scale.setScalar(1 + 0.08 * segment(progress, 0.8, 1));
  });

  return (
    <group ref={sceneRef}>
      <group position-y={-1.5}>
        <SoftShadow radius={1.8} />
      </group>
      <primitive object={mortar} />
      <instancedMesh
        ref={grainsRef}
        args={[undefined, MATERIALS.Powder, GRAIN_COUNT]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 1]} />
      </instancedMesh>
      <mesh ref={powderRef} material={MATERIALS.Powder}>
        <sphereGeometry args={[1, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <group ref={turnRef}>
        <group ref={leanRef}>
          <primitive object={pestle} />
        </group>
      </group>
    </group>
  );
}

export default function MortarScene({ onLoaded }: SceneProps) {
  const trackRef = useRef<HTMLElement>(null);

  return (
    <SceneView trackRef={trackRef} fit={[4.2, 4.4]} lift={0.85} onLoaded={onLoaded}>
      <MortarObjects trackRef={trackRef} />
    </SceneView>
  );
}
