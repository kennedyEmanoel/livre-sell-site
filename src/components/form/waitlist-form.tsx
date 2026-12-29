'use client';

import { ArrowLeft, X } from 'lucide-react';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { site } from '@/config/site';
import type { CurrentMethod, Sells } from '@/generated/prisma/enums';
import { readSource } from '@/lib/source';
import type { WaitlistError, WaitlistSuccess } from '@/lib/waitlist-api';
import { MESSAGES, NAME_MAX_LENGTH } from '@/lib/waitlist-messages';
import { CURRENT_METHOD_OPTIONS, SELLS_OPTIONS } from '@/lib/waitlist-options';
import { formatWhatsapp, isValidWhatsapp } from '@/lib/whatsapp';
import { ChoiceStep } from './choice-step';
import { ProgressBar } from './progress-bar';
import { TOTAL_STEPS } from './step-parts';
import { SuccessStep } from './success-step';
import { SummaryStep } from './summary-step';
import { TextStep } from './text-step';
import { WhatsappStep } from './whatsapp-step';

type Answers = {
  name: string;
  whatsapp: string;
  sells: Sells | null;
  currentMethod: CurrentMethod | null;
  consent: boolean;
};

const EMPTY: Answers = {
  name: '',
  whatsapp: '',
  sells: null,
  currentMethod: null,
  consent: false,
};

const SUMMARY = TOTAL_STEPS - 1;

function getStepError(step: number, answers: Answers): string {
  if (step === 0 && !answers.name.trim()) return MESSAGES.name;
  if (step === 1 && !isValidWhatsapp(answers.whatsapp))
    return MESSAGES.whatsapp;
  if (step === 2 && !answers.sells) return MESSAGES.choice;
  if (step === 3 && !answers.currentMethod) return MESSAGES.choice;
  if (step === SUMMARY && !answers.consent) return MESSAGES.consent;
  return '';
}

/** Primeira pergunta ainda sem resposta válida. */
function getFurthestStep(answers: Answers): number {
  let step = 0;
  while (step < SUMMARY && !getStepError(step, answers)) step++;
  return step;
}

const getLabel = <T extends string>(
  options: { value: T; label: string }[],
  value: T | null,
) => options.find((option) => option.value === value)?.label ?? '';

type Props = { isFull: boolean; shareUrl: string };

export function WaitlistForm({ isFull, shareUrl }: Props) {
  const [answers, setAnswers] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<WaitlistSuccess | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const hasMoved = useRef(false);

  const firstName = answers.name.trim().split(/\s+/)[0];

  const goForward = useCallback((nextStep: number) => {
    // Cada pergunta entra no histórico: o "voltar" do celular volta uma
    // pergunta, em vez de sair do formulário.
    window.history.pushState({ waitlistStep: nextStep }, '');
    hasMoved.current = true;
    setError('');
    setStep(nextStep);
  }, []);

  useEffect(() => {
    function handlePopState(event: PopStateEvent) {
      const target = Number(event.state?.waitlistStep ?? 0);
      hasMoved.current = true;
      setError('');
      setStep(Math.min(target, getFurthestStep(answers)));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [answers]);

  // Antes da pintura e no mesmo toque, para o teclado do celular abrir.
  useLayoutEffect(() => {
    if (!hasMoved.current) return;
    window.scrollTo(0, 0);
    (titleRef.current ?? inputRef.current ?? groupRef.current)?.focus({
      preventScroll: true,
    });
  }, [step, result]);

  function update(change: Partial<Answers>) {
    setAnswers((current) => ({ ...current, ...change }));
    setError('');
  }

  const pickSells = useCallback(
    (sells: Sells) => {
      setAnswers((current) => ({ ...current, sells }));
      goForward(3);
    },
    [goForward],
  );

  const pickMethod = useCallback(
    (currentMethod: CurrentMethod) => {
      setAnswers((current) => ({ ...current, currentMethod }));
      goForward(SUMMARY);
    },
    [goForward],
  );

  async function send() {
    setIsSending(true);
    setError('');
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...answers,
          source: readSource(),
          website: honeypotRef.current?.value ?? '',
        }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok || !body) {
        setError(
          (body as WaitlistError | null)?.message ?? MESSAGES.serverError,
        );
        return;
      }
      hasMoved.current = true;
      setResult(body as WaitlistSuccess);
      // Volta ao início do histórico: daqui, "voltar" sai do formulário.
      window.history.go(-SUMMARY);
    } catch {
      setError(MESSAGES.networkError);
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (isSending) return;

    const stepError = getStepError(step, answers);
    if (stepError) {
      setError(stepError);
      inputRef.current?.focus();
      return;
    }
    if (step === SUMMARY) void send();
    else goForward(step + 1);
  }

  const isChoice = step === 2 || step === 3;
  const finalLabel = isFull
    ? 'Entrar na lista de espera'
    : 'Garantir minha vaga';
  const buttonLabel =
    step < SUMMARY ? 'Continuar' : isSending ? 'Enviando…' : finalLabel;

  return (
    <div className="flex min-h-dvh flex-col bg-brand-cream">
      <header className="mx-auto flex w-full max-w-[680px] flex-col gap-4 px-5 pt-4 sm:px-6 sm:pt-5">
        <div className="flex h-11 items-center justify-between">
          <div className="w-24">
            {step > 0 && !result && (
              <button
                type="button"
                onClick={() => window.history.back()}
                className="flex h-11 items-center gap-1.5 rounded-lg pr-3 text-[15px] font-semibold"
              >
                <ArrowLeft className="size-5" aria-hidden />
                Voltar
              </button>
            )}
          </div>
          <span className="text-lg font-extrabold tracking-tight">
            {site.name}
          </span>
          <div className="flex w-24 justify-end">
            <Link
              href="/"
              aria-label="Fechar"
              className="flex size-11 items-center justify-center rounded-full"
            >
              <X className="size-[22px]" aria-hidden />
            </Link>
          </div>
        </div>
        <ProgressBar
          percent={result ? 100 : Math.round(((step + 1) / TOTAL_STEPS) * 100)}
        />
      </header>

      <main className="mx-auto flex w-full max-w-[600px] flex-1 flex-col px-5 pt-10 pb-12 sm:justify-center sm:px-6 sm:py-14">
        {result ? (
          <div className="animate-step motion-reduce:animate-none">
            <SuccessStep
              result={result}
              firstName={firstName}
              whatsapp={formatWhatsapp(answers.whatsapp)}
              shareUrl={shareUrl}
              titleRef={titleRef}
            />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-6"
          >
            {/* Campo para enganar robôs: pessoas não veem nem alcançam. */}
            <div aria-hidden className="absolute -left-[9999px]">
              <label htmlFor="website">Não preencha este campo</label>
              <input
                id="website"
                name="website"
                ref={honeypotRef}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {/* A key refaz a transição a cada pergunta. */}
            <div key={step} className="animate-step motion-reduce:animate-none">
              {step === 0 && (
                <TextStep
                  id="name"
                  step={step}
                  title="Qual é o seu nome?"
                  help="É assim que vou te chamar no WhatsApp."
                  error={error}
                  inputRef={inputRef}
                  type="text"
                  autoComplete="given-name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  maxLength={NAME_MAX_LENGTH}
                  placeholder="Digite seu nome"
                  value={answers.name}
                  onChange={(event) => update({ name: event.target.value })}
                />
              )}
              {step === 1 && (
                <WhatsappStep
                  step={step}
                  title={`Prazer, ${firstName}! Qual é o seu WhatsApp?`}
                  help={`Com DDD. Vou te avisar por lá quando o ${isFull ? 'app abrir para mais gente' : 'teste abrir'}.`}
                  digits={answers.whatsapp}
                  error={error}
                  inputRef={inputRef}
                  onChange={(whatsapp) => update({ whatsapp })}
                />
              )}
              {step === 2 && (
                <ChoiceStep
                  id="sells"
                  step={step}
                  title="O que você vende?"
                  options={SELLS_OPTIONS}
                  selected={answers.sells}
                  error={error}
                  groupRef={groupRef}
                  onPick={pickSells}
                />
              )}
              {step === 3 && (
                <ChoiceStep
                  id="current-method"
                  step={step}
                  title="Como você anota o fiado hoje?"
                  options={CURRENT_METHOD_OPTIONS}
                  selected={answers.currentMethod}
                  error={error}
                  groupRef={groupRef}
                  onPick={pickMethod}
                />
              )}
              {step === SUMMARY && (
                <SummaryStep
                  step={step}
                  title={`Tudo certo, ${firstName}! Posso te avisar pelo WhatsApp?`}
                  rows={[
                    { label: 'Nome', value: answers.name.trim() },
                    {
                      label: 'WhatsApp',
                      value: formatWhatsapp(answers.whatsapp),
                    },
                    {
                      label: 'Vende',
                      value: getLabel(SELLS_OPTIONS, answers.sells),
                    },
                    {
                      label: 'Anota o fiado em',
                      value: getLabel(
                        CURRENT_METHOD_OPTIONS,
                        answers.currentMethod,
                      ),
                    },
                  ]}
                  consent={answers.consent}
                  consentSubject={isFull ? 'o app' : 'o teste'}
                  error={error}
                  groupRef={groupRef}
                  onConsentChange={(consent) => update({ consent })}
                />
              )}
            </div>

            {!isChoice && (
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  aria-disabled={isSending}
                  className="h-14 w-full rounded-full bg-brand px-8 text-[17px] font-extrabold text-on-brand transition-colors hover:bg-[#f0bc00] aria-disabled:opacity-70 sm:w-auto"
                >
                  {buttonLabel}
                </button>
                {step === SUMMARY ? (
                  <span className="w-full text-center text-sm text-ink-muted sm:w-auto">
                    Sem cartão. Leva 1 segundo.
                  </span>
                ) : (
                  <span className="hidden text-sm text-ink-muted sm:inline">
                    ou aperte Enter
                  </span>
                )}
              </div>
            )}
          </form>
        )}
      </main>
    </div>
  );
}
