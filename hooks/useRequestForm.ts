import { useState } from 'react';
import {
  photoSchema,
  validateRequest,
  type FieldErrors,
  type RequestField,
  type RequestResponse,
} from '@/lib/requestSchema';
import { usePhotoPreview } from './usePhotoPreview';

const FIELD_ORDER: RequestField[] = ['phone', 'photo', 'consent'];
const SEND_TIMEOUT = 60_000;
const NETWORK_ERROR = 'Не удалось отправить. Проверьте интернет: телефон и фото остались в форме.';
const SERVER_ERROR = 'Заявка не отправлена из-за ошибки на сайте. Попробуйте ещё раз.';

type FormStatus =
  | { kind: 'editing' }
  | { kind: 'sending' }
  | { kind: 'failed'; message: string }
  | { kind: 'accepted'; number: string };

function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
  const field = FIELD_ORDER.find((name) => errors[name]);
  const input = field && form.elements.namedItem(field);
  if (input instanceof HTMLElement) input.focus();
}

async function sendRequest(body: FormData): Promise<RequestResponse | string> {
  let response: Response;
  try {
    response = await fetch('/api/request', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(SEND_TIMEOUT),
    });
  } catch {
    return NETWORK_ERROR;
  }

  try {
    return (await response.json()) as RequestResponse;
  } catch {
    return SERVER_ERROR;
  }
}

export function useRequestForm() {
  const { photo, replacePhoto } = usePhotoPreview();
  const [status, setStatus] = useState<FormStatus>({ kind: 'editing' });
  const [errors, setErrors] = useState<FieldErrors>({});

  function setFieldError(field: RequestField, message?: string) {
    setErrors((current) => ({ ...current, [field]: message }));
  }

  async function selectPhoto(file: File) {
    const result = await photoSchema.safeParseAsync(file);
    replacePhoto(result.success ? file : null);
    setFieldError('photo', result.error?.issues[0]?.message);
  }

  function removePhoto() {
    replacePhoto(null);
    setFieldError('photo');
  }

  function showErrors(form: HTMLFormElement, nextErrors: FieldErrors) {
    setErrors(nextErrors);
    setStatus({ kind: 'editing' });
    focusFirstError(form, nextErrors);
  }

  async function submit(form: HTMLFormElement) {
    if (status.kind === 'sending') return;

    const formData = new FormData(form);
    // Фото берём из состояния: перетащенного файла в самом поле нет
    formData.delete('photo');
    if (photo) formData.set('photo', photo.file);

    setStatus({ kind: 'sending' });
    const localErrors = await validateRequest(formData);
    if (Object.keys(localErrors).length > 0) {
      showErrors(form, localErrors);
      return;
    }

    setErrors({});
    const response = await sendRequest(formData);
    if (typeof response === 'string') {
      setStatus({ kind: 'failed', message: response });
      return;
    }

    switch (response.status) {
      case 'accepted':
        replacePhoto(null);
        setStatus({ kind: 'accepted', number: response.number });
        return;
      case 'invalid':
        showErrors(form, response.errors);
        return;
      case 'malformed':
        setStatus({ kind: 'failed', message: SERVER_ERROR });
        return;
      default:
        response satisfies never;
    }
  }

  function reset() {
    setStatus({ kind: 'editing' });
  }

  return { status, errors, photo, setFieldError, selectPhoto, removePhoto, submit, reset };
}
