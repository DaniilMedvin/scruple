/* Размеры в cqw: этикетка масштабируется целиком, как картинка */
export function Label() {
  return (
    <div className="@container mx-auto w-full max-w-228">
      <div className="bg-bone aspect-[4/1.6] p-[2cqw] text-[4.3cqw] leading-tight">
        <div className="border-ink flex h-full flex-col justify-between border px-[3cqw] py-[1.5cqw]">
          <div className="border-ink flex items-center justify-between border-b text-[7cqw] leading-none font-bold">
            <p className="pb-[1cqw]">Scruple</p>
            <p aria-hidden="true">℈</p>
          </div>
          <p className="font-bold">Образец. Вещество А, 5 мг</p>
          <p>Приготовлено: 12.01.2027</p>
          <p>Хранить до: 11.02.2027</p>
          <p>Фармацевт: Образец О. О.</p>
        </div>
      </div>
    </div>
  );
}
