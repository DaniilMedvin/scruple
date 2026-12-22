'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ErrorBoundary } from './ErrorBoundary';
import { useIsSceneReady } from './SceneProvider';

const SCENES = {
  hero: dynamic(() => import('./HeroScene'), { ssr: false }),
  mortar: dynamic(() => import('./MortarScene'), { ssr: false }),
  footer: dynamic(() => import('./FooterScene'), { ssr: false }),
};

// Сцена загружается, когда до неё остаётся полтора экрана
const LOAD_MARGIN = '150% 0px';

interface SceneFrameProps {
  scene: keyof typeof SCENES;
  /** Картинка до загрузки 3D и вместо него. */
  fallback: ReactNode;
}

export function SceneFrame({ scene, fallback }: SceneFrameProps) {
  const isSceneReady = useIsSceneReady();
  const frameRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: LOAD_MARGIN },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const Scene = SCENES[scene];

  return (
    <div ref={frameRef} className="absolute inset-0">
      <div className={isSceneReady && isLoaded ? 'invisible' : undefined}>{fallback}</div>
      {isSceneReady && isNear && (
        <ErrorBoundary>
          <Scene onLoaded={() => setIsLoaded(true)} />
        </ErrorBoundary>
      )}
    </div>
  );
}
