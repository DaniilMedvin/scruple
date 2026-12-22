'use client';

import { useState } from 'react';
import { SceneFrame } from './scene/SceneFrame';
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
  const [column, setColumn] = useState<number>();

  return (
    <WideSection
      id="for-whom"
      scene={
        <SceneFrame
          scene="trio"
          signal={column?.toString()}
          fallback={<SceneImage src="/scenes/trio.svg" />}
        />
      }
      title="Когда готовое лекарство не подходит"
      items={AUDIENCES}
      onItemHover={setColumn}
    />
  );
}
