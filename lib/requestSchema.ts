import { z } from 'zod';

export const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const PHOTO_TOO_LARGE = 'Файл больше 10 МБ. Выберите фото поменьше.';

type PhotoType = (typeof PHOTO_TYPES)[number];

const SIGNATURE_LENGTH = 12;
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];

function hasBytes(bytes: Uint8Array, expected: number[], offset = 0): boolean {
  return expected.every((byte, index) => bytes[offset + index] === byte);
}

/** Тип по первым байтам: имя файла и заголовок Content-Type легко подделать. */
export function detectImageType(bytes: Uint8Array): PhotoType | null {
  if (hasBytes(bytes, JPEG_SIGNATURE)) return 'image/jpeg';
  if (hasBytes(bytes, PNG_SIGNATURE)) return 'image/png';
  if (hasBytes(bytes, RIFF) && hasBytes(bytes, WEBP, 8)) return 'image/webp';
  return null;
}

async function isImage(file: File): Promise<boolean> {
  const header = await file.slice(0, SIGNATURE_LENGTH).arrayBuffer();
  return detectImageType(new Uint8Array(header)) !== null;
}

function isPhone(value: string): boolean {
  return /^(\+7|8)[\d\s()-]+$/.test(value) && value.replace(/\D/g, '').length === 11;
}

export const photoSchema = z
  .instanceof(File, { error: 'Приложите фото рецепта.' })
  .refine((file) => file.size > 0, {
    error: 'Файл пустой. Выберите другое фото.',
    abort: true,
  })
  .refine((file) => file.size <= MAX_PHOTO_SIZE, { error: PHOTO_TOO_LARGE, abort: true })
  .refine(isImage, {
    error: 'Это не фото в формате JPEG, PNG или WebP. Выберите другой файл.',
  });

const requestSchema = z.object({
  phone: z
    .string({ error: 'Укажите телефон.' })
    .trim()
    .min(1, { error: 'Укажите телефон.', abort: true })
    .refine(isPhone, { error: 'Проверьте номер: нужно 11 цифр, начиная с +7 или 8.' }),
  photo: photoSchema,
  consent: z.literal('on', { error: 'Без согласия мы не можем принять заявку.' }),
});

export type RequestField = keyof z.infer<typeof requestSchema>;
export type FieldErrors = Partial<Record<RequestField, string>>;

/** Ответ `POST /api/request`. */
export type RequestResponse =
  | { status: 'accepted'; number: string }
  | { status: 'invalid'; errors: FieldErrors }
  | { status: 'malformed'; message: string };

/** Общая проверка для браузера и сервера. Пустой результат — ошибок нет. */
export async function validateRequest(formData: FormData): Promise<FieldErrors> {
  const result = await requestSchema.safeParseAsync(Object.fromEntries(formData));
  if (result.success) return {};

  const { fieldErrors } = z.flattenError(result.error);
  const errors: FieldErrors = {};
  if (fieldErrors.phone) errors.phone = fieldErrors.phone[0];
  if (fieldErrors.photo) errors.photo = fieldErrors.photo[0];
  if (fieldErrors.consent) errors.consent = fieldErrors.consent[0];
  return errors;
}
