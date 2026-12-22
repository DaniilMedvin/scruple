import { CanvasTexture } from 'three';

const TEXTURE_SIZE = 128;

function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;
  const context = canvas.getContext('2d');
  const center = TEXTURE_SIZE / 2;
  if (context) {
    const gradient = context.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, 'rgb(42 21 9 / 0.55)');
    gradient.addColorStop(0.5, 'rgb(42 21 9 / 0.25)');
    gradient.addColorStop(1, 'rgb(42 21 9 / 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  }
  return new CanvasTexture(canvas);
}

const SHADOW_TEXTURE = createShadowTexture();

/** Тень-пятно под предметом: дешевле настоящей тени. */
export function SoftShadow({ radius }: { radius: number }) {
  return (
    <mesh rotation-x={-Math.PI / 2} scale={radius * 2}>
      <planeGeometry />
      <meshBasicMaterial map={SHADOW_TEXTURE} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
