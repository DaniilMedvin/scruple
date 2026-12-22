import { COUNTRIES, DEFAULT_COUNTRY } from '@/lib/countries';
import { FieldError } from './FieldError';

interface PhoneFieldProps {
  error?: string;
  autoFocus: boolean;
  onChange: () => void;
}

const CONTROL =
  'rounded-control border-ink-soft bg-paper aria-invalid:border-error h-11 w-full min-w-0 border px-3 aria-invalid:border-2';

export function PhoneField({ error, autoFocus, onChange }: PhoneFieldProps) {
  return (
    <div>
      <label htmlFor="phone" className="font-medium">
        Телефон
      </label>
      <p id="phone-hint" className="text-ink-soft mt-1 text-sm">
        Выберите страну и введите номер без её кода, например 0XX&nbsp;XXX&nbsp;XX&nbsp;XX
      </p>
      <div className="mt-2 grid gap-2 lg:grid-cols-2">
        <select
          name="country"
          aria-label="Страна"
          defaultValue={DEFAULT_COUNTRY}
          onChange={onChange}
          className={CONTROL}
        >
          {COUNTRIES.map(({ iso, name, code }) => (
            <option key={iso} value={iso}>
              {name}, +{code}
            </option>
          ))}
        </select>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel-national"
          autoFocus={autoFocus}
          aria-describedby="phone-hint phone-error"
          aria-invalid={Boolean(error)}
          onChange={onChange}
          className={CONTROL}
        />
      </div>
      <FieldError id="phone-error" message={error} />
    </div>
  );
}
