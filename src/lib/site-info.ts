import { site } from '@/config/site';

/** Valores entre colchetes ainda não foram preenchidos em config/site.ts. */
export const isPending = (value: string) => value.startsWith('[');

/** Endereço do site, sem barra no fim. Use só no servidor. */
export function getSiteUrl(): string {
  if (!isPending(site.domain)) return `https://${site.domain}`;
  // Enquanto não há domínio, usa o endereço que a Vercel dá ao projeto.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : 'http://localhost:3000';
}

export function formatCents(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
    .format(cents / 100)
    .replace(/ /g, ' ');
}
