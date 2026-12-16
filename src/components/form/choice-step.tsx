import { useEffect, type Ref } from 'react';
import { FieldError, StepCount, TITLE_CLASS } from './step-parts';

const KEYS = 'ABCD';

type Props<T extends string> = {
  id: string;
  step: number;
  title: string;
  options: { value: T; label: string }[];
  selected: T | null;
  error: string;
  groupRef: Ref<HTMLDivElement>;
  onPick: (value: T) => void;
};

export function ChoiceStep<T extends string>({
  id,
  step,
  title,
  options,
  selected,
  error,
  groupRef,
  onPick,
}: Props<T>) {
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat)
        return;
      const index = KEYS.indexOf(event.key.toUpperCase());
      if (event.key.length === 1 && index >= 0 && options[index]) {
        onPick(options[index].value);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [options, onPick]);

  return (
    <div
      ref={groupRef}
      tabIndex={-1}
      role="group"
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-4 outline-none"
    >
      <StepCount step={step} />
      <h1 id={`${id}-title`} className={TITLE_CLASS}>
        {title}
      </h1>
      <div className="flex flex-col gap-2.5">
        {options.map((option, index) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === selected}
            onClick={() => onPick(option.value)}
            className="flex min-h-[60px] items-center gap-3.5 rounded-[14px] border-2 border-line-strong bg-white px-4 text-left text-lg font-semibold transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            <span
              aria-hidden
              className="flex size-[30px] shrink-0 items-center justify-center rounded-lg border border-line-strong text-sm font-bold"
            >
              {KEYS[index]}
            </span>
            {option.label}
          </button>
        ))}
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
