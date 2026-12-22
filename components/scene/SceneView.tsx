import { Environment, Lightformer, PerspectiveCamera, View } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Mesh, MeshStandardMaterial, type Group, type PerspectiveCamera as Camera } from 'three';
import { Backdrop } from './Backdrop';
import { ErrorBoundary } from './ErrorBoundary';
import { SceneOutput } from './SceneOutput';

const FIELD_OF_VIEW = 35;
const HALF_VIEW = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
const DEFAULT_LIFT = 0.12;
const DEFAULT_WALL = 2.6;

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
  /** Высота пола, на который падают тени. */
  floor?: number;
  /** Насколько стена с тенями позади предмета. */
  wall?: number;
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

/** Плотные предметы отбрасывают тени друг на друга, стекло — нет. */
function enableShadows(group: Group) {
  group.traverse((node) => {
    if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return;
    node.receiveShadow = !node.material.transparent;
    node.castShadow = !node.material.transparent;
  });
}

/** Показывает предметы, когда шейдеры собраны в фоне: иначе первый кадр надолго занял бы страницу. */
function Compiled({ onLoaded, children }: CompiledProps) {
  const groupRef = useRef<Group>(null);
  const get = useThree((state) => state.get);

  useEffect(() => {
    let isActive = true;

    async function compile(group: Group) {
      const { gl, camera, scene, invalidate } = get();
      enableShadows(group);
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
export function SceneView({
  trackRef,
  fit,
  lift,
  floor,
  wall = DEFAULT_WALL,
  onLoaded,
  children,
}: SceneViewProps) {
  return (
    // View держит камеру и предметы сцены отдельно от других, рисует за него SceneOutput
    <View
      ref={trackRef}
      as="canvas"
      visible={false}
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <ErrorBoundary>
        <Suspense fallback={null}>
          <SceneOutput trackRef={trackRef} />
          <FittedCamera fit={fit} lift={lift} />
          {/* Главный свет сбоку: одна сторона предмета светлая, другая уходит в тень */}
          <directionalLight
            position={[-4.5, 6, 5]}
            intensity={3.4}
            color="#fff0dc"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-radius={5}
            shadow-normalBias={0.03}
          >
            <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.5, 20]} />
          </directionalLight>
          {/* Контровой: отделяет тёмный край от фона */}
          <directionalLight position={[5, 3, -4]} intensity={4} color="#ffb066" />
          <Environment resolution={128} frames={1}>
            {/* Отсвет охры: без него низ латунных предметов чёрный */}
            <color attach="background" args={['#5e260e']} />
            <Lightformer position={[-4, 3, 3]} scale={[3, 5, 1]} intensity={3} />
            <Lightformer position={[5, 1, 1]} scale={[1, 6, 1]} intensity={2} color="#ffc58a" />
            <Lightformer position={[0, 5, -1]} scale={[7, 4, 1]} intensity={1.6} />
          </Environment>
          <Backdrop floor={floor} wall={wall} />
          <Compiled onLoaded={onLoaded}>{children}</Compiled>
        </Suspense>
      </ErrorBoundary>
    </View>
  );
}
