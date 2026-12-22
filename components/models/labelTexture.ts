import { CanvasTexture, SRGBColorSpace } from 'three';
import { LABEL } from '@/lib/label';

const WIDTH = 2048;
const HEIGHT = 819;
const PADDING = 110;
const PAPER = '#f4ece2';
const INK = '#2a1509';

async function drawLabel(): Promise<CanvasTexture> {
  const family = getComputedStyle(document.body).fontFamily;
  // Без ожидания первая отрисовка взяла бы системный шрифт. Ждём только Golos: запасного
  // шрифта из того же списка в системе может не быть, и тогда загрузка падает
  const [golos] = family.split(',');
  const text = [LABEL.brand, LABEL.substance, ...LABEL.details].join('');
  await Promise.all(
    [400, 700].map((weight) => document.fonts.load(`${weight} 88px ${golos}`, text)),
  );

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Холст этикетки недоступен');

  context.fillStyle = PAPER;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.strokeStyle = INK;
  context.lineWidth = 5;
  context.strokeRect(42, 42, WIDTH - 84, HEIGHT - 84);

  context.fillStyle = INK;
  context.font = `700 150px ${family}`;
  context.fillText(LABEL.brand, PADDING, 200);
  context.textAlign = 'right';
  context.fillText(LABEL.sign, WIDTH - PADDING, 200);
  context.textAlign = 'left';
  context.fillRect(PADDING, 250, WIDTH - 2 * PADDING, 5);

  context.font = `700 94px ${family}`;
  context.fillText(LABEL.substance, PADDING, 375);
  context.font = `400 90px ${family}`;
  LABEL.details.forEach((line, index) => context.fillText(line, PADDING, 495 + index * 116));

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

let texturePromise: Promise<CanvasTexture> | null = null;

/** Одна текстура на все сцены, рисуется при первом обращении. */
export function getLabelTexture(): Promise<CanvasTexture> {
  texturePromise ??= drawLabel();
  return texturePromise;
}
