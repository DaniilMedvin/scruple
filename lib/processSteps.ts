interface ProcessStep {
  title: string;
  text: string;
  /** Прогресс прокрутки, с которого шаг активен. */
  start: number;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    title: 'Рецепт',
    text: 'Фармацевт проверяет пропись и, если есть вопросы, звонит врачу.',
    start: 0,
  },
  { title: 'Взвешивание', text: 'Каждое вещество отмеряют отдельно.', start: 0.2 },
  {
    title: 'Приготовление',
    text: 'Вещества смешивают и доводят до нужной формы.',
    start: 0.45,
  },
  { title: 'Готово', text: 'Обычный заказ готов за один рабочий день.', start: 0.8 },
];

export function getActiveStep(progress: number): number {
  return PROCESS_STEPS.findLastIndex((step) => progress >= step.start);
}
