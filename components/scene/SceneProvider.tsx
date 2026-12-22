'use client';

import dynamic from 'next/dynamic';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

const SceneContext = createContext(false);

/** Можно ли сейчас показывать живые сцены. */
export function useIsSceneReady(): boolean {
  return useContext(SceneContext);
}

function hasWebGL(): boolean {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}

export function SceneProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);

  // Сначала страница, потом 3D: первый экран не ждёт Three.js
  useEffect(() => {
    const start = () => setTimeout(() => setIsReady(hasWebGL()), 0);
    if (document.readyState === 'complete') {
      const timer = start();
      return () => clearTimeout(timer);
    }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  function handleFailure() {
    setIsReady(false);
  }

  return (
    <SceneContext value={isReady}>
      {children}
      {isReady && (
        <ErrorBoundary onError={handleFailure}>
          <SceneCanvas onContextLost={handleFailure} />
        </ErrorBoundary>
      )}
    </SceneContext>
  );
}
