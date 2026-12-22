import { Label } from './Label';
import { SceneFrame } from './scene/SceneFrame';
import { WideSection } from './WideSection';

const LABEL_PARTS = [
  { title: 'Состав', text: 'Каждое вещество и его доза.' },
  { title: 'Дата', text: 'Когда приготовлено и до какого дня хранить.' },
  { title: 'Фармацевт', text: 'Имя того, кто готовил.' },
];

export function LabelGuide() {
  return (
    <WideSection
      id="label"
      scene={
        <SceneFrame
          scene="label"
          fallback={
            <div className="flex h-full items-center px-(--page-gutter)">
              <Label />
            </div>
          }
        />
      }
      title="Всё важное написано на этикетке"
      items={LABEL_PARTS}
    />
  );
}
