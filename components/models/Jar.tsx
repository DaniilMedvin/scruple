import { LatheGeometry, Vector2 } from 'three';
import { LabelSheet } from './LabelSheet';
import { MATERIALS } from './materials';

const RIB_COUNT = 60;
const RIB_DEPTH = 0.022;
const LABEL_SCALE = 0.4;
const LABEL_RADIUS = 0.857;

function createLathe(profile: [radius: number, y: number][], segments = 64) {
  return new LatheGeometry(
    profile.map(([radius, y]) => new Vector2(radius, y)),
    segments,
  );
}

const BODY = createLathe([
  [0, -0.6],
  [0.72, -0.6],
  [0.79, -0.58],
  [0.835, -0.53],
  [0.85, -0.46],
  [0.85, 0.12],
  [0.83, 0.17],
  [0.76, 0.2],
  [0.74, 0.26],
  [0, 0.26],
]);

/** Крышка с насечкой: на боку каждая вторая точка утоплена. */
function createLid() {
  const lid = createLathe(
    [
      [0, 0.24],
      [0.86, 0.24],
      [0.9, 0.26],
      [0.9, 0.28],
      [0.92, 0.3],
      [0.92, 0.48],
      [0.9, 0.5],
      [0.89, 0.54],
      [0.85, 0.57],
      [0.76, 0.575],
      [0.73, 0.55],
      [0.4, 0.545],
      [0, 0.545],
    ],
    RIB_COUNT * 4,
  );
  const position = lid.getAttribute('position');
  for (let index = 0; index < position.count; index += 1) {
    const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
    const radius = Math.hypot(x, z);
    if (radius < 0.915) continue;
    const wave = 0.5 + 0.5 * Math.cos(Math.atan2(z, x) * RIB_COUNT);
    const scale = 1 - (RIB_DEPTH * wave) / radius;
    position.setXYZ(index, x * scale, y, z * scale);
  }
  lid.computeVertexNormals();
  return lid;
}

const LID = createLid();

/** Банка мази с этикеткой, центр в нуле, высота около 1,2. */
export function Jar() {
  return (
    <group>
      <mesh geometry={BODY} material={MATERIALS.Bone} />
      <mesh geometry={LID} material={MATERIALS.Brass} />
      <group position={[0, -0.17, LABEL_RADIUS]} scale={LABEL_SCALE}>
        <LabelSheet getCurvature={() => LABEL_SCALE / LABEL_RADIUS} />
      </group>
    </group>
  );
}
