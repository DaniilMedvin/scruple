export const BOTTLE_MODEL = '/models/bottle.glb';
export const BOTTLE_PARTS = ['Glass', 'Liquid', 'Cap', 'Pipette'] as const;

/** Этикетка на флаконе: масштаб листа 4 × 1,6, его место и изгиб по стенке. */
export const BOTTLE_LABEL = {
  scale: 0.68,
  position: [0, -0.3, 0.645] as const,
  /** Лист повёрнут, чтобы спереди было начало строк. */
  turn: 0.6,
  curvature: 0.68 / 0.645,
};
