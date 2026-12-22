import { SceneFrame } from './scene/SceneFrame';
import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

const FACTS = [
  { title: 'Что готовим', text: 'Капсулы, мази и растворы.' },
  { title: 'Срок', text: 'Обычный заказ готов за один рабочий день.' },
  { title: 'Цена', text: 'Фармацевт назовёт её, когда перезвонит.' },
];

/** Первый экран вместе с полосой фактов занимает всё окно: следующая сцена ждёт прокрутки. */
export function Hero() {
  return (
    <div className="grid min-h-[calc(100svh-60px)] grid-cols-1 grid-rows-[1fr_auto]">
      <SplitSection
        scene={<SceneFrame scene="hero" fallback={<SceneImage src="/scenes/scales.svg" />} />}
      >
        <h1 className="text-title">Лекарство, рассчитанное на одного</h1>
        <p className="mt-4">Готовим по рецепту врача: точная доза, нужная форма, ничего лишнего.</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="#request" className="button-primary">
            Отправить рецепт
          </a>
          <a href="#process" className="button-secondary">
            Как это работает
          </a>
        </div>
      </SplitSection>
      <div className="bg-sand">
        <dl className="page-container grid gap-4 py-8 md:grid-cols-3 md:gap-8">
          {FACTS.map(({ title, text }) => (
            <div key={title}>
              <dt className="font-bold">{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
