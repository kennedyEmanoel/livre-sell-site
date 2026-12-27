import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ContactLink } from '@/components/contact-link';
import { site } from '@/config/site';
import { isPending } from '@/lib/site-info';

/** Rascunho até tudo o que ela cita em config/site.ts estar preenchido. */
const isDraft = [site.contactEmail, ...Object.values(site.appPrivacy)].some(
  isPending,
);

export const metadata: Metadata = {
  title: 'Política de privacidade do aplicativo',
  robots: { index: !isDraft },
};

function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="flex flex-col gap-4">
      <h2 className="mt-4 text-xl font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

const list = 'flex list-disc flex-col gap-2 pl-5';
const contact = <ContactLink className="font-semibold text-mustard" />;

/** O app abre esta página pelo Perfil, e a Play Store pede o endereço dela. */
export default function AppPrivacyPage() {
  const { responsible, hosting, emailProvider, backupDays, updatedOn } =
    site.appPrivacy;
  return (
    <main className="mx-auto flex max-w-[720px] flex-col gap-4 px-5 py-10 leading-relaxed text-ink-secondary sm:px-6 sm:py-16">
      <Link
        href="/"
        className="flex items-center gap-1.5 self-start py-2 font-semibold text-mustard"
      >
        <ArrowLeft className="size-5" aria-hidden />
        Voltar para a página
      </Link>
      {isDraft && (
        <p className="rounded-xl border border-brand-line bg-brand-soft px-4 py-3 font-semibold text-mustard-dark">
          [RASCUNHO: preencha os itens entre colchetes em src/config/site.ts]
        </p>
      )}
      <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-ink">
        Política de privacidade do aplicativo
      </h1>
      <p>
        Esta página explica quais dados o aplicativo {site.name} guarda, para
        que eles servem e como apagar tudo. Atualizada em {updatedOn}. A lista
        de espera deste site tem{' '}
        <Link href="/privacidade" className="font-semibold text-mustard">
          uma política própria
        </Link>
        .
      </p>
      <p>
        Responsável pelo aplicativo: {responsible}. Contato para qualquer
        assunto de privacidade: {contact}.
      </p>

      <Section title="Quais dados o aplicativo guarda">
        <ul className={list}>
          <li>
            <strong>Sua conta:</strong> nome, e-mail e senha. A senha é guardada
            só de forma embaralhada, que ninguém consegue ler. Se você entra com
            o Google, guardamos também o código que identifica a sua conta
            Google, e nunca a senha dela.
          </li>
          <li>
            <strong>Seu negócio:</strong> nome, chave Pix, nome de quem recebe,
            cidade, prazo do fiado, saldo inicial do caixa e os textos das
            mensagens de cobrança.
          </li>
          <li>
            <strong>Seus clientes:</strong> o nome e, se você preencher, o
            telefone e as observações.
          </li>
          <li>
            <strong>Suas fornecedoras</strong> (no consignado): nome, telefone,
            se você preencher, e as comissões combinadas.
          </li>
          <li>
            <strong>Suas vendas e contas:</strong> produtos, preços, custos,
            estoque, vendas, parcelas, pagamentos, datas de cobrança, caixa,
            despesas e maletas.
          </li>
        </ul>
        <p>
          O aplicativo não pede a sua localização, não lê a agenda de contatos,
          não acompanha o que você faz em outros aplicativos e não mostra
          anúncios.
        </p>
      </Section>

      <Section title="Para que eles servem">
        <ul className={list}>
          <li>
            Fazer o aplicativo funcionar: registrar vendas, controlar o fiado e
            o estoque, montar a cobrança e calcular caixa e lucro.
          </li>
          <li>
            Manter uma cópia dos seus registros, para você não perder tudo se
            trocar de celular.
          </li>
          <li>Reconhecer você no login e proteger a sua conta.</li>
          <li>Responder quando você pede ajuda.</li>
        </ul>
        <p>
          Tratamos os dados da sua conta e do seu negócio para prestar o serviço
          que você contratou ao criar a conta. Os dados não são vendidos nem
          usados para publicidade.
        </p>
      </Section>

      <Section title="Os dados dos seus clientes">
        <p>
          Quem decide cadastrar um cliente ou uma fornecedora é você. Esses
          dados são usados só para o aplicativo funcionar para você, e as outras
          pessoas que usam o {site.name} não têm acesso a eles. Cadastre só o
          necessário e, se um cliente pedir, corrija os dados dele no próprio
          aplicativo ou fale com a gente.
        </p>
      </Section>

      <Section title="Onde os dados ficam">
        <ul className={list}>
          <li>
            <strong>No seu celular,</strong> para o aplicativo funcionar sem
            internet. Dependendo dos ajustes do aparelho, eles também podem
            entrar no backup que o próprio Android ou iPhone faz.
          </li>
          <li>
            <strong>Nos nossos servidores,</strong> quando há internet. O envio
            é feito por conexão protegida, e cada conta só acessa os próprios
            dados.
          </li>
        </ul>
      </Section>

      <Section title="Com quem os dados são compartilhados">
        <p>
          Só com os serviços necessários para o aplicativo funcionar. Alguns
          podem guardar os dados fora do Brasil.
        </p>
        <ul className={list}>
          <li>
            <strong>Hospedagem</strong> ({hosting}): guarda os dados do
            aplicativo.
          </li>
          <li>
            <strong>Envio de e-mail</strong> ({emailProvider}): recebe o seu
            e-mail para entregar o código de &ldquo;Esqueci minha senha&rdquo;.
          </li>
          <li>
            <strong>Google:</strong> se você escolher &ldquo;Continuar com
            Google&rdquo;, ele nos informa o seu nome e o seu e-mail.
          </li>
          <li>
            <strong>WhatsApp:</strong> quando você toca em enviar uma cobrança,
            o aplicativo abre o WhatsApp com a mensagem pronta e o número do
            cliente. Quem envia é você.
          </li>
        </ul>
        <p>
          Também podemos entregar dados quando a lei ou uma ordem da Justiça
          exigir.
        </p>
      </Section>

      <Section title="PDF do pedido da fornecedora">
        <p>
          No consignado, o PDF que você escolhe é enviado ao servidor só para
          ler as peças. O arquivo não fica guardado. Ficam apenas os itens que
          você conferiu e salvou.
        </p>
      </Section>

      <Section title="Proteção contra tentativas de invasão">
        <p>
          Para limitar tentativas repetidas de login, o servidor usa por pouco
          tempo o endereço de internet (IP) de quem está tentando entrar.
        </p>
      </Section>

      <Section id="excluir-conta" title="Como excluir a conta e os dados">
        <p>
          <strong>No aplicativo:</strong> abra Perfil, toque em Excluir conta e
          confirme com a sua senha ou com o Google. A conta, o negócio e todos
          os dados dele (produtos, clientes, vendas, pagamentos, caixa e
          maletas) são apagados na hora e sem volta.
        </p>
        <p>
          <strong>Sem o aplicativo:</strong> escreva para {contact} usando o
          e-mail da conta e peça a exclusão.
        </p>
        <p>
          As cópias de segurança do servidor ainda podem conter esses dados por
          até {backupDays} dias. Depois disso, elas também são apagadas.
          Desinstalar o aplicativo ou tocar em Sair não exclui a conta.
        </p>
      </Section>

      <Section title="Por quanto tempo guardamos">
        <p>
          Enquanto a sua conta existir. Produtos e clientes desativados e vendas
          canceladas continuam no histórico até você excluir a conta.
        </p>
      </Section>

      <Section title="Seus direitos">
        <p>
          Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir para saber
          quais dados temos, receber uma cópia, corrigir, apagar ou tirar
          dúvidas sobre o uso deles. Escreva para {contact}. Se achar que o
          pedido não foi bem atendido, você também pode procurar a Autoridade
          Nacional de Proteção de Dados (ANPD).
        </p>
      </Section>

      <Section title="Menores de idade">
        <p>
          O {site.name} é feito para quem vende por conta própria e não é
          destinado a menores de 18 anos.
        </p>
      </Section>

      <Section title="Mudanças nesta política">
        <p>
          Se algo mudar, esta página será atualizada com a nova data. Mudanças
          importantes também serão avisadas no aplicativo ou por e-mail.
        </p>
      </Section>
    </main>
  );
}
