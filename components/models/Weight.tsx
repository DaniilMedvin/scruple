import { useModelParts } from './useModelParts';

const PARTS = ['Weight'] as const;

/** Гирька со знаком ℈. Дно на нуле, высота 0,66. */
export function Weight() {
  const { Weight: weight } = useModelParts('/models/weight.glb', PARTS);
  return <primitive object={weight} />;
}
