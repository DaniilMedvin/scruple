import { MeshPhysicalMaterial, MeshStandardMaterial } from 'three';
import { GRAIN_TEXTURE } from './powder';

/** Цвета — токены из `docs/STYLES.md`: в сцене переменные CSS недоступны. */
export const MATERIALS = {
  Brass: new MeshStandardMaterial({ color: '#f0b45a', metalness: 1, roughness: 0.24 }),
  Umber: new MeshPhysicalMaterial({ color: '#4a1f08', roughness: 0.42, clearcoat: 0.5 }),
  Bone: new MeshPhysicalMaterial({ color: '#f4ece2', roughness: 0.38, clearcoat: 0.6 }),
  Glass: new MeshPhysicalMaterial({
    color: '#f6e3d2',
    roughness: 0.08,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  }),
  AmberGlass: new MeshPhysicalMaterial({
    color: '#a04a0c',
    roughness: 0.06,
    clearcoat: 1,
    transparent: true,
    opacity: 0.72,
  }),
  DarkLiquid: new MeshPhysicalMaterial({ color: '#6b2a06', roughness: 0.2 }),
  Liquid: new MeshPhysicalMaterial({ color: '#f0b45a', roughness: 0.15, clearcoat: 1 }),
  Powder: new MeshStandardMaterial({
    color: '#f0b45a',
    roughness: 1,
    bumpMap: GRAIN_TEXTURE,
    bumpScale: 3,
  }),
};

export type MaterialName = keyof typeof MATERIALS;

export function isMaterialName(name: string): name is MaterialName {
  return name in MATERIALS;
}
