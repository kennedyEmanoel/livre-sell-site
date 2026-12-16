/**
 * Tudo o que você precisa preencher ou trocar no site fica neste arquivo.
 * Valores entre colchetes aparecem assim mesmo na página até serem trocados.
 */
export const site = {
  name: 'Livre Sell',

  /** Só o endereço, sem https:// (ex.: 'livresell.com.br'). */
  domain: '[DOMÍNIO]',

  /** Quando o teste abre (ex.: 'março de 2027'). */
  testStart: '[MÊS/ANO]',

  /** Meses grátis para quem tem uma das vagas. */
  freeMonths: 12,

  /** Preço de fundadora por mês, em centavos (4990 = R$ 49,90). */
  founderPriceCents: 4990,

  /** Onde o app funciona (ex.: 'Android e iPhone'). */
  platforms: '[Android e/ou iPhone]',

  /** Vagas no teste. O número de vagas preenchidas vem do banco. */
  totalSpots: 100,

  contactEmail: '[E-MAIL]',

  founder: {
    name: 'Kennedy',
    /** Aparecem no círculo enquanto não há foto. */
    initials: 'K',
    /** Sua história em duas frases. */
    story: '[TEXTO]',
  },

  /**
   * Imagens. Coloque o arquivo na pasta public/ e troque null pelo caminho:
   *   appHome: '/app/inicio.png'   (390 × 844)
   *   founder: '/fundador.jpg'     (quadrada)
   */
  images: {
    appHome: null as string | null,
    founder: null as string | null,
    /** Prévia do link no WhatsApp (1200 × 630). */
    og: '/og.png',
  },

  /** Mensagem do botão "Indicar para uma amiga que vende". O link vai no fim. */
  shareMessage:
    'Oi! Entrei na lista para testar o Livre Sell, um app para quem vende no fiado. Acho que combina com você:',
};
