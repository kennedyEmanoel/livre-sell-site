/** Estilo do título de cada pergunta. */
export const TITLE_CLASS =
  'text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em] text-balance break-words sm:text-4xl';

export const TOTAL_STEPS = 5;

export function StepCount({ step }: { step: number }) {
  return (
    <p className="text-sm font-bold text-mustard-dark">
      {step + 1} de {TOTAL_STEPS}
    </p>
  );
}

export function FieldError({ id, message }: { id: string; message: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-[15px] font-semibold text-danger">
      {message}
    </p>
  );
}
