import { z } from 'zod';
import { COUNTRIES } from './countries';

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

/** Номер принимаем и с нулём, и без него, и вместе с кодом выбранной страны. */
export function isPhone(iso: string, value: string): boolean {
  const country = COUNTRIES.find((item) => item.iso === iso);
  if (!country) return false;

  const { code, trunk, lengths } = country;
  const national = value.startsWith(`+${code}`) ? value.slice(code.length + 1) : value;
  if (!/^[\d\s()-]+$/.test(national)) return false;

  const digits = national.replace(/\D/g, '');
  if (!trunk || !digits.startsWith(trunk)) return lengths.includes(digits.length);
  if (lengths.includes(digits.length - trunk.length)) return true;
  // Ноль в начале всегда лишний, а с 8 или 1 может начинаться и сам номер
  return !trunk.startsWith('0') && lengths.includes(digits.length);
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
    .object({
      country: z.string({ error: 'Выберите страну.' }),
      number: z.string({ error: 'Укажите телефон.' }).trim().min(1, { error: 'Укажите телефон.' }),
    })
    .refine(({ country, number }) => isPhone(country, number), {
      error: 'Проверьте номер и страну: цифр не хватает или есть лишние.',
    }),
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
  const result = await requestSchema.safeParseAsync({
    phone: { country: formData.get('country'), number: formData.get('phone') },
    photo: formData.get('photo'),
    consent: formData.get('consent'),
  });
  if (result.success) return {};

  const { fieldErrors } = z.flattenError(result.error);
  const errors: FieldErrors = {};
  if (fieldErrors.phone) errors.phone = fieldErrors.phone[0];
  if (fieldErrors.photo) errors.photo = fieldErrors.photo[0];
  if (fieldErrors.consent) errors.consent = fieldErrors.consent[0];
  return errors;
}
