import { randomInt } from 'node:crypto';
import {
  MAX_PHOTO_SIZE,
  PHOTO_TOO_LARGE,
  validateRequest,
  type RequestResponse,
} from '@/lib/requestSchema';

// Запас на телефон, согласие и служебные строки multipart
const MAX_BODY_SIZE = MAX_PHOTO_SIZE + 64 * 1024;

function reply(body: RequestResponse, status: number) {
  return Response.json(body, { status });
}

export async function POST(request: Request) {
  // Размер смотрим до чтения тела, чтобы не держать в памяти огромный файл
  const bodySize = Number(request.headers.get('content-length') ?? NaN);
  if (Number.isNaN(bodySize)) {
    return reply({ status: 'malformed', message: 'Не указан размер запроса.' }, 411);
  }
  if (bodySize > MAX_BODY_SIZE) {
    return reply({ status: 'invalid', errors: { photo: PHOTO_TOO_LARGE } }, 413);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return reply({ status: 'malformed', message: 'Заявку не удалось прочитать.' }, 400);
  }

  const errors = await validateRequest(formData);
  if (Object.keys(errors).length > 0) {
    return reply({ status: 'invalid', errors }, 422);
  }

  const number = randomInt(10_000).toString().padStart(4, '0');
  return reply({ status: 'accepted', number }, 200);
}
