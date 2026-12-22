import { Environment, Lightformer, PerspectiveCamera, View } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import type { Group, PerspectiveCamera as Camera } from 'three';
import { ErrorBoundary } from './ErrorBoundary';

const FIELD_OF_VIEW = 35;
const HALF_VIEW = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
const DEFAULT_LIFT = 0.12;

export interface SceneProps {
  onLoaded: () => void;
  signal?: string;
}

interface SceneViewProps extends Pick<SceneProps, 'onLoaded'> {
  trackRef: RefObject<HTMLElement | null>;
  /** Ширина и высота, которые должны поместиться в кадр. */
  fit: [width: number, height: number];
  /** Насколько камера выше предмета, в долях расстояния до него. */
  lift?: number;
  children: ReactNode;
}

type CameraProps = Pick<SceneViewProps, 'fit' | 'lift'>;

/** Держит предмет в кадре целиком: на узком экране камера отъезжает. */
function FittedCamera({ fit: [width, height], lift = DEFAULT_LIFT }: CameraProps) {
  const cameraRef = useRef<Camera>(null);

  useFrame(({ invalidate }) => {
    const camera = cameraRef.current;
    if (!camera) return;
    const distance = Math.max(height, width / camera.aspect) / 2 / HALF_VIEW;
    if (Math.abs(camera.position.z - distance) < 0.001) return;
    camera.position.set(0, distance * lift, distance);
    camera.lookAt(0, 0, 0);
    invalidate();
  });

  return <PerspectiveCamera ref={cameraRef} makeDefault fov={FIELD_OF_VIEW} />;
}

interface CompiledProps extends Pick<SceneProps, 'onLoaded'> {
  children: ReactNode;
}

/** Показывает предметы, когда шейдеры собраны в фоне: иначе первый кадр надолго занял бы страницу. */
function Compiled({ onLoaded, children }: CompiledProps) {
  const groupRef = useRef<Group>(null);
  const get = useThree((state) => state.get);

  useEffect(() => {
    let isActive = true;

    async function compile(group: Group) {
      const { gl, camera, scene, invalidate } = get();
      await gl.compileAsync(group, camera, scene);
      if (!isActive) return;
      group.visible = true;
      invalidate();
      onLoaded();
    }

    if (groupRef.current) void compile(groupRef.current);
    return () => {
      isActive = false;
    };
  }, [get, onLoaded]);

  return (
    <group ref={groupRef} visible={false}>
      {children}
    </group>
  );
}

/** Общие для всех сцен камера и свет: предметы стоят в одном мире. */
export function SceneView({ trackRef, fit, lift, onLoaded, children }: SceneViewProps) {
  return (
    <View ref={trackRef} className="absolute inset-0">
      <ErrorBoundary>
        <Suspense fallback={null}>
          <FittedCamera fit={fit} lift={lift} />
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
          <Compiled onLoaded={onLoaded}>{children}</Compiled>
        </Suspense>
      </ErrorBoundary>
    </View>
  );
}
