import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { approach } from '@/lib/scroll';

// После простоя первый кадр приходит с большим delta, без предела сцена бы прыгнула
const MAX_DELTA = 1 / 30;

/** Во сколько раз сцена мягче обычного догоняет прокрутку: примерно за секунду. */
const SLOWNESS = 4;

/**
 * Прогресс прокрутки от 0 до 1 со сглаживанием. Лежит в ref: значение меняется каждый кадр.
 * При `prefers-reduced-motion` всегда равен `still` — самому понятному положению сцены.
 */
export function useScrollProgress(
  trackRef: RefObject<HTMLElement | null>,
  measure: (track: HTMLElement) => number,
  still: number,
): RefObject<number> {
  const isReduced = useReducedMotion();
  const leadRef = useRef<number | null>(null);
  const resultRef = useRef(still);

  useFrame(({ invalidate }, delta) => {
    if (!trackRef.current) return;
    const target = isReduced ? still : measure(trackRef.current);
    if (isReduced || leadRef.current === null) {
      leadRef.current = target;
      resultRef.current = target;
      return;
    }
    // Два сглаживания подряд: движение не только плавно затухает, но и плавно начинается
    const step = Math.min(delta, MAX_DELTA) / SLOWNESS;
    leadRef.current = approach(leadRef.current, target, step);
    resultRef.current = approach(resultRef.current, leadRef.current, step);
    if (resultRef.current !== target) invalidate();
    // Раньше остальных: предметы в этом же кадре видят новое значение
  }, -1);

  return resultRef;
}
