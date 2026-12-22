'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ErrorBoundary } from './ErrorBoundary';
import { useIsSceneReady } from './SceneProvider';

const SCENES = {
  hero: dynamic(() => import('./HeroScene'), { ssr: false }),
  trio: dynamic(() => import('./TrioScene'), { ssr: false }),
  mortar: dynamic(() => import('./MortarScene'), { ssr: false }),
  bottle: dynamic(() => import('./BottleScene'), { ssr: false }),
  label: dynamic(() => import('./LabelScene'), { ssr: false }),
  tray: dynamic(() => import('./TrayScene'), { ssr: false }),
  footer: dynamic(() => import('./FooterScene'), { ssr: false }),
};

// Сцена загружается, когда до неё остаётся полтора экрана
const LOAD_MARGIN = '150% 0px';

interface SceneFrameProps {
  scene: keyof typeof SCENES;
  /** Картинка до загрузки 3D и вместо него. */
  fallback: ReactNode;
  /** Состояние страницы, на которое откликается сцена. */
  signal?: string;
}

export function SceneFrame({ scene, fallback, signal }: SceneFrameProps) {
  const isSceneReady = useIsSceneReady();
  const frameRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const handleLoaded = useCallback(() => setIsLoaded(true), []);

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
      {/* Прозрачность, а не visibility: текст этикетки остаётся доступен экранному диктору */}
      <div className={`h-full ${isSceneReady && isLoaded ? 'opacity-0' : ''}`}>{fallback}</div>
      {isSceneReady && isNear && (
        <ErrorBoundary>
          <Scene signal={signal} onLoaded={handleLoaded} />
        </ErrorBoundary>
      )}
    </div>
  );
}
