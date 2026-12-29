import type { Ref } from 'react';
import { FieldError, StepCount, TITLE_CLASS } from './step-parts';

type Props = {
  step: number;
  title: string;
  rows: { label: string; value: string }[];
  consent: boolean;
  /** Assunto das mensagens que a pessoa aceita receber. */
  consentSubject: string;
  error: string;
  groupRef: Ref<HTMLDivElement>;
  onConsentChange: (consent: boolean) => void;
};

export function SummaryStep({
  step,
  title,
  rows,
  consent,
  consentSubject,
  error,
  groupRef,
  onConsentChange,
}: Props) {
  return (
    <div
      ref={groupRef}
      tabIndex={-1}
      role="group"
      aria-labelledby="summary-title"
      className="flex flex-col gap-4 outline-none"
    >
      <StepCount step={step} />
      <h1 id="summary-title" className={TITLE_CLASS}>
        {title}
      </h1>
      <dl className="rounded-2xl border border-line bg-card px-[18px] py-1">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex justify-between gap-3 border-t border-[#f0f0f0] py-3 dark:border-line first:border-0"
          >
            <dt className="shrink-0 text-ink-muted">{row.label}</dt>
            <dd className="min-w-0 text-right font-semibold break-words">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex items-start gap-3 text-[15px] leading-normal text-[#3a3a3a] dark:text-ink-secondary">
        <input
          id="consent"
          type="checkbox"
          checked={consent}
          onChange={(event) => onConsentChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'summary-error' : undefined}
          className="mt-px size-[22px] shrink-0 accent-ink"
        />
        <label htmlFor="consent" className="cursor-pointer">
          Aceito receber mensagens do Livre Sell no WhatsApp sobre{' '}
          {consentSubject}. Li a{' '}
          {/* Em outra aba, para não perder as respostas. */}
          <a
            href="/privacidade"
            target="_blank"
            className="font-semibold text-mustard underline"
          >
            política de privacidade
            <span className="sr-only"> (abre em outra aba)</span>
          </a>
          .
        </label>
      </div>
      <FieldError id="summary-error" message={error} />
    </div>
  );
}
