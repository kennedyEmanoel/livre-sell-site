import 'server-only';
import { cacheLife } from 'next/cache';
import { site } from '@/config/site';
import { prisma } from './prisma';

export type Spots = { taken: number; total: number; isFull: boolean };

/** Vagas preenchidas, contadas no banco. Nunca passa do total. */
export async function countSpots(): Promise<Spots> {
  const leads = await prisma.waitlistLead.count();
  return {
    taken: Math.min(leads, site.totalSpots),
    total: site.totalSpots,
    isFull: leads >= site.totalSpots,
  };
}

/**
 * O mesmo número, guardado por 5 minutos. Se o banco falhar, devolve null (a
 * página esconde o contador em vez de mostrar um número errado) e tenta de
 * novo depois de 1 minuto.
 */
export async function getSpots(): Promise<Spots | null> {
  'use cache';
  try {
    const spots = await countSpots();
    cacheLife({ stale: 300, revalidate: 300, expire: 86_400 });
    return spots;
  } catch (error) {
    console.error('Falha ao contar as vagas', error);
    cacheLife({ stale: 60, revalidate: 60, expire: 3_600 });
    return null;
  }
}
