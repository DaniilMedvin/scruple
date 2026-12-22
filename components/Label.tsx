import { LABEL } from '@/lib/label';

/* Размеры в cqw: этикетка масштабируется целиком, как картинка */
export function Label() {
  return (
    <div className="@container mx-auto w-full max-w-228">
      <div className="bg-bone aspect-[4/1.6] p-[2cqw] text-[4.3cqw] leading-tight">
        <div className="border-ink flex h-full flex-col justify-between border px-[3cqw] py-[1.5cqw]">
          <div className="border-ink flex items-center justify-between border-b text-[7cqw] leading-none font-bold">
            <p className="pb-[1cqw]">{LABEL.brand}</p>
            <p aria-hidden="true">{LABEL.sign}</p>
          </div>
          <p className="font-bold">{LABEL.substance}</p>
          {LABEL.details.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
