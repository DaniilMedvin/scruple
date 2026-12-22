import Image from 'next/image';

interface SceneSlotProps {
  src: string;
  className?: string;
}

export function SceneSlot({ src, className = '' }: SceneSlotProps) {
  return (
    <div className={`bg-ochre relative ${className}`}>
      <Image src={src} alt="" fill className="object-contain p-8 md:p-12" />
    </div>
  );
}
