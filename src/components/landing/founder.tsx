import Image from 'next/image';
import { site } from '@/config/site';

export function Founder() {
  const { founder, images } = site;
  return (
    <section className="bg-surface">
      <div className="mx-auto flex max-w-[900px] flex-col items-center gap-6 px-5 py-14 sm:flex-row sm:gap-8 sm:px-6 sm:py-[72px]">
        {images.founder ? (
          <Image
            src={images.founder}
            alt={`Foto de ${founder.name}`}
            width={140}
            height={140}
            className="size-[140px] shrink-0 rounded-full object-cover"
          />
        ) : (
          <div
            aria-hidden
            className="flex size-[140px] shrink-0 items-center justify-center rounded-full bg-brand-soft text-5xl font-extrabold text-mustard-dark"
          >
            {founder.initials}
          </div>
        )}
        <div className="flex flex-col gap-3">
          <h2 className="text-[28px] font-extrabold">Quem está criando</h2>
          <p className="text-[17px] leading-relaxed text-ink-secondary">
            Oi, eu sou o {founder.name}. {founder.story}
          </p>
        </div>
      </div>
    </section>
  );
}
