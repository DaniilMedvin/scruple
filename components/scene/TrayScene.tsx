import { RoundedBox } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import { Plane, Vector3, type Group } from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { approach } from '@/lib/scroll';
import { MATERIALS } from '../models/materials';
import { SoftShadow } from '../models/SoftShadow';
import { isOnScreen } from './isOnScreen';
import { SceneView, type SceneProps } from './SceneView';

const TRAY_TOP = -0.85;
const SHEET_HEIGHT = 2.3;

/** Низ листа над прорезью в каждом состоянии формы. */
const SHEET_POSITION: Record<string, number> = {
  empty: 0.3,
  photo: 0.3,
  sending: -SHEET_HEIGHT / 2,
  accepted: -SHEET_HEIGHT - 0.1,
};

/** Во сколько раз лист медленнее прокрутки: уходит в прорезь примерно за 0,8 с. */
const SHEET_SLOWNESS = 6;
const SWAY_TIME = 4;
const SWAY_ANGLE = 0.03;
const MAX_DELTA = 1 / 30;

const LINE_WIDTHS = [0.7, 1.4, 1.4, 1.2, 1.4, 0.9];

// Всё, что ниже верха лотка, отсекается: лист правда уходит внутрь, а не сжимается
const SLOT_PLANES = [new Plane(new Vector3(0, 1, 0), -TRAY_TOP)];

interface TrayObjectsProps {
  trackRef: RefObject<HTMLElement | null>;
  signal: string;
}

function TrayObjects({ trackRef, signal }: TrayObjectsProps) {
  const isReduced = useReducedMotion();
  const invalidate = useThree((state) => state.invalidate);
  const sheetRef = useRef<Group>(null);
  const linesRef = useRef<Group>(null);
  const heightRef = useRef(SHEET_POSITION.empty ?? 0);
  const inkRef = useRef(0);
  const timeRef = useRef(0);

  useEffect(() => invalidate(), [invalidate, signal]);

  useFrame((_, delta) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.min(delta, MAX_DELTA);
    const heightTarget = SHEET_POSITION[signal] ?? 0;
    const inkTarget = signal === 'empty' ? 0 : 1;
    heightRef.current = isReduced
      ? heightTarget
      : approach(heightRef.current, heightTarget, step / SHEET_SLOWNESS);
    inkRef.current = isReduced ? inkTarget : approach(inkRef.current, inkTarget, step / 3);

    const isWaiting = signal === 'empty' || signal === 'photo';
    const isSwaying = isWaiting && !isReduced && isOnScreen(track);
    if (isSwaying) timeRef.current += step;
    if (isSwaying || heightRef.current !== heightTarget || inkRef.current !== inkTarget) {
      invalidate();
    }

    // Чем глубже лист в прорези, тем меньше он качается
    const freedom = Math.min(1, Math.max(0, heightRef.current / 0.3));
    const sway = Math.sin((timeRef.current / SWAY_TIME) * 2 * Math.PI) * freedom;
    sheetRef.current?.position.set(0, heightRef.current + 0.04 * sway, 0);
    sheetRef.current?.rotation.set(0, 0, SWAY_ANGLE * sway);
    if (linesRef.current) {
      linesRef.current.visible = inkRef.current > 0;
      linesRef.current.scale.x = Math.max(inkRef.current, 0.001);
    }
  });

  return (
    <group position-y={TRAY_TOP} rotation-y={-0.4}>
      <group position-y={-1}>
        <SoftShadow radius={2.4} />
      </group>
      <RoundedBox
        args={[3, 1, 1.6]}
        radius={0.09}
        smoothness={4}
        position-y={-0.5}
        material={MATERIALS.Bone}
      />
      <mesh position-y={0.002} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[2.3, 0.22]} />
        <meshBasicMaterial color="#2a1509" />
      </mesh>
      <mesh position={[1.2, -0.5, 0.8]}>
        <sphereGeometry args={[0.09, 24, 16]} />
        {signal === 'accepted' ? (
          <meshStandardMaterial color="#1f6b3a" emissive="#2fae5c" emissiveIntensity={1.6} />
        ) : (
          <meshStandardMaterial color="#4a1f08" roughness={0.4} />
        )}
      </mesh>
      <group ref={sheetRef}>
        <mesh position-y={SHEET_HEIGHT / 2}>
          <boxGeometry args={[1.9, SHEET_HEIGHT, 0.02]} />
          <meshStandardMaterial color="#f4ece2" roughness={0.9} clippingPlanes={SLOT_PLANES} />
        </mesh>
        <group ref={linesRef} position={[-0.7, 0, 0.012]}>
          {LINE_WIDTHS.map((width, index) => (
            <mesh key={index} position={[width / 2, SHEET_HEIGHT - 0.4 - index * 0.28, 0]}>
              <planeGeometry args={[width, index === 0 ? 0.11 : 0.06]} />
              <meshBasicMaterial color="#6b4a33" clippingPlanes={SLOT_PLANES} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

export default function TrayScene({ onLoaded, signal = 'empty' }: SceneProps) {
  const trackRef = useRef<HTMLElement>(null);

  return (
    <SceneView
      trackRef={trackRef}
      fit={[4.4, 5]}
      lift={0.3}
      floor={TRAY_TOP - 1}
      onLoaded={onLoaded}
    >
      <TrayObjects trackRef={trackRef} signal={signal} />
    </SceneView>
  );
}
