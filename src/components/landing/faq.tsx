import { ChevronDown } from 'lucide-react';
import { site } from '@/config/site';
import { SectionTitle } from './section-title';

export function Faq({ freeAnswer }: { freeAnswer: string }) {
  const items = [
    { question: 'É grátis mesmo?', answer: freeAnswer },
    {
      question: 'Quando o app fica pronto?',
      answer: `O teste está previsto para ${site.testStart}. Quem está na lista recebe o aviso primeiro, pelo WhatsApp.`,
    },
    { question: 'Funciona no meu celular?', answer: site.platforms },
    {
      question: 'O que vocês fazem com os meus dados?',
      answer:
        'Seu nome e WhatsApp servem só para falar com você sobre o teste. Não vendemos nem passamos para ninguém, e você pode pedir para sair da lista quando quiser.',
    },
  ];

  return (
    <section className="mx-auto flex max-w-[820px] flex-col gap-7 px-5 py-16 sm:px-6 sm:py-[88px]">
      <SectionTitle>Dúvidas</SectionTitle>
      <div className="flex flex-col gap-3">
        {items.map((item, index) => (
          <details
            key={item.question}
            open={index === 0}
            className="group rounded-2xl border border-line"
          >
            <summary className="flex list-none items-center justify-between gap-4 rounded-2xl px-5 py-5 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown
                aria-hidden
                className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <p className="px-5 pb-5 leading-[1.55] text-ink-secondary">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
