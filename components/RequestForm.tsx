'use client';

import { useState, type FormEvent } from 'react';
import { useRequestForm } from '@/hooks/useRequestForm';
import { FieldError } from './FieldError';
import { PhotoField } from './PhotoField';
import { RequestAccepted } from './RequestAccepted';

const SUBMIT_LABEL = {
  editing: 'Отправить рецепт',
  sending: 'Отправляем…',
  failed: 'Повторить',
};

export function RequestForm() {
  const { status, errors, photo, setFieldError, selectPhoto, removePhoto, submit, reset } =
    useRequestForm();
  const [hasReset, setHasReset] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(event.currentTarget);
  }

  function handleReset() {
    setHasReset(true);
    reset();
  }

  if (status.kind === 'accepted') {
    return <RequestAccepted number={status.number} onReset={handleReset} />;
  }

  const isSending = status.kind === 'sending';

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-8 grid gap-8">
      <div>
        <label htmlFor="phone" className="font-medium">
          Телефон
        </label>
        <p id="phone-hint" className="text-ink-soft mt-1 text-sm">
          Например, +7 (000) 000-00-00
        </p>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          autoFocus={hasReset}
          aria-describedby="phone-hint phone-error"
          aria-invalid={Boolean(errors.phone)}
          onChange={() => setFieldError('phone')}
          className="rounded-control border-ink-soft bg-paper aria-invalid:border-error mt-2 h-11 w-full border px-3 aria-invalid:border-2"
        />
        <FieldError id="phone-error" message={errors.phone} />
      </div>

      <PhotoField
        photo={photo}
        error={errors.photo}
        onSelect={selectPhoto}
        onRemove={removePhoto}
      />

      <div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            name="consent"
            type="checkbox"
            aria-describedby="consent-error"
            aria-invalid={Boolean(errors.consent)}
            onChange={() => setFieldError('consent')}
            className="accent-ochre size-5 shrink-0"
          />
          Согласен на обработку телефона и фото для этой заявки
        </label>
        <FieldError id="consent-error" message={errors.consent} />
      </div>

      <div className="grid gap-4">
        <p className="bg-sand p-4">
          Это учебный проект. Не отправляйте настоящий рецепт: файл не сохраняется, никто не
          перезвонит.
        </p>
        <div role="alert">
          {status.kind === 'failed' && <p className="text-error">{status.message}</p>}
        </div>
        {/* aria-disabled вместо disabled: иначе кнопка теряет фокус при отправке */}
        <button
          type="submit"
          aria-disabled={isSending}
          className="button-primary aria-disabled:bg-ink-soft cursor-pointer justify-self-start aria-disabled:cursor-wait"
        >
          {SUBMIT_LABEL[status.kind]}
        </button>
        <p role="status" className="sr-only">
          {isSending && 'Отправляем заявку'}
        </p>
      </div>
    </form>
  );
}
