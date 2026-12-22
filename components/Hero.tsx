import { SceneFrame } from './scene/SceneFrame';
import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

export function Hero() {
  return (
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
  );
}
