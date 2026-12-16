import Link from 'next/link';
import { ContactLink } from '@/components/contact-link';
import { site } from '@/config/site';

export function Footer() {
  return (
    <footer className="on-dark bg-footer text-[#d4d4d4]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-9 text-sm sm:px-6">
        <span className="text-lg font-extrabold text-white">{site.name}</span>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/privacidade" className="py-1 hover:underline">
            Política de privacidade
          </Link>
          <ContactLink className="py-1 hover:underline" />
        </nav>
        <span>© 2026 {site.name}</span>
      </div>
    </footer>
  );
}
