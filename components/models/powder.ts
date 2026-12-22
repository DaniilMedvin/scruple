import { DataTexture, RepeatWrapping, SphereGeometry } from 'three';

const TEXTURE_SIZE = 128;

/** Зерно порошка: псевдослучайное, но одинаковое при каждой загрузке. */
function createGrainTexture() {
  const pixels = new Uint8Array(TEXTURE_SIZE * TEXTURE_SIZE * 4);
  let seed = 7;
  for (let index = 0; index < pixels.length; index += 4) {
    seed = (seed * 16807) % 2147483647;
    pixels.fill(seed % 256, index, index + 3);
    pixels[index + 3] = 255;
  }
  const texture = new DataTexture(pixels, TEXTURE_SIZE, TEXTURE_SIZE);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(5, 2);
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** Горка с неровной поверхностью: гладкий купол выглядит диском. */
function createHeap() {
  const heap = new SphereGeometry(1, 72, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const position = heap.getAttribute('position');
  for (let index = 0; index < position.count; index += 1) {
    const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
    const bumps =
      Math.sin(x * 7 + z * 3) * Math.cos(z * 8 - x * 2) + 0.5 * Math.sin(x * 15 - z * 13);
    position.setY(index, y * (1 + 0.13 * bumps));
  }
  heap.computeVertexNormals();
  return heap;
}

export const GRAIN_TEXTURE = createGrainTexture();
export const POWDER_HEAP = createHeap();
