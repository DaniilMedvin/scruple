import { LatheGeometry, Vector2 } from 'three';
import { MATERIALS } from './materials';

const ARC_STEPS = 10;

/** Половина капсулы: купол, прямая стенка и срез. */
function createHalf(radius: number, length: number) {
  const dome = Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
    const angle = (step / ARC_STEPS) * (Math.PI / 2);
    return new Vector2(radius * Math.sin(angle), length + radius * Math.cos(angle));
  });
  const edge = [new Vector2(radius, 0.03), new Vector2(radius - 0.03, 0), new Vector2(0, 0)];
  return new LatheGeometry([...dome, ...edge].reverse(), 40);
}

const LIGHT_HALF = createHalf(0.94, 0.9);
const DARK_HALF = createHalf(1, 0.9);

/** Капсула вдоль оси Y, радиус 1, длина 3,8. Тёмная половина находит на светлую. */
export function Capsule() {
  return (
    <group>
      <mesh geometry={DARK_HALF} material={MATERIALS.Umber} />
      <mesh geometry={LIGHT_HALF} material={MATERIALS.Bone} rotation-x={Math.PI} />
    </group>
  );
}
