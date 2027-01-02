export const site = {
  name: 'Livre Sell',

  /** Só o endereço principal, sem https://. Na Vercel, o domínio sem www redireciona para este. */
  domain: 'www.livresell.com',

  contactEmail: '[E-MAIL]',

  /** O que a política de privacidade do aplicativo (/privacidade/app) cita. */
  appPrivacy: {
    /** Seu nome completo ou a empresa, com CPF ou CNPJ se quiser mostrar. */
    responsible: '[NOME COMPLETO OU EMPRESA]',
    /** Onde a API e o banco ficam. */
    hosting: '[SERVIÇO DE HOSPEDAGEM]',
    /** Quem entrega o código do "Esqueci minha senha" (o do SMTP_URL da API). */
    emailProvider: '[SERVIÇO DE E-MAIL]',
    /** Por quantos dias os backups do banco ficam guardados. */
    backupDays: '[N]',
    updatedOn: '26 de dezembro de 2026',
  },

  images: {
    /** Prévia do link no WhatsApp (1200 × 630). */
    og: '/og.png',
  },
};
