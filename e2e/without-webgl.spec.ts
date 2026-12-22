import { expect, test } from '@playwright/test';

const STEPS = ['Рецепт', 'Взвешивание', 'Приготовление', 'Готово'];

test('shows the process steps and a picture without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = function () {
      document.documentElement.dataset.canvasRefused = 'true';
      return null;
    };
  });
  await page.goto('/');
  // Страница спросила про WebGL и получила отказ: до этого холстов нет в любом случае
  await expect(page.locator('html')).toHaveAttribute('data-canvas-refused', 'true');

  const process = page.locator('#process');
  for (const name of STEPS) {
    const step = process.getByRole('heading', { name, exact: true });
    await step.scrollIntoViewIfNeeded();
    await expect(step).toBeInViewport();
  }
  await expect(process.locator('img')).toBeInViewport();
  await expect(page.locator('canvas')).toHaveCount(0);
});
