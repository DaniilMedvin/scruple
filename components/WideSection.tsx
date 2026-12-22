'use client';

import type { ReactNode } from 'react';

interface WideSectionProps {
  id: string;
  scene: ReactNode;
  title: string;
  items: { title: string; text: string }[];
  /** Номер колонки под курсором, без него — курсор ушёл. */
  onItemHover?: (index?: number) => void;
}

export function WideSection({ id, scene, title, items, onItemHover }: WideSectionProps) {
  return (
    <section id={id}>
      <div className="scene-field relative h-60 md:h-115">{scene}</div>
      <div className="page-container pt-8 pb-16 md:py-24">
        <h2 className="text-title">{title}</h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {items.map((item, index) => (
            <li
              key={item.title}
              onPointerEnter={() => onItemHover?.(index)}
              onPointerLeave={() => onItemHover?.()}
            >
              <h3 className="text-subtitle">{item.title}</h3>
              <p className="mt-2">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
