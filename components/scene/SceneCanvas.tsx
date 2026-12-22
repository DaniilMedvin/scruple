import { View } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { NeutralToneMapping } from 'three';

interface SceneCanvasProps {
  onContextLost: () => void;
}

function CanvasEvents({ onContextLost }: SceneCanvasProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);

  // Кадры рисуются только по запросу: при прокрутке и во время движения в сцене
  useEffect(() => {
    const handleScroll = () => invalidate();
    window.addEventListener('scroll', handleScroll, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      canvas.removeEventListener('webglcontextlost', onContextLost);
    };
  }, [canvas, invalidate, onContextLost]);

  return null;
}

/** Один невидимый холст на всю страницу: сцены рисуются на нём по очереди, см. SceneOutput. */
export default function SceneCanvas({ onContextLost }: SceneCanvasProps) {
  const maxDpr = window.matchMedia('(pointer: coarse)').matches ? 1.5 : 2;

  return (
    <div aria-hidden="true" className="pointer-events-none invisible fixed inset-x-0 top-0 h-lvh">
      <Canvas
        frameloop="demand"
        shadows="percentage"
        dpr={[1, maxDpr]}
        gl={{ toneMapping: NeutralToneMapping, localClippingEnabled: true }}
        resize={{ scroll: false }}
        style={{ pointerEvents: 'none' }}
      >
        <CanvasEvents onContextLost={onContextLost} />
        <View.Port />
      </Canvas>
    </div>
  );
}
