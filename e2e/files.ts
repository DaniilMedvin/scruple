const PNG_PIXEL =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const ELEVEN_MEGABYTES = 11 * 1024 * 1024;

export const PHOTO = {
  name: 'recipe.png',
  mimeType: 'image/png',
  buffer: Buffer.from(PNG_PIXEL, 'base64'),
};

export const TEXT_AS_PHOTO = {
  name: 'photo.jpg',
  mimeType: 'image/jpeg',
  buffer: Buffer.from('This is not a photo'),
};

/** Начинается как настоящий JPEG: отклонить его можно только по размеру. */
export const LARGE_PHOTO = {
  name: 'large.jpg',
  mimeType: 'image/jpeg',
  buffer: Buffer.concat([Buffer.from(JPEG_SIGNATURE), Buffer.alloc(ELEVEN_MEGABYTES)]),
};
