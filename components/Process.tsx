'use client';

import { useEffect, useRef, useState } from 'react';
import { getActiveStep, PROCESS_STEPS } from '@/lib/processSteps';
import { pinnedProgress } from '@/lib/scroll';
import { SceneFrame } from './scene/SceneFrame';
import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

// Высоты подобраны так, чтобы текст шага был в центре экрана, пока шаг активен
const STEP_HEIGHTS = [
  'min-h-[45svh] md:min-h-[50svh]',
  'min-h-[45svh] md:min-h-[50svh]',
  'min-h-[55svh] md:min-h-[70svh]',
  'min-h-[70svh] md:min-h-[90svh]',
];

export function Process() {
  const listRef = useRef<HTMLOListElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    function handleScroll() {
      const section = listRef.current?.closest('section');
      if (!section) return;
      const progress = pinnedProgress(section.getBoundingClientRect(), window.innerHeight);
      setActiveStep(getActiveStep(progress));
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <SplitSection
      id="process"
      isPinned
      sceneHeight="h-[44svh]"
      scene={<SceneFrame scene="mortar" fallback={<SceneImage src="/scenes/mortar.svg" />} />}
    >
      <h2 className="text-title flex min-h-[20svh] items-end md:min-h-[40svh]">
        От рецепта до флакона
      </h2>
      <ol ref={listRef}>
        {PROCESS_STEPS.map(({ title, text }, index) => (
          <li
            key={title}
            className={`flex flex-col justify-center transition-colors ${STEP_HEIGHTS[index]} ${index === activeStep ? 'text-ink' : 'text-ink-soft'}`}
          >
            <h3 className="text-subtitle">{title}</h3>
            <p className="mt-2">{text}</p>
          </li>
        ))}
      </ol>
    </SplitSection>
  );
}
