import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import { Mesh, type Object3D } from 'three';
import { isMaterialName, MATERIALS, type MaterialName } from './materials';

/**
 * Детали модели из Blender по именам. Копия нужна, чтобы предмет стоял в нескольких сценах,
 * материалы заменяются общими по имени.
 */
export function useModelParts<Name extends string>(
  path: string,
  names: readonly Name[],
  /** Какие материалы модели заменить другими. */
  swap?: Partial<Record<MaterialName, MaterialName>>,
): Record<Name, Object3D> {
  const { scene } = useGLTF(path, false, true);

  return useMemo(() => {
    const entries = names.map((name) => {
      const part = scene.getObjectByName(name)?.clone();
      if (!part) throw new Error(`В модели ${path} нет детали ${name}`);
      part.traverse((node) => {
        if (!(node instanceof Mesh)) return;
        const material: string = node.material.name;
        if (isMaterialName(material)) node.material = MATERIALS[swap?.[material] ?? material];
      });
      return [name, part];
    });
    return Object.fromEntries(entries) as Record<Name, Object3D>;
  }, [names, path, scene, swap]);
}
