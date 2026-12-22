import type { ReactNode } from 'react';

interface SplitSectionProps {
  id?: string;
  scene: ReactNode;
  sceneSide?: 'left' | 'right';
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

export function SplitSection({ id, scene, sceneSide = 'right', children }: SplitSectionProps) {
  return (
    <section id={id} className={GRID[sceneSide]}>
      <div
        className={`bg-ochre relative h-80 md:row-start-1 md:h-auto md:min-h-135 ${SCENE_COLUMN[sceneSide]}`}
      >
        {scene}
      </div>
      <div
        className={`px-(--page-gutter) pt-8 pb-16 md:row-start-1 md:self-center md:px-0 md:py-24 ${TEXT_COLUMN[sceneSide]}`}
      >
        {children}
      </div>
    </section>
  );
}
