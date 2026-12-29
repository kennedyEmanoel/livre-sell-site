import type { InputHTMLAttributes, Ref } from 'react';
import { FieldError, StepCount, TITLE_CLASS } from './step-parts';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  step: number;
  title: string;
  help: string;
  error: string;
  inputRef: Ref<HTMLInputElement>;
};

export function TextStep({
  id,
  step,
  title,
  help,
  error,
  inputRef,
  ...input
}: Props) {
  return (
    <div className="flex flex-col gap-4">
      <StepCount step={step} />
      <h1>
        <label htmlFor={id} className={`block ${TITLE_CLASS}`}>
          {title}
        </label>
      </h1>
      <p id={`${id}-help`} className="text-[17px] text-ink-secondary">
        {help}
      </p>
      <input
        {...input}
        id={id}
        ref={inputRef}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error ${id}-help` : `${id}-help`}
        className="h-16 w-full rounded-2xl border-2 border-line-strong bg-card px-[18px] text-[22px] placeholder:text-[#757575] dark:placeholder:text-ink-muted aria-invalid:border-danger"
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
