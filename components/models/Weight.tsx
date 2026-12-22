import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import { Mesh } from 'three';
import { isMaterialName, MATERIALS } from './materials';

const MODEL = '/models/weight.glb';

/** Гирька со знаком ℈. Дно на нуле, высота 0,66. */
export function Weight() {
  const { scene } = useGLTF(MODEL, false, true);

  const weight = useMemo(() => {
    const copy = scene.clone();
    copy.traverse((node) => {
      if (!(node instanceof Mesh) || Array.isArray(node.material)) return;
      const name: string = node.material.name;
      if (isMaterialName(name)) node.material = MATERIALS[name];
    });
    return copy;
  }, [scene]);

  return <primitive object={weight} />;
}
