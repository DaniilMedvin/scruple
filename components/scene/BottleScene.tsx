import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import { Vector3, type Group, type PointLight } from 'three';
import { approach, passProgress, segment } from '@/lib/scroll';
import { BOTTLE_LABEL, BOTTLE_MODEL, BOTTLE_PARTS } from '../models/bottle';
import { LabelSheet } from '../models/LabelSheet';
import { useModelParts } from '../models/useModelParts';
import { SceneView, type SceneProps } from './SceneView';
import { useScrollProgress } from './useScrollProgress';

type DetailName = 'cap' | 'pipette' | 'liquid' | 'label';

interface Detail {
  title: string;
  /** Насколько деталь уходит от флакона в разборе. */
  shift: [x: number, y: number];
  /** Точка детали, к которой ведёт линия подписи. */
  anchor: [x: number, y: number];
  captionSide: 'left' | 'bottom';
}

const DETAILS: Record<DetailName, Detail> = {
  cap: { title: 'Крышка', shift: [0, 1.95], anchor: [-0.36, 0.98], captionSide: 'left' },
  pipette: { title: 'Пипетка', shift: [0, 1.6], anchor: [-0.08, 0.2], captionSide: 'left' },
  liquid: { title: 'Раствор', shift: [0, -1.35], anchor: [-0.6, -0.4], captionSide: 'left' },
  label: { title: 'Этикетка', shift: [1.68, 0], anchor: [0, -1.1], captionSide: 'bottom' },
};
const DETAIL_NAMES = Object.keys(DETAILS) as DetailName[];

const CAPTION_CLASS = {
  left: '-translate-x-full -translate-y-1/2 flex-row',
  bottom: '-translate-x-1/2 flex-col-reverse',
};
const LINE_CLASS = { left: 'h-px w-5 md:w-10', bottom: 'h-4 w-px md:h-8' };

/** Этикетка охватывает флакон, поэтому раскрывается, выходит вперёд и только потом вбок. */
const LABEL_OPENING = 0.3;
const LABEL_FORWARD = 1.1;

const NARROW_SPREAD = 0.75;
const LIGHT_INTENSITY = 9;
const MAX_DELTA = 1 / 30;
const point = new Vector3();

interface BottleObjectsProps {
  trackRef: RefObject<HTMLElement | null>;
  captionsRef: RefObject<HTMLDivElement | null>;
  spread: number;
  signal?: string;
}

function BottleObjects({ trackRef, captionsRef, spread, signal }: BottleObjectsProps) {
  const parts = useModelParts(BOTTLE_MODEL, BOTTLE_PARTS);
  const invalidate = useThree((state) => state.invalidate);
  const bottleRef = useRef<Group>(null);
  const detailsRef = useRef<Group>(null);
  const lightRef = useRef<PointLight>(null);
  const progressRef = useScrollProgress(
    trackRef,
    (track) => passProgress(track.getBoundingClientRect(), window.innerHeight),
    0.5,
  );

  const getApart = () => {
    const progress = progressRef.current;
    return segment(progress, 0.15, 0.4) * (1 - segment(progress, 0.6, 0.85));
  };
  const getOpening = () => segment(getApart(), 0, 0.35);

  useEffect(() => invalidate(), [invalidate, signal]);

  useFrame(({ camera }, delta) => {
    const bottle = bottleRef.current;
    const track = trackRef.current;
    const captions = captionsRef.current;
    if (!bottle || !track || !captions) return;

    const apart = getApart();
    const aside = segment(apart, 0.5, 0.85);
    const forward = segment(apart, 0.2, 0.5) * (1 - segment(apart, 0.85, 1));
    const scale = 1.75 - 0.75 * apart;
    bottle.scale.setScalar(scale);
    bottle.position.y = -(0.39 + 0.31 * apart * spread) * scale;
    captions.style.opacity = String(segment(apart, 0.8, 1));

    DETAIL_NAMES.forEach((name, index) => {
      const { shift, anchor } = DETAILS[name];
      const x = shift[0] * aside;
      const y = shift[1] * apart * spread;
      const detail = detailsRef.current?.children[index];
      detail?.position.set(x, y, name === 'label' ? LABEL_FORWARD * forward : 0);
      if (name === 'label') detail?.rotation.set(0, BOTTLE_LABEL.turn * (1 - getOpening()), 0);

      const caption = captions.children[index];
      if (!(caption instanceof HTMLElement)) return;
      point.set((x + anchor[0]) * scale, (y + anchor[1]) * scale + bottle.position.y, 0);
      point.project(camera);
      caption.style.left = `${(point.x + 1) * 50}%`;
      caption.style.top = `${(1 - point.y) * 50}%`;
    });

    const light = lightRef.current;
    if (!light) return;
    const active = DETAIL_NAMES.find((name) => name === signal);
    if (active) {
      const { shift, anchor } = DETAILS[active];
      light.position.set(shift[0] * aside, anchor[1] + shift[1] * apart * spread, 1.4);
    }
    const target = active ? LIGHT_INTENSITY : 0;
    light.intensity = approach(light.intensity, target, Math.min(delta, MAX_DELTA) / 3);
    if (light.intensity !== target) invalidate();
  });

  return (
    <group ref={bottleRef}>
      <pointLight ref={lightRef} intensity={0} distance={2.4} color="#fff1dc" />
      <primitive object={parts.Glass} />
      {/* Порядок деталей — как в DETAILS: сдвигаем их по номеру */}
      <group ref={detailsRef}>
        <group>
          <primitive object={parts.Cap} />
        </group>
        <group>
          <primitive object={parts.Pipette} />
        </group>
        <group>
          <primitive object={parts.Liquid} />
        </group>
        <group>
          <group position={BOTTLE_LABEL.position} scale={BOTTLE_LABEL.scale}>
            <LabelSheet
              getCurvature={() => BOTTLE_LABEL.curvature * (1 - LABEL_OPENING * getOpening())}
            />
          </group>
        </group>
      </group>
    </group>
  );
}

export default function BottleScene({ onLoaded, signal }: SceneProps) {
  const trackRef = useRef<HTMLElement>(null);
  const captionsRef = useRef<HTMLDivElement>(null);
  const isNarrow = window.innerWidth < 768;

  return (
    <>
      <SceneView trackRef={trackRef} fit={isNarrow ? [5, 5.5] : [5.4, 6.6]} onLoaded={onLoaded}>
        <BottleObjects
          trackRef={trackRef}
          captionsRef={captionsRef}
          spread={isNarrow ? NARROW_SPREAD : 1}
          signal={signal}
        />
      </SceneView>
      <div ref={captionsRef} aria-hidden="true" className="absolute inset-0 z-2 opacity-0">
        {DETAIL_NAMES.map((name) => {
          const { title, captionSide } = DETAILS[name];
          return (
            <span
              key={name}
              className={`text-paper absolute flex items-center gap-2 text-sm md:text-base ${CAPTION_CLASS[captionSide]}`}
            >
              {title}
              <span className={`bg-paper ${LINE_CLASS[captionSide]}`} />
            </span>
          );
        })}
      </div>
    </>
  );
}
