import { Check } from 'lucide-react';
import Link from 'next/link';
import type { Ref } from 'react';
import { site } from '@/config/site';
import type { WaitlistSuccess } from '@/lib/waitlist-api';
import { MESSAGES } from '@/lib/waitlist-messages';
import { TITLE_CLASS } from './step-parts';

type Props = {
  result: WaitlistSuccess;
  firstName: string;
  /** Número já com a máscara. */
  whatsapp: string;
  shareUrl: string;
  titleRef: Ref<HTMLHeadingElement>;
};

function getTitle(result: WaitlistSuccess, firstName: string) {
  if (result.status === 'already_registered') {
    return `${MESSAGES.alreadyRegistered}, ${firstName}!`;
  }
  return result.hasSpot
    ? `Sua vaga está garantida, ${firstName}!`
    : `Você está na lista de espera, ${firstName}!`;
}

export function SuccessStep({
  result,
  firstName,
  whatsapp,
  shareUrl,
  titleRef,
}: Props) {
  // Espaços que não quebram, para o número ficar inteiro na mesma linha.
  const number = whatsapp.replaceAll(' ', '\u00a0').replace('-', '\u2011');
  const text = result.hasSpot
    ? `Quando o teste abrir, em ${site.testStart}, vou te chamar no WhatsApp ${number} com o link para instalar.`
    : `As ${site.totalSpots} primeiras vagas já foram preenchidas. Quando o app abrir para mais gente, vou te avisar no WhatsApp ${number}.`;

  return (
    <div className="flex flex-col items-center gap-[18px] text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-success-soft">
        <Check
          className="size-10 text-success dark:text-[#5fcf88]"
          strokeWidth={2.4}
          aria-hidden
        />
      </span>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className={`max-w-full outline-none ${TITLE_CLASS}`}
      >
        {getTitle(result, firstName)}
      </h1>
      <p className="max-w-[460px] text-lg leading-[1.55] text-ink-secondary">
        {text}
      </p>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${site.shareMessage} ${shareUrl}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 flex min-h-14 items-center rounded-full bg-ink px-5 py-2 text-base sm:px-7 sm:text-[17px] font-bold text-page transition-colors hover:bg-ink-strong"
      >
        Indicar para uma amiga que vende
      </a>
      <Link
        href="/"
        className="p-3 text-[15px] font-semibold text-mustard hover:underline"
      >
        Voltar para a página
      </Link>
    </div>
  );
}
