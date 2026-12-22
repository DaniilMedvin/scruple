interface BackdropProps {
  /** Высота пола, без неё предметы парят перед стеной. */
  floor?: number;
  /** Насколько стена позади предмета. */
  wall: number;
}

const SIZE = 40;
const SHADOW_COLOR = '#1c0a02';

/** Прозрачные пол и стена: видны только тени на них, сам фон рисует CSS. */
export function Backdrop({ floor, wall }: BackdropProps) {
  return (
    <>
      <mesh position-z={-wall} receiveShadow>
        <planeGeometry args={[SIZE, SIZE]} />
        <shadowMaterial color={SHADOW_COLOR} opacity={0.5} />
      </mesh>
      {floor !== undefined && (
        <mesh position={[0, floor, SIZE / 2 - wall]} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[SIZE, SIZE]} />
          <shadowMaterial color={SHADOW_COLOR} opacity={0.6} />
        </mesh>
      )}
    </>
  );
}
