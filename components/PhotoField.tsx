import Image from 'next/image';
import { useRef, type ChangeEvent, type DragEvent } from 'react';
import { PHOTO_TYPES } from '@/lib/requestSchema';
import { FieldError } from './FieldError';

interface PhotoFieldProps {
  photo: { file: File; url: string } | null;
  error?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export function PhotoField({ photo, error, onSelect, onRemove }: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Без сброса повторный выбор того же файла не вызовет событие
    event.target.value = '';
    if (file) onSelect(file);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) onSelect(file);
  }

  function handleRemove() {
    onRemove();
    inputRef.current?.focus();
  }

  return (
    <div>
      <p id="photo-label" className="font-medium">
        Фото рецепта
      </p>
      <p id="photo-hint" className="text-ink-soft mt-1 text-sm">
        JPEG, PNG или WebP, до 10 МБ
      </p>
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        className={`rounded-control mt-2 flex flex-wrap items-center gap-4 border-dashed p-4 ${error ? 'border-error border-2' : 'border-ink-soft border'}`}
      >
        {photo && (
          <>
            <Image
              src={photo.url}
              alt="Выбранное фото рецепта"
              width={96}
              height={96}
              unoptimized
              className="size-24 object-cover"
            />
            <p className="min-w-0 flex-1 basis-32 text-sm break-words">{photo.file.name}</p>
          </>
        )}
        <input
          ref={inputRef}
          id="photo"
          name="photo"
          type="file"
          accept={PHOTO_TYPES.join(',')}
          aria-labelledby="photo-label photo-action"
          aria-describedby="photo-hint photo-error"
          aria-invalid={Boolean(error)}
          onChange={handleChange}
          className="peer sr-only"
        />
        <label
          id="photo-action"
          htmlFor="photo"
          className="button-secondary peer-focus-visible:outline-ink cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2"
        >
          {photo ? 'Заменить' : 'Выбрать фото'}
        </label>
        {photo ? (
          <button type="button" onClick={handleRemove} className="button-secondary cursor-pointer">
            Удалить
          </button>
        ) : (
          <span className="text-ink-soft hidden text-sm md:inline">или перетащите его сюда</span>
        )}
      </div>
      <FieldError id="photo-error" message={error} />
    </div>
  );
}
