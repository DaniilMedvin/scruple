interface Box {
  top: number;
  bottom: number;
  height: number;
}

/** Высота шапки, под которой закрепляется сцена. */
const HEADER_HEIGHT = 60;

/** Время в секундах, за которое значение почти догоняет цель. */
const CATCH_UP_TIME = 0.12;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** 0 — страница вверху, 1 — первый экран полностью ушёл вверх. */
export function heroProgress(box: Box, scrollY: number): number {
  return clamp01(scrollY / (scrollY + box.bottom));
}

/** 0 — верх сцены у нижнего края экрана, 1 — низ сцены у верхнего края. */
export function passProgress(box: Box, viewportHeight: number): number {
  return clamp01((viewportHeight - box.top) / (viewportHeight + box.height));
}

/** 0 — блок дошёл до шапки и сцена закрепилась, 1 — низ блока у нижнего края экрана. */
export function pinnedProgress(box: Box, viewportHeight: number): number {
  return clamp01((HEADER_HEIGHT - box.top) / (box.height - (viewportHeight - HEADER_HEIGHT)));
}

/** Плавный отрезок: до `from` — 0, после `to` — 1. */
export function segment(progress: number, from: number, to: number): number {
  const t = clamp01((progress - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** Догоняет цель одинаково на 60 и 120 Гц: шаг зависит от прошедшего времени. */
export function approach(current: number, target: number, delta: number): number {
  const next = target + (current - target) * Math.exp((-3 * delta) / CATCH_UP_TIME);
  return Math.abs(target - next) < 0.0005 ? target : next;
}
