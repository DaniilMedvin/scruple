import { LatheGeometry, Vector2 } from 'three';
import { MATERIALS } from './materials';

function createLathe(profile: [radius: number, y: number][]) {
  return new LatheGeometry(
    profile.map(([radius, y]) => new Vector2(radius, y)),
    64,
  );
}

const BODY = createLathe([
  [0, -0.6],
  [0.78, -0.6],
  [0.83, -0.57],
  [0.85, -0.52],
  [0.85, 0.16],
  [0.82, 0.2],
  [0, 0.2],
]);

const LID = createLathe([
  [0, 0.22],
  [0.9, 0.22],
  [0.92, 0.24],
  [0.92, 0.5],
  [0.9, 0.55],
  [0.85, 0.57],
  [0.74, 0.57],
  [0.71, 0.55],
  [0, 0.55],
]);

/** Банка мази, центр в нуле, высота около 1,2. */
export function Jar() {
  return (
    <group>
      <mesh geometry={BODY} material={MATERIALS.Bone} />
      <mesh geometry={LID} material={MATERIALS.Brass} />
    </group>
  );
}
