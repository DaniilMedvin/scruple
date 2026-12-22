import { expect, test } from '@playwright/test';
import { LARGE_PHOTO, PHOTO, TEXT_AS_PHOTO } from './files';

// Запросы идут мимо браузера: сервер обязан проверять всё сам
const API_PATH = '/api/request';
const FIELDS = { country: 'UA', phone: '0501234567', consent: 'on' };

test('accepts a valid request', async ({ request }) => {
  const response = await request.post(API_PATH, { multipart: { ...FIELDS, photo: PHOTO } });

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({
    status: 'accepted',
    number: expect.stringMatching(/^\d{4}$/),
  });
});

test('rejects a text file named photo.jpg', async ({ request }) => {
  const response = await request.post(API_PATH, { multipart: { ...FIELDS, photo: TEXT_AS_PHOTO } });

  expect(response.status()).toBe(422);
  expect(await response.json()).toEqual({
    status: 'invalid',
    errors: { photo: 'Это не фото в формате JPEG, PNG или WebP. Выберите другой файл.' },
  });
});

test('rejects an 11 MB photo', async ({ request }) => {
  const response = await request.post(API_PATH, { multipart: { ...FIELDS, photo: LARGE_PHOTO } });

  expect(response.status()).toBe(413);
  expect(await response.json()).toEqual({
    status: 'invalid',
    errors: { photo: 'Файл больше 10 МБ. Выберите фото поменьше.' },
  });
});

test('names every missing field', async ({ request }) => {
  const response = await request.post(API_PATH, { multipart: { country: 'UA' } });

  expect(response.status()).toBe(422);
  expect(await response.json()).toEqual({
    status: 'invalid',
    errors: {
      phone: 'Укажите телефон.',
      photo: 'Приложите фото рецепта.',
      consent: 'Без согласия мы не можем принять заявку.',
    },
  });
});
