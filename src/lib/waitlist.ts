import 'server-only';
import { site } from '@/config/site';
import { prisma } from './prisma';
import type { WaitlistSuccess } from './waitlist-api';
import type { WaitlistInput } from './waitlist-schema';

// Número qualquer, usado só para identificar a trava dos cadastros.
const SIGNUP_LOCK = 4_815_100;

/**
 * Cadastra a pessoa e diz se ela tem uma das vagas. As vagas são das primeiras
 * por ordem de cadastro. A trava faz um cadastro por vez, para que dois envios
 * simultâneos não fiquem com a última vaga nem dupliquem o mesmo número.
 */
export async function joinWaitlist(
  input: WaitlistInput,
): Promise<Pick<WaitlistSuccess, 'status' | 'hasSpot'>> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${SIGNUP_LOCK}::bigint)`;

    const existing = await tx.waitlistLead.findUnique({
      where: { whatsapp: input.whatsapp },
    });
    if (existing) {
      const before = await tx.waitlistLead.count({
        where: { createdAt: { lt: existing.createdAt } },
      });
      return {
        status: 'already_registered',
        hasSpot: before < site.totalSpots,
      };
    }

    const before = await tx.waitlistLead.count();
    const now = new Date();
    await tx.waitlistLead.create({
      data: {
        name: input.name,
        whatsapp: input.whatsapp,
        sells: input.sells,
        currentMethod: input.currentMethod,
        source: input.source ?? null,
        consentAt: now,
        createdAt: now,
      },
    });
    return { status: 'created', hasSpot: before < site.totalSpots };
  });
}
