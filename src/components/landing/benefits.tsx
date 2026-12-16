import { site } from '@/config/site';
import { formatCents } from '@/lib/site-info';
import { SectionTitle } from './section-title';

const BENEFITS = [
  {
    highlight: `${site.freeMonths} meses`,
    title: 'Grátis, de verdade',
    text: 'Use o app completo sem pagar nada durante o teste. Sem cartão de crédito.',
  },
  {
    highlight: formatCents(site.founderPriceCents),
    suffix: '/mês',
    title: 'Preço de fundadora',
    text: 'Se quiser continuar depois do teste, você paga o preço de fundadora enquanto for assinante.',
  },
  {
    highlight: '1º',
    title: 'Antes de todo mundo',
    text: 'Você recebe o app antes do lançamento oficial e cada novidade em primeira mão.',
  },
  {
    highlight: 'Você',
    title: 'Ajuda a construir',
    text: 'Conversa direta comigo. O que você pedir e fizer sentido para todas, eu coloco no app.',
  },
];

export function Benefits() {
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-16 sm:gap-10 sm:px-6 sm:py-[88px]">
      <SectionTitle>O que as {site.totalSpots} primeiras ganham</SectionTitle>
      <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {BENEFITS.map((item, index) => (
          <li
            key={item.title}
            className={`flex flex-col gap-2.5 rounded-[20px] p-6 sm:p-7 ${index === 0 ? 'bg-brand-soft' : 'bg-surface'}`}
          >
            <p className="text-4xl font-extrabold whitespace-nowrap">
              {item.highlight}
              {item.suffix && (
                <span className="text-lg font-bold">{item.suffix}</span>
              )}
            </p>
            <h3 className="text-[19px] font-bold">{item.title}</h3>
            <p className="text-[15px] leading-[1.55] text-ink-secondary">
              {item.text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
