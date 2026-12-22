import { Label } from './Label';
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
      scene={<Label />}
      title="Всё важное написано на этикетке"
      items={LABEL_PARTS}
    />
  );
}
