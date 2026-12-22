import { expect, test, type Page } from '@playwright/test';
import { LARGE_PHOTO, PHOTO, TEXT_AS_PHOTO } from './files';

const API_URL = '**/api/request';
const PHONE = '050 123 45 67';

function getForm(page: Page) {
  const section = page.locator('#request');
  return {
    phone: section.getByRole('textbox', { name: 'Телефон' }),
    photo: section.getByLabel('Фото рецепта'),
    preview: section.getByAltText('Выбранное фото рецепта'),
    consent: section.getByRole('checkbox'),
    submit: section.getByRole('button', { name: 'Отправить рецепт' }),
    retry: section.getByRole('button', { name: 'Повторить' }),
    accepted: section.getByRole('heading', { name: 'Заявка принята' }),
  };
}

async function fillForm(page: Page) {
  const form = getForm(page);
  await form.phone.fill(PHONE);
  await form.photo.setInputFiles(PHOTO);
  await expect(form.preview).toBeVisible();
  await form.consent.check();
  return form;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('accepts a request and offers to send another one', async ({ page }) => {
  const form = await fillForm(page);
  await form.submit.click();

  await expect(form.accepted).toBeFocused();
  await expect(page.getByText(/Номер демо-заявки: \d{4}$/)).toBeVisible();

  await page.getByRole('button', { name: 'Отправить ещё одну' }).click();
  await expect(form.phone).toBeFocused();
  await expect(form.phone).toHaveValue('');
  await expect(form.preview).toBeHidden();
});

test('explains every empty field and sends nothing', async ({ page }) => {
  let requestCount = 0;
  await page.route(API_URL, (route) => {
    requestCount += 1;
    return route.continue();
  });

  const form = getForm(page);
  await form.submit.click();

  await expect(page.getByText('Укажите телефон.')).toBeVisible();
  await expect(page.getByText('Приложите фото рецепта.')).toBeVisible();
  await expect(page.getByText('Без согласия мы не можем принять заявку.')).toBeVisible();
  await expect(form.phone).toBeFocused();
  expect(requestCount).toBe(0);
});

test('rejects an 11 MB photo', async ({ page }) => {
  const form = getForm(page);
  await form.photo.setInputFiles(LARGE_PHOTO);

  await expect(page.getByText('Файл больше 10 МБ. Выберите фото поменьше.')).toBeVisible();
  await expect(form.preview).toBeHidden();
});

test('rejects a text file named photo.jpg', async ({ page }) => {
  const form = getForm(page);
  await form.photo.setInputFiles(TEXT_AS_PHOTO);

  await expect(page.getByText('Это не фото в формате JPEG, PNG или WebP.')).toBeVisible();
  await expect(form.preview).toBeHidden();
});

test('keeps the entered data after a network error', async ({ page }) => {
  await page.route(API_URL, (route) => route.abort());
  const form = await fillForm(page);
  await form.submit.click();

  await expect(page.getByText('Не удалось отправить. Проверьте интернет')).toBeVisible();
  await expect(form.phone).toHaveValue(PHONE);
  await expect(form.preview).toBeVisible();
  await expect(form.consent).toBeChecked();

  await page.unroute(API_URL);
  await form.retry.click();
  await expect(form.accepted).toBeVisible();
});
