import { formatCents } from '@/lib/site-info';
import { site } from './site';

/**
 * Textos que mudam quando as vagas acabam. `open` vale enquanto há vagas;
 * `full`, depois do último cadastro com vaga (lista de espera geral).
 */
const open = {
  headerCta: 'Garantir minha vaga',
  cta: 'Quero minha vaga',
  heroTitle: `Seja uma das ${site.totalSpots} primeiras a usar o ${site.name} de graça.`,
  heroText:
    'Um app de celular para quem vende no fiado: anote cada venda em segundos, saiba quem está devendo e cobre pelo WhatsApp sem constrangimento.',
  stepsTitle: 'Como vai funcionar o teste',
  steps: [
    {
      title: 'Você garante sua vaga',
      text: 'Leva menos de um minuto. Só nome, WhatsApp e duas perguntas rápidas.',
    },
    {
      title: 'Eu te chamo no WhatsApp',
      text: 'Quando o teste abrir, você recebe o link para instalar e uma ajuda para começar.',
    },
    {
      title: 'Você usa e me conta',
      text: 'Use no dia a dia das suas vendas e me diga o que funcionou e o que faltou.',
    },
  ],
  faqFree: `Sim. As ${site.totalSpots} primeiras usam o app completo de graça por ${site.freeMonths} meses, sem cartão de crédito. Depois, continua só quem quiser, com o preço de fundadora de ${formatCents(site.founderPriceCents)} por mês.`,
  finalTitle: `As vagas são limitadas a ${site.totalSpots}.`,
  finalText: 'Garanta a sua agora e comece a vender sem caderninho.',
};

const full: typeof open = {
  headerCta: 'Entrar na lista',
  cta: 'Entrar na lista de espera',
  heroTitle: `As ${site.totalSpots} primeiras vagas já foram preenchidas.`,
  heroText: `Entre na lista de espera geral e eu te aviso no WhatsApp quando o ${site.name} abrir para mais gente. É um app de celular para quem vende no fiado: anote cada venda em segundos, saiba quem está devendo e cobre pelo WhatsApp sem constrangimento.`,
  stepsTitle: 'Como vai funcionar',
  steps: [
    {
      title: 'Você entra na lista',
      text: 'Leva menos de um minuto. Só nome, WhatsApp e duas perguntas rápidas.',
    },
    {
      title: 'Eu te aviso no WhatsApp',
      text: 'Quando o app abrir para mais gente, você recebe uma mensagem minha.',
    },
    {
      title: 'Você decide',
      text: 'Conheça o app e use se fizer sentido para as suas vendas. Sem compromisso.',
    },
  ],
  faqFree: `Os ${site.freeMonths} meses grátis eram das ${site.totalSpots} primeiras, e essas vagas já foram preenchidas. Entrar na lista de espera geral não custa nada.`,
  finalTitle: 'Entre na lista de espera geral.',
  finalText: 'Eu te aviso quando o app abrir para mais gente.',
};

export const getLandingCopy = (isFull: boolean) => (isFull ? full : open);
export type LandingCopy = typeof open;
