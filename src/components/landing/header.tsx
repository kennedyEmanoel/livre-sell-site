import Image from 'next/image';
import Link from 'next/link';
import { ThemeMenu } from '@/components/theme-menu';
import { site } from '@/config/site';

const logo = {
  width: 378,
  height: 96,
  unoptimized: true,
  loading: 'eager',
} as const;
const logoSize = 'h-8 w-auto max-[379px]:h-7 max-[339px]:h-6 sm:h-9';

export function Header({ cta }: { cta: string }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 bg-surface/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-1 px-4 max-[339px]:px-3 sm:px-6">
        <Link href="/" className="shrink-0">
          <Image
            {...logo}
            alt={site.name}
            src="/logo/livre-sell-nome-fundo-claro.svg"
            className={`${logoSize} dark:hidden`}
          />
          <Image
            {...logo}
            alt={site.name}
            src="/logo/livre-sell-nome-tema-escuro.svg"
            className={`${logoSize} hidden dark:block`}
          />
        </Link>
        <div className="flex items-center gap-1 sm:gap-3">
          <ThemeMenu />
          <Link
            href="/vaga"
            className="flex h-11 items-center rounded-full bg-brand px-4 text-sm font-bold whitespace-nowrap text-on-brand transition-colors hover:bg-[#f0bc00] max-[379px]:px-3 max-[379px]:text-[13px] sm:px-5 sm:text-[15px]"
          >
            {cta}
          </Link>
        </div>
      </div>
    </header>
  );
}
