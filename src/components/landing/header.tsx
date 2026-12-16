import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { site } from '@/config/site';

export function Header({ cta }: { cta: string }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <span className="flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-ink">
            <ShoppingBag className="size-[22px] text-brand" aria-hidden />
          </span>
          <span className="text-lg font-extrabold tracking-tight whitespace-nowrap sm:text-xl">
            {site.name}
          </span>
        </span>
        <Link
          href="/vaga"
          className="flex h-11 items-center rounded-full bg-brand px-4 text-sm font-bold whitespace-nowrap transition-colors hover:bg-[#f0bc00] sm:px-5 sm:text-[15px]"
        >
          {cta}
        </Link>
      </div>
    </header>
  );
}
