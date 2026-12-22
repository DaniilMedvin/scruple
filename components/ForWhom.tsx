import { SceneImage } from './SceneImage';
import { WideSection } from './WideSection';

const AUDIENCES = [
  { title: 'Детям', text: 'Доза по весу ребёнка, без деления таблеток.' },
  {
    title: 'Аллергикам',
    text: 'Состав без красителей, лактозы и других веществ, которые вам не подходят.',
  },
  { title: 'Пациентам дерматолога', text: 'Мази и растворы по прописи врача.' },
];

export function ForWhom() {
  return (
    <WideSection
      id="for-whom"
      scene={<SceneImage src="/scenes/trio.svg" />}
      title="Когда готовое лекарство не подходит"
      items={AUDIENCES}
    />
  );
}
