import { useLayoutEffect, useRef, type RefObject } from 'react';
import { formatWhatsapp, normalizeWhatsapp } from '@/lib/whatsapp';
import { TextStep } from './text-step';

const countDigits = (text: string) => text.replace(/\D/g, '').length;

/** Posição no texto com máscara logo depois do enésimo dígito. */
function positionAfterDigits(text: string, digits: number) {
  let position = 0;
  for (let seen = 0; position < text.length && seen < digits; position++) {
    if (/\d/.test(text[position])) seen++;
  }
  return position;
}

type Props = {
  step: number;
  title: string;
  help: string;
  /** Só os dígitos. */
  digits: string;
  error: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (digits: string) => void;
};

export function WhatsappStep({
  step,
  title,
  help,
  digits,
  error,
  inputRef,
  onChange,
}: Props) {
  // Guarda onde o cursor deve ficar, para poder corrigir o meio do número.
  const caret = useRef<number | null>(null);
  const masked = formatWhatsapp(digits);

  useLayoutEffect(() => {
    if (caret.current === null) return;
    inputRef.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [masked, inputRef]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { value, selectionStart } = event.target;
    const typedDigits = countDigits(value);
    // Número já completo: ignora um dígito a mais.
    if (digits.length === 11 && typedDigits === 12) return;

    const next = normalizeWhatsapp(value).slice(0, 11);
    const isAtEnd = selectionStart === null || selectionStart === value.length;
    if (!isAtEnd && countDigits(next) === typedDigits) {
      const before = countDigits(value.slice(0, selectionStart));
      caret.current = positionAfterDigits(formatWhatsapp(next), before);
    }
    onChange(next);
  }

  return (
    <TextStep
      id="whatsapp"
      step={step}
      title={title}
      help={help}
      error={error}
      inputRef={inputRef}
      type="tel"
      inputMode="numeric"
      autoComplete="tel"
      enterKeyHint="next"
      placeholder="(00) 0 0000-0000"
      value={masked}
      onChange={handleChange}
    />
  );
}
