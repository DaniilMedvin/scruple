import type { ReactNode } from 'react';

interface SplitSectionProps {
  id?: string;
  scene: ReactNode;
  /** Высота сцены на телефоне, где она стоит над текстом */
  sceneHeight?: string;
  sceneSide?: 'left' | 'right';
  /** Сцена закреплена под шапкой, пока текст прокручивается рядом. */
  isPinned?: boolean;
  children: ReactNode;
}

const GRID = {
  left: 'split-scene-left',
  right: 'split-scene-right',
};

const SCENE_COLUMN = {
  left: 'md:col-start-1 md:col-end-3',
  right: 'md:col-start-3 md:col-end-5',
};

const TEXT_COLUMN = {
  left: 'md:col-start-3 md:pl-12',
  right: 'md:col-start-2 md:pr-12',
};

const STATIC_SCENE = 'relative md:h-auto md:min-h-135';
const PINNED_SCENE = 'sticky top-15 md:h-[calc(100svh-60px)] md:self-start';
const STATIC_TEXT = 'pt-8 pb-16 md:self-center md:py-24';

export function SplitSection({
  id,
  scene,
  sceneHeight = 'h-80',
  sceneSide = 'right',
  isPinned = false,
  children,
}: SplitSectionProps) {
  return (
    <section id={id} className={GRID[sceneSide]}>
      <div
        className={`scene-field md:row-start-1 ${isPinned ? PINNED_SCENE : STATIC_SCENE} ${sceneHeight} ${SCENE_COLUMN[sceneSide]}`}
      >
        {scene}
      </div>
      <div
        className={`px-(--page-gutter) md:row-start-1 md:px-0 ${isPinned ? '' : STATIC_TEXT} ${TEXT_COLUMN[sceneSide]}`}
      >
        {children}
      </div>
    </section>
  );
}
