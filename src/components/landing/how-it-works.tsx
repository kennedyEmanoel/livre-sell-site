import type { LandingCopy } from '@/config/landing-copy';
import { SectionTitle } from './section-title';

export function HowItWorks({ copy }: { copy: LandingCopy }) {
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-16 sm:gap-10 sm:px-6 sm:py-[88px]">
      <SectionTitle>{copy.stepsTitle}</SectionTitle>
      <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
        {copy.steps.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col gap-3 rounded-[20px] border border-line p-6 sm:p-7"
          >
            <span
              aria-hidden
              className="flex size-11 items-center justify-center rounded-full bg-brand text-xl font-extrabold"
            >
              {index + 1}
            </span>
            <h3 className="text-xl font-bold">{step.title}</h3>
            <p className="leading-[1.55] text-ink-secondary">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
