import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import type { PerspectiveCamera } from 'three';
import { isOnScreen } from './isOnScreen';

/** Сцена готова чуть раньше, чем покажется: доля высоты окна. */
const DRAW_MARGIN = 0.25;

/**
 * Рисует сцену на общем холсте и копирует её в `<canvas>` внутри блока.
 * Копия прокручивается вместе со страницей, поэтому не отстаёт и не выходит за край блока.
 */
export function SceneOutput({ trackRef }: { trackRef: RefObject<HTMLElement | null> }) {
  useFrame(({ gl, scene, camera }) => {
    const output = trackRef.current;
    if (!(output instanceof HTMLCanvasElement) || !isOnScreen(output, DRAW_MARGIN)) return;
    const { clientWidth, clientHeight } = output;
    const context = output.getContext('2d');
    if (!context || !clientWidth || !clientHeight) return;

    // Блок бывает выше общего холста: тогда рисуем мельче, а не обрезаем
    const source = gl.domElement;
    const pixelRatio = gl.getPixelRatio();
    const ratio = Math.min(pixelRatio, source.width / clientWidth, source.height / clientHeight);
    const width = Math.floor(clientWidth * ratio);
    const height = Math.floor(clientHeight * ratio);
    if (output.width !== width) output.width = width;
    if (output.height !== height) output.height = height;

    const view = camera as PerspectiveCamera;
    const aspect = clientWidth / clientHeight;
    if (view.aspect !== aspect) {
      view.aspect = aspect;
      view.updateProjectionMatrix();
    }

    gl.setViewport(0, 0, width / pixelRatio, height / pixelRatio);
    gl.setScissor(0, 0, width / pixelRatio, height / pixelRatio);
    gl.setScissorTest(true);
    gl.render(scene, camera);
    gl.setScissorTest(false);

    context.globalCompositeOperation = 'copy';
    context.drawImage(source, 0, source.height - height, width, height, 0, 0, width, height);
    // После остальных: предметы и камера уже на местах
  }, 1);

  return null;
}
