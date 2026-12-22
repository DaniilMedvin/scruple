import { useEffect, useRef, useState } from 'react';

interface Photo {
  file: File;
  url: string;
}

/** Хранит выбранное фото и ссылку для предпросмотра, освобождает ссылку при замене. */
export function usePhotoPreview() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const urlRef = useRef<string | null>(null);

  function replacePhoto(file: File | null) {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = file && URL.createObjectURL(file);
    setPhoto(file && urlRef.current ? { file, url: urlRef.current } : null);
  }

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  return { photo, replacePhoto };
}
