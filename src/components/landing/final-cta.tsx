import Link from 'next/link';
import type { LandingCopy } from '@/config/landing-copy';

export function FinalCta({ copy }: { copy: LandingCopy }) {
  return (
    <section className="bg-brand">
      <div className="mx-auto flex max-w-[900px] flex-col items-center gap-5 px-5 py-16 text-center sm:px-6 sm:py-20">
        <h2 className="text-[34px] leading-[1.1] font-extrabold tracking-[-0.02em] text-balance sm:text-[46px]">
          {copy.finalTitle}
        </h2>
        <p className="text-[17px] leading-[1.55] text-[#3d3300] sm:text-[19px]">
          {copy.finalText}
        </p>
        <Link
          href="/vaga"
          className="flex h-[58px] items-center rounded-full bg-ink px-8 text-[17px] font-bold text-white transition-colors hover:bg-black"
        >
          {copy.cta}
        </Link>
      </div>
    </section>
  );
}
