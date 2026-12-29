import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/config/site';

export function Header({ cta }: { cta: string }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 bg-surface/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="shrink-0">
          <picture>
            <source
              media="(prefers-color-scheme: dark)"
              srcSet="/logo/livre-sell-nome-tema-escuro.svg"
            />
            <Image
              src="/logo/livre-sell-nome-fundo-claro.svg"
              alt={site.name}
              width={378}
              height={96}
              unoptimized
              loading="eager"
              className="h-8 w-auto sm:h-9"
            />
          </picture>
        </Link>
        <Link
          href="/vaga"
          className="flex h-11 items-center rounded-full bg-brand px-4 text-sm font-bold whitespace-nowrap text-on-brand transition-colors hover:bg-[#f0bc00] sm:px-5 sm:text-[15px]"
        >
          {cta}
        </Link>
      </div>
    </header>
  );
}
