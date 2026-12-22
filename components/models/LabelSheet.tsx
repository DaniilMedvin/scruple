import { useFrame } from '@react-three/fiber';
import { use, useRef } from 'react';
import { BackSide, type Mesh, type PlaneGeometry } from 'three';
import { getLabelTexture } from './labelTexture';

const WIDTH = 4;
const HEIGHT = 1.6;
const SEGMENTS = 72;

/** Лист 4 × 1,6 изгибается по дуге: `curvature` = 1 / радиус, 0 — плоский. */
function bendSheet(geometry: PlaneGeometry, curvature: number) {
  const position = geometry.attributes.position;
  if (!position) return;
  for (let index = 0; index < position.count; index += 1) {
    const x = ((index % (SEGMENTS + 1)) / SEGMENTS - 0.5) * WIDTH;
    if (curvature < 0.001) {
      position.setX(index, x);
      position.setZ(index, 0);
    } else {
      position.setX(index, Math.sin(x * curvature) / curvature);
      position.setZ(index, (Math.cos(x * curvature) - 1) / curvature);
    }
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
}

export function LabelSheet({ getCurvature }: { getCurvature: () => number }) {
  const texture = use(getLabelTexture());
  const geometryRef = useRef<PlaneGeometry>(null);
  const backRef = useRef<Mesh>(null);
  const curvatureRef = useRef<number | null>(null);

  useFrame(() => {
    const curvature = getCurvature();
    if (!geometryRef.current || curvature === curvatureRef.current) return;
    curvatureRef.current = curvature;
    if (backRef.current) backRef.current.geometry = geometryRef.current;
    bendSheet(geometryRef.current, curvature);
  });

  return (
    <>
      <mesh frustumCulled={false}>
        <planeGeometry ref={geometryRef} args={[WIDTH, HEIGHT, SEGMENTS, 1]} />
        <meshStandardMaterial map={texture} roughness={0.9} />
      </mesh>
      {/* Обратная сторона — та же форма без текста */}
      <mesh ref={backRef} frustumCulled={false}>
        <meshStandardMaterial color="#f4ece2" roughness={0.9} side={BackSide} />
      </mesh>
    </>
  );
}
