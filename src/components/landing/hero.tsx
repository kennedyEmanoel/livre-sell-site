import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';
import type { LandingCopy } from '@/config/landing-copy';
import { site } from '@/config/site';
import type { Spots } from '@/lib/spots';
import { SpotsCounter } from './spots-counter';

const PERKS = [
  `${site.freeMonths} meses grátis`,
  'Preço de fundadora depois',
  'Sem cartão de crédito',
];

export function Hero({
  copy,
  spots,
}: {
  copy: LandingCopy;
  spots: Spots | null;
}) {
  return (
    <section className="bg-brand-cream">
      <div className="mx-auto flex max-w-[880px] flex-col items-center gap-5 px-5 pt-10 pb-14 text-center sm:gap-6 sm:px-6 sm:pt-[88px] sm:pb-24">
        <p className="flex items-center gap-2 rounded-full border border-brand-line bg-brand-soft px-3.5 py-1.5 text-[13px] font-semibold text-mustard-dark sm:text-sm">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full bg-[#e09a00]"
          />
          App em desenvolvimento · teste a partir de {site.testStart}
        </p>
        <h1 className="text-[36px] leading-[1.08] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl md:text-[60px] md:leading-[1.06]">
          {copy.heroTitle}
        </h1>
        <p className="max-w-[620px] text-[17px] leading-relaxed text-ink-secondary sm:text-xl">
          {copy.heroText}
        </p>
        {!spots?.isFull && (
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] sm:text-base">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-2">
                <Check
                  className="size-[22px] shrink-0 text-success"
                  strokeWidth={2.4}
                  aria-hidden
                />
                {perk}
              </li>
            ))}
          </ul>
        )}
        <Link
          href="/vaga"
          className="mt-2 flex h-16 items-center gap-2.5 rounded-full bg-brand px-8 text-lg font-extrabold transition-colors hover:bg-[#f0bc00] sm:px-10 sm:text-[19px]"
        >
          {copy.cta}
          <ArrowRight className="size-[22px]" strokeWidth={2.4} aria-hidden />
        </Link>
        {spots && <SpotsCounter spots={spots} />}
      </div>
    </section>
  );
}
