'use client';

import { useState } from 'react';
import { SceneFrame } from './scene/SceneFrame';
import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

const CHECKS = [
  { detail: 'cap', title: 'Крышка', text: 'Закрыта герметично.' },
  { detail: 'pipette', title: 'Пипетка', text: 'Отмеряет каплю нужного объёма.' },
  { detail: 'liquid', title: 'Раствор', text: 'Состав и концентрация совпадают с рецептом.' },
  { detail: 'label', title: 'Этикетка', text: 'Данные совпадают с рецептом.' },
];

export function Quality() {
  const [detail, setDetail] = useState<string>();

  return (
    <SplitSection
      id="quality"
      sceneSide="left"
      scene={
        <SceneFrame
          scene="bottle"
          signal={detail}
          fallback={<SceneImage src="/scenes/bottle.svg" />}
        />
      }
    >
      <h2 className="text-title">Что мы проверяем в каждой партии</h2>
      <ul className="mt-4">
        {CHECKS.map((check) => (
          <li
            key={check.detail}
            onPointerEnter={() => setDetail(check.detail)}
            onPointerLeave={() => setDetail(undefined)}
            className="py-4"
          >
            <h3 className="text-subtitle">{check.title}</h3>
            <p className="mt-2">{check.text}</p>
          </li>
        ))}
      </ul>
    </SplitSection>
  );
}
