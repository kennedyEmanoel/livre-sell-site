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

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 bg-surface">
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
        <ThemeMenu />
      </div>
    </header>
  );
}
