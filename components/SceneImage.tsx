import Image from 'next/image';

interface SceneImageProps {
  src: string;
}

/* Родитель задаёт размер и position: relative */
export function SceneImage({ src }: SceneImageProps) {
  return <Image src={src} alt="" fill className="object-contain p-8 md:p-12" />;
}
