import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

const STEPS = [
  {
    title: 'Рецепт',
    text: 'Фармацевт проверяет пропись и, если есть вопросы, звонит врачу.',
  },
  { title: 'Взвешивание', text: 'Каждое вещество отмеряют отдельно.' },
  { title: 'Приготовление', text: 'Вещества смешивают и доводят до нужной формы.' },
  { title: 'Готово', text: 'Обычный заказ готов за один рабочий день.' },
];

export function Process() {
  return (
    <SplitSection id="process" scene={<SceneImage src="/scenes/mortar.svg" />}>
      <h2 className="text-title">От рецепта до флакона</h2>
      <ol className="mt-8 grid gap-8">
        {STEPS.map(({ title, text }) => (
          <li key={title}>
            <h3 className="text-subtitle">{title}</h3>
            <p className="mt-2">{text}</p>
          </li>
        ))}
      </ol>
    </SplitSection>
  );
}
