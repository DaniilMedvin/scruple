import { MeshPhysicalMaterial, MeshStandardMaterial } from 'three';

/** Цвета — токены из `docs/STYLES.md`: в сцене переменные CSS недоступны. */
export const MATERIALS = {
  Brass: new MeshStandardMaterial({ color: '#f0b45a', metalness: 1, roughness: 0.3 }),
  Umber: new MeshPhysicalMaterial({ color: '#4a1f08', roughness: 0.5, clearcoat: 0.6 }),
  Bone: new MeshPhysicalMaterial({ color: '#f4ece2', roughness: 0.45, clearcoat: 0.2 }),
  Powder: new MeshStandardMaterial({ color: '#f0b45a', roughness: 1 }),
};

export type MaterialName = keyof typeof MATERIALS;

export function isMaterialName(name: string): name is MaterialName {
  return name in MATERIALS;
}
