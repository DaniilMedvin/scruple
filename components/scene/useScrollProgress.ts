import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { approach } from '@/lib/scroll';

// После простоя первый кадр приходит с большим delta, без предела сцена бы прыгнула
const MAX_DELTA = 1 / 30;

/**
 * Прогресс прокрутки от 0 до 1 со сглаживанием. Лежит в ref: значение меняется каждый кадр.
 * При `prefers-reduced-motion` всегда равен `still` — самому понятному положению сцены.
 */
export function useScrollProgress(
  trackRef: RefObject<HTMLElement | null>,
  measure: (box: DOMRect) => number,
  still: number,
): RefObject<number> {
  const isReduced = useReducedMotion();
  const progressRef = useRef<number | null>(null);
  const resultRef = useRef(still);

  useFrame(({ invalidate }, delta) => {
    if (!trackRef.current) return;
    const target = isReduced ? still : measure(trackRef.current.getBoundingClientRect());
    const current = isReduced ? still : (progressRef.current ?? target);
    progressRef.current = approach(current, target, Math.min(delta, MAX_DELTA));
    resultRef.current = progressRef.current;
    if (progressRef.current !== target) invalidate();
    // Раньше остальных: предметы в этом же кадре видят новое значение
  }, -1);

  return resultRef;
}
