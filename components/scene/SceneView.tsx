import { Environment, Lightformer, PerspectiveCamera, View } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import type { PerspectiveCamera as Camera } from 'three';
import { ErrorBoundary } from './ErrorBoundary';

const FIELD_OF_VIEW = 35;
const HALF_VIEW = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
const CAMERA_LIFT = 0.12;

export interface SceneProps {
  onLoaded: () => void;
}

interface SceneViewProps extends SceneProps {
  trackRef: RefObject<HTMLElement | null>;
  /** Ширина и высота, которые должны поместиться в кадр. */
  fit: [width: number, height: number];
  children: ReactNode;
}

/** Держит предмет в кадре целиком: на узком экране камера отъезжает. */
function FittedCamera({ fit: [width, height] }: Pick<SceneViewProps, 'fit'>) {
  const cameraRef = useRef<Camera>(null);

  useFrame(({ invalidate }) => {
    const camera = cameraRef.current;
    if (!camera) return;
    const distance = Math.max(height, width / camera.aspect) / 2 / HALF_VIEW;
    if (Math.abs(camera.position.z - distance) < 0.001) return;
    camera.position.set(0, distance * CAMERA_LIFT, distance);
    camera.lookAt(0, 0, 0);
    invalidate();
  });

  return <PerspectiveCamera ref={cameraRef} makeDefault fov={FIELD_OF_VIEW} />;
}

function LoadedSignal({ onLoaded }: SceneProps) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
    onLoaded();
  }, [invalidate, onLoaded]);

  return null;
}

/** Общие для всех сцен камера и свет: предметы стоят в одном мире. */
export function SceneView({ trackRef, fit, onLoaded, children }: SceneViewProps) {
  return (
    <View ref={trackRef} className="absolute inset-0">
      <ErrorBoundary>
        <Suspense fallback={null}>
          <FittedCamera fit={fit} />
          <directionalLight position={[-3, 4, 5]} intensity={2.2} />
          <directionalLight position={[4, 3, -4]} intensity={3} color="#ffd9b0" />
          <Environment resolution={128} frames={1}>
            {/* Отсвет охры: без него низ латунных предметов чёрный */}
            <color attach="background" args={['#7a3a14']} />
            <Lightformer position={[-4, 3, 3]} scale={[4, 6, 1]} intensity={2.5} />
            <Lightformer position={[5, 1, 2]} scale={[2, 6, 1]} intensity={1.2} />
            <Lightformer position={[0, 5, -2]} scale={[8, 3, 1]} intensity={1.5} />
            <Lightformer position={[0, 0, 6]} scale={[10, 6, 1]} intensity={0.3} />
          </Environment>
          {children}
          <LoadedSignal onLoaded={onLoaded} />
        </Suspense>
      </ErrorBoundary>
    </View>
  );
}
