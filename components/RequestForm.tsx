import { useState, type FormEvent } from 'react';
import type { useRequestForm } from '@/hooks/useRequestForm';
import { FieldError } from './FieldError';
import { PhoneField } from './PhoneField';
import { PhotoField } from './PhotoField';
import { RequestAccepted } from './RequestAccepted';

const SUBMIT_LABEL = {
  editing: 'Отправить рецепт',
  sending: 'Отправляем…',
  failed: 'Повторить',
};

export function RequestForm({ form }: { form: ReturnType<typeof useRequestForm> }) {
  const { status, errors, photo, setFieldError, selectPhoto, removePhoto, submit, reset } = form;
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
      <PhoneField
        error={errors.phone}
        autoFocus={hasReset}
        onChange={() => setFieldError('phone')}
      />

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
