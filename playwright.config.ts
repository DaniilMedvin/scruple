import { defineConfig, devices } from '@playwright/test';

// Свой порт: тесты не подключатся к запущенному `npm run dev`
const PORT = 3100;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Без видеокарты 3D считает процессор, и страница не успевает отвечать на клики
    launchOptions: { args: ['--disable-3d-apis'] },
  },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'phone', use: devices['Pixel 7'], testIgnore: 'request-api.spec.ts' },
  ],
  // Проверяем собранную версию, поэтому сначала `npm run build`
  webServer: {
    command: `npm start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
  },
});
