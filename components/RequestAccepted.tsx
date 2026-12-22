import { useEffect, useRef } from 'react';

interface RequestAcceptedProps {
  number: string;
  onReset: () => void;
}

export function RequestAccepted({ number, onReset }: RequestAcceptedProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Форма исчезла вместе с фокусом, переносим его на итог
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="mt-8">
      <h3 ref={headingRef} tabIndex={-1} className="text-subtitle text-success outline-none">
        Заявка принята
      </h3>
      <p className="mt-2">Номер демо-заявки: {number}</p>
      <p className="bg-sand mt-4 p-4">
        Проект учебный: телефон и фото не сохранены, звонка не будет.
      </p>
      <button type="button" onClick={onReset} className="button-secondary mt-8 cursor-pointer">
        Отправить ещё одну
      </button>
    </div>
  );
}
