import { ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import { site } from '@/config/site';

const FEATURES = [
  {
    title: 'Vender à vista ou no fiado em segundos',
    text: 'Parcelado, com entrada, ou o "paga quando puder".',
  },
  {
    title: 'Saber quem deve, quanto e até quando',
    text: 'Parcelas atrasadas em vermelho, sem precisar procurar no caderno.',
  },
  {
    title: 'Cobrar pelo WhatsApp com um toque',
    text: 'Mensagem pronta e Pix copia e cola com o valor certo.',
  },
  {
    title: 'Controlar estoque e lucro',
    text: 'Funciona até sem internet, na rua ou em casa.',
  },
];

export function AppPreview() {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-10 px-5 py-16 sm:px-6 sm:py-[88px] lg:flex-row-reverse lg:gap-14">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <p className="self-start rounded-full bg-brand px-3.5 py-1.5 text-sm font-semibold text-ink">
            Uma prévia do que vem aí
          </p>
          <h2 className="text-[32px] leading-[1.1] font-extrabold tracking-[-0.02em] sm:text-[44px]">
            O que você vai poder fazer
          </h2>
          <ul className="flex flex-col gap-4">
            {FEATURES.map((feature) => (
              <li
                key={feature.title}
                className="flex flex-col gap-1 border-b border-dark-line pb-4 last:border-0 last:pb-0"
              >
                <h3 className="text-lg font-bold">{feature.title}</h3>
                <p className="leading-normal text-dark-text">{feature.text}</p>
              </li>
            ))}
          </ul>
          <p className="text-sm text-dark-muted">
            Telas da versão em desenvolvimento. Podem mudar até o lançamento.
          </p>
        </div>
        <div className="w-full max-w-[280px] shrink-0 overflow-hidden rounded-[40px] border-[10px] border-dark-line bg-dark-line sm:max-w-[312px]">
          {site.images.appHome ? (
            <Image
              src={site.images.appHome}
              alt={`Tela inicial do app ${site.name}`}
              width={390}
              height={844}
              sizes="312px"
              className="h-auto w-full rounded-[30px]"
            />
          ) : (
            <div className="flex aspect-[390/844] flex-col items-center justify-center gap-3 rounded-[30px] bg-brand-cream p-6 text-center text-sm font-semibold text-mustard-dark">
              <ShoppingBag className="size-10" aria-hidden />
              Imagem da tela inicial do app
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
