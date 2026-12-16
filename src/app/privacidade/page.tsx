import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactLink } from '@/components/contact-link';
import { site } from '@/config/site';

export const metadata: Metadata = {
  title: 'Política de privacidade',
  // Rascunho: tire esta linha depois de revisar o texto.
  robots: { index: false },
};

const h2 = 'mt-4 text-xl font-bold';

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex max-w-[720px] flex-col gap-4 px-5 py-10 leading-relaxed text-ink-secondary sm:px-6 sm:py-16 [&_h1]:text-ink [&_h2]:text-ink">
      <Link
        href="/"
        className="flex items-center gap-1.5 self-start py-2 font-semibold text-mustard"
      >
        <ArrowLeft className="size-5" aria-hidden />
        Voltar para a página
      </Link>
      <p className="rounded-xl border border-brand-line bg-brand-soft px-4 py-3 font-semibold text-mustard-dark">
        [RASCUNHO — revisar antes de publicar]
      </p>
      <h1 className="text-4xl leading-tight font-extrabold tracking-tight">
        Política de privacidade
      </h1>
      <p>
        Esta página explica o que acontece com os dados que você informa na
        lista de espera do {site.name}.
      </p>

      <h2 className={h2}>Quais dados eu peço</h2>
      <ul className="list-disc pl-5">
        <li>Seu nome e seu WhatsApp.</li>
        <li>O que você vende e como você anota o fiado hoje.</li>
        <li>A data e a hora em que você aceitou receber mensagens.</li>
        <li>
          De onde você veio, quando o link traz essa informação (por exemplo,
          Instagram).
        </li>
      </ul>

      <h2 className={h2}>Para que eles servem</h2>
      <p>
        Só para falar com você sobre o teste do {site.name} pelo WhatsApp e
        entender quem vai usar o app. Seus dados não são vendidos nem
        compartilhados para outros fins.
      </p>

      <h2 className={h2}>Proteção contra robôs</h2>
      <p>
        Para limitar tentativas repetidas, o site guarda um código gerado a
        partir do endereço de internet (IP) de quem envia o formulário. O IP em
        si não é gravado, e esses códigos são apagados periodicamente.
      </p>

      <h2 className={h2}>Onde eles ficam</h2>
      <p>
        Num banco de dados de acesso restrito, em serviços de hospedagem usados
        para manter este site no ar.
      </p>

      <h2 className={h2}>Como sair da lista ou apagar seus dados</h2>
      <p>
        Escreva para <ContactLink className="font-semibold text-mustard" /> ou
        responda a qualquer mensagem minha no WhatsApp pedindo a exclusão. Seus
        dados serão apagados do banco. Você também pode pedir para ver ou
        corrigir o que está guardado.
      </p>
    </main>
  );
}
